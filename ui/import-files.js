// The only input is the user's FileList. Archive paths are labels, never file
// system paths. Keep the budgets shared across the entire selection.
const importFileBytes = 8 * 1024 * 1024
const importFileCount = 200

function importFileName(raw, archive = false) {
  if (raw.length > 4096) throw new Error('importLimit')
  const name = raw.replaceAll('\\', '/')
  const path = archive && name.endsWith('/') ? name.slice(0, -1) : name
  if (/[:\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(path) || path.split('/').some(s => /^[.\s]*$/.test(s))) {
    throw new Error(archive ? 'importArchive' : 'importRead')
  }
  return name
}

function importDecode(bytes, encoding, western = false) {
  // Only unmarked, non-UTF-8 data gets a legacy Chinese fallback (also
  // Windows-1252 for MobaXterm). Never override an explicit encoding.
  for (const label of encoding ? [encoding] : western ? ['utf-8', 'gb18030', 'windows-1252'] : ['utf-8', 'gb18030']) {
    try { return new TextDecoder(label, { fatal: true }).decode(bytes) } catch {}
  }
  throw new Error('importEncoding')
}

function importTextEncoding(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return 'utf-16le'
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return 'utf-16be'
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8'
  // BOM-less INI/config files usually start with ASCII section and key names.
  // Require a clear, consistent byte order rather than just a single NUL.
  const pairs = Math.min(256, Math.floor(bytes.length / 2))
  let le = 0, be = 0
  for (let i = 0; i < pairs * 2; i += 2) {
    const a = bytes[i], b = bytes[i + 1]
    if (!b && a >= 9 && a < 128) le++
    if (!a && b >= 9 && b < 128) be++
  }
  const minimum = Math.max(2, pairs / 5)
  if (le >= minimum && le > be * 4) return 'utf-16le'
  if (be >= minimum && be > le * 4) return 'utf-16be'
}

function importZipCheck(valid) {
  if (!valid) throw new Error('importArchive')
}

const importCrcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0)
  return n
})

function importCrc32(bytes) {
  let crc = -1
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ importCrcTable[(crc ^ bytes[i]) & 255]
  return ~crc >>> 0
}

// Single-disk, unencrypted, classic ZIP only. Check the complete index and
// local header layout before inflating anything. Ignore unrelated payloads.
function importZipSessions(bytes, remaining) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const u16 = at => view.getUint16(at, true), u32 = at => view.getUint32(at, true)
  let end = bytes.length - 22
  const first = Math.max(0, end - 65535)
  while (end >= first && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== bytes.length)) end--
  importZipCheck(end >= first && !u16(end + 4) && !u16(end + 6))
  const count = u16(end + 10), directory = u32(end + 16)
  importZipCheck(count !== 0xffff && count === u16(end + 8) && directory + u32(end + 12) === end)
  if (count > remaining) throw new Error('importLimit')

  const sessions = [], ranges = [], names = new Set()
  let at = directory
  for (let i = 0; i < count; i++) {
    importZipCheck(at + 46 <= end && u32(at) === 0x02014b50 && !u16(at + 34))
    const flags = u16(at + 8), method = u16(at + 10), crc = u32(at + 16)
    const packed = u32(at + 20), size = u32(at + 24), length = u16(at + 28)
    const next = at + 46 + length + u16(at + 30) + u16(at + 32)
    const attr = u32(at + 38), type = attr >>> 28, local = u32(at + 42)
    // Allow raw deflate options, data descriptors and the UTF-8 name flag.
    importZipCheck(next <= end && !(flags & ~0x080e) && (method === 8 || (method === 0 && packed === size)))
    importZipCheck(size !== 0xffffffff && local + 30 <= directory && u32(local) === 0x04034b50)
    importZipCheck(u16(local + 6) === flags && u16(local + 8) === method && u16(local + 26) === length)
    const start = local + 30 + length + u16(local + 28)
    let stop = start + packed
    importZipCheck(stop <= directory)
    const raw = bytes.subarray(at + 46, at + 46 + length)
    importZipCheck(raw.every((b, j) => b === bytes[local + 30 + j]))
    const name = importFileName(importDecode(raw, flags & 0x800 ? 'utf-8' : undefined), true)
    const folder = name.endsWith('/')
    importZipCheck(!names.has(name) && (!type || type === (folder ? 4 : 8)) && (!(attr & 16) || folder))
    if (folder) importZipCheck(!size && !crc)
    names.add(name)

    // A streamed writer may leave zeroes in the local header and append the
    // real CRC and sizes after the payload, with or without a signature.
    const matches = (pos, allowZero) => [crc, packed, size].every((value, j) => {
      const actual = u32(pos + j * 4)
      return actual === value || (allowZero && !actual)
    })
    importZipCheck(matches(local + 14, flags & 8))
    if (flags & 8) {
      importZipCheck(stop + 12 <= directory)
      if (u32(stop) === 0x08074b50 && !matches(stop)) stop += 4
      importZipCheck(stop + 12 <= directory && matches(stop))
      stop += 12
    }
    ranges.push([local, stop])
    if (/\.xsh$/i.test(name)) sessions.push({ name, size, crc, method, data: bytes.subarray(start, start + packed) })
    at = next
  }
  importZipCheck(at === end)
  let cursor = 0
  for (const [start, stop] of ranges.sort((a, b) => a[0] - b[0])) {
    importZipCheck(start === cursor)
    cursor = stop
  }
  importZipCheck(cursor === directory)
  return { sessions, count }
}

async function importInflate(data, size) {
  // Bound each native decompressor write too: one huge compressed chunk can
  // otherwise expand far beyond the declared size before JS sees any output.
  const output = new Uint8Array(size)
  let at = 0, used = 0
  try {
    const source = new ReadableStream({ pull(controller) {
      if (at >= data.length) return controller.close()
      controller.enqueue(data.subarray(at, at + 2048))
      at += 2048
    } })
    await source.pipeThrough(new DecompressionStream('deflate-raw')).pipeTo(new WritableStream({
      write(chunk) {
        importZipCheck(used + chunk.length <= size)
        output.set(chunk, used)
        used += chunk.length
      },
    }))
  } catch { throw new Error('importArchive') }
  importZipCheck(used === size)
  return output
}

export async function readImportFiles(files) {
  if (!files?.length) throw new Error('importEmpty')
  if (files.length > importFileCount) throw new Error('importLimit')
  const selected = Array.from(files)
  let input = 0
  for (const file of selected) {
    if (!Number.isSafeInteger(file?.size) || file.size < 0 || typeof file.name !== 'string') throw new Error('importRead')
    input += file.size
    if (input > importFileBytes) throw new Error('importLimit')
  }

  const entries = []
  let remaining = 1024
  for (const file of selected) {
    const name = importFileName(file.name)
    let data
    try { data = new Uint8Array(await file.arrayBuffer()) } catch { throw new Error('importRead') }
    if (data.length !== file.size) throw new Error('importRead')
    if (/\.(xts|zip)$/i.test(name)) {
      const { sessions, count } = importZipSessions(data, remaining)
      remaining -= count
      entries.push(...sessions)
    } else entries.push({ name, size: data.length, data })
  }
  if (!entries.length) throw new Error('importEmpty')
  if (entries.length > importFileCount || entries.reduce((n, e) => n + e.size, 0) > importFileBytes) throw new Error('importLimit')

  const result = []
  for (const { name, size, crc, method, data } of entries) {
    const bytes = method === 8 ? await importInflate(data, size) : data
    if (crc !== undefined) importZipCheck(importCrc32(bytes) === crc)
    const text = importDecode(bytes, importTextEncoding(bytes), /(?:\.mxtsessions|\.moba|MobaXterm\.ini)$/i.test(name))
    if (text.includes('\0')) throw new Error('importEncoding')
    result.push({ name, text })
  }
  return result
}
