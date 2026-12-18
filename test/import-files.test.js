import test from 'node:test'
import assert from 'node:assert/strict'
import { crc32, deflateRawSync } from 'node:zlib'
import { readImportFiles } from '../ui/import-files.js'
import { parseImportSources, importRows, importMode, importPayload } from '../ui/import-model.js'

const limit = 8 * 1024 * 1024
const text = '[Connection]\r\nHost=example.invalid\r\n; 测试\r\n'
const file = (name, content) => new File([content], name)
const rejects = (files, message) => assert.rejects(readImportFiles(files), { name: 'Error', message })

// Build classic ZIP records in memory, including deliberate inconsistencies.
// Use Node's independent CRC and raw deflate implementations as references.
function archive(items, comment = '') {
  const local = [], central = []
  let offset = 0
  for (const item of items) {
    const name = Buffer.from(item.name), bytes = Buffer.from(item.content ?? text)
    const method = item.method ?? 8, flags = (item.flags ?? 0x800) | (item.descriptor ? 8 : 0)
    const data = item.data ?? (method === 8 ? deflateRawSync(bytes) : bytes)
    const sizes = Buffer.alloc(12)
    sizes.writeUInt32LE(item.crc ?? crc32(bytes), 0)
    sizes.writeUInt32LE(item.packed ?? data.length, 4)
    sizes.writeUInt32LE(item.size ?? bytes.length, 8)
    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034b50)
    header.writeUInt16LE(20, 4)
    header.writeUInt16LE(flags, 6)
    header.writeUInt16LE(method, 8)
    if (!item.descriptor) sizes.copy(header, 14)
    header.writeUInt16LE(name.length, 26)
    local.push(header, name, data)
    const index = Buffer.alloc(46)
    index.writeUInt32LE(0x02014b50)
    index.writeUInt16LE(20, 4)
    header.copy(index, 6, 4, 30)
    sizes.copy(index, 16)
    index.writeUInt32LE(item.attr ?? 0, 38)
    index.writeUInt32LE(item.offset ?? offset, 42)
    central.push(index, name)
    offset += header.length + name.length + data.length
    if (item.descriptor) {
      if (item.descriptor === 'signed') {
        local.push(Buffer.from('504b0708', 'hex'))
        offset += 4
      }
      local.push(sizes)
      offset += sizes.length
    }
  }
  const directory = Buffer.concat(central), end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(items.length, 8)
  end.writeUInt16LE(items.length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(Buffer.byteLength(comment), 20)
  return Buffer.concat([...local, directory, end, Buffer.from(comment)])
}

test('decodes UTF-8, UTF-16 in either byte order with and without BOM, and legacy Chinese text', async () => {
  const files = [file('config', text), file('a.xsh', '\ufeff' + text)]
  for (const bom of ['', '\ufeff']) {
    const le = Buffer.from(bom + text, 'utf16le')
    files.push(file('b.xsh', le), file('c.txt', Buffer.from(le).swap16()))
  }
  files.push(file('other.ini', Buffer.from([0xb2, 0xe2, 0xca, 0xd4])))
  const list = { ...files, length: files.length }
  assert.deepEqual(await readImportFiles(list), files.map(({ name }) => ({ name, text: name === 'other.ini' ? '测试' : text })))
})

test('reads only .xsh from XTS/ZIP, keeping order and normalized relative names, not nested ZIPs or key files', async () => {
  const data = archive([
    { name: '测试/', content: '', method: 0, attr: 16 },
    { name: '测试\\example.XSH', content: Buffer.from('\ufeff' + text, 'utf16le'), descriptor: 'signed' },
    { name: 'other.key', data: Buffer.from([0xff]) }, // Intentionally invalid, must never inflate.
    { name: 'folder/nested.zip', content: archive([{ name: 'secret.xsh' }]) },
    { name: 'other.xsh.bak', content: Buffer.from([0xff]) },
    { name: 'a.xsh', method: 0, attr: 0x81a40000 },
  ], 'comment with PK\x05\x06')
  const more = archive([{ name: Buffer.from('b2e2cad42e787368', 'hex'), flags: 0, descriptor: 'unsigned' }])
  assert.deepEqual(await readImportFiles([file('a.XtS', data), file('config', text), file('b.ZIP', more)]),
    ['测试/example.XSH', 'a.xsh', 'config', '测试.xsh'].map(name => ({ name, text })))
})

test('XTS to preview: normalize names and folders, skip other protocols and exclude credentials by default', async () => {
  const session = '\ufeff[CONNECTION]\r\nHost=node.example\r\nProtocol=SSH\r\n[CONNECTION:AUTHENTICATION]\r\nUserName=dev\r\nPassword=test-only'
  const bundle = archive([
    { name: 'Sessions/研发/测试.xsh', content: Buffer.from(session, 'utf16le') },
    { name: 'Sessions/other.xsh', content: session.replace('Protocol=SSH', 'Protocol=TELNET') },
    { name: 'Keys/not-imported.key', content: 'test-only' },
  ])
  const { entries } = parseImportSources(await readImportFiles([file('group.xts', bundle)]))
  const rows = importRows(entries.map(e => e.meta), [], '', 'Imported')
  assert.equal(rows.length, 2)
  assert.deepEqual(importPayload(rows[0], entries[0], importMode(rows[0], null, false)), { profile: {
    host: 'node.example', username: 'dev', port: 22, auth: 'password', name: '测试', folder: 'Imported/研发',
  } })
  assert.equal(rows[1].error, 'importProtocol')
  assert.doesNotMatch(JSON.stringify(rows), /test-only|not-imported/)
})

test('reports empty selections, read failures and invalid encoding without leaking file details', async () => {
  await rejects([], 'importEmpty')
  await rejects([file('empty.xts', archive([])), file('other.zip', archive([{ name: 'ignored.txt' }]))], 'importEmpty')
  await rejects([{ name: 'user-file', size: 2, async arrayBuffer() { throw new Error('private detail') } }], 'importRead')
  await rejects([{ name: 'changed', size: 2, async arrayBuffer() { return new ArrayBuffer(1) } }], 'importRead')
  for (const invalid of [[0xff], [0, 0, 0, 0], [0xff, 0xfe, 0], [0xfe, 0xff, 0xd8, 0], [0xef, 0xbb, 0xbf, 0xb2, 0xe2]]) {
    await rejects([file('config', Uint8Array.from(invalid))], 'importEncoding')
  }
  await rejects([file('a.xts', archive([{ name: 'a.xsh', content: Buffer.from([0xff]) }]))], 'importEncoding')
})

test('rejects unsafe paths, non-regular or conflicting archive entries', async () => {
  for (const name of ['/abs.xsh', '\\\\host\\a.xsh', 'C:\\a.xsh', '../a.xsh', 'a/./b.xsh', 'a\\..\\b.xsh',
    'a//b.xsh', 'a\0.xsh', 'a\u202e.xsh', 'a.xsh:stream.xsh']) {
    await rejects([file('a.xts', archive([{ name }]))], 'importArchive')
  }
  for (const attr of [16, 0xa1ff0000]) await rejects([file('a.zip', archive([{ name: 'a.xsh', attr }]))], 'importArchive')
  await rejects([file('a.xts', archive([{ name: 'folder/', content: text }]))], 'importArchive')
  await rejects([file('a.xts', archive([{ name: 'a/b.xsh' }, { name: 'a\\b.xsh' }]))], 'importArchive')
  await rejects([file('../outside.xsh', text)], 'importRead')
})

test('checks central directory, local header, sizes and descriptor boundaries before returning any text', async () => {
  const data = archive([{ name: 'a.xsh', descriptor: 'signed' }])
  const end = data.length - 22, directory = data.readUInt32LE(end + 16)
  for (const at of [0, 6, 8, 14, 26, 28, 30, directory - 1, directory - 16, directory, directory + 28,
    directory + 30, directory + 32, directory + 34, directory + 42, end, end + 4, end + 6, end + 8, end + 12, end + 16, end + 20]) {
    const damaged = Buffer.from(data)
    damaged[at] ^= 1
    await rejects([file('good.xsh', text), file('bad.xts', damaged)], 'importArchive')
  }
  for (const content of [data.subarray(0, -1), Buffer.concat([data, Buffer.from([0])]), '', 'not a zip']) {
    await rejects([file('bad.zip', content)], 'importArchive')
  }
})

test('rejects encryption, unsupported compression, corrupted payloads, forged sizes and CRC mismatches', async () => {
  const compressed = deflateRawSync(text)
  for (const item of [{ flags: 1 }, { flags: 0x40 }, { flags: 0x2000 }, { method: 99 }, { data: Buffer.from([0xff]) },
    { data: compressed.subarray(0, -1) }, { data: Buffer.concat([compressed, Buffer.from([0])]) },
    { packed: 0xffffffff }, { packed: 1 }, { size: 0xffffffff }, { size: 1, method: 0 }, { size: 500 }, { crc: 1 },
    { method: 0, crc: 1 }, { content: 'x'.repeat(limit + 1), size: 1 }]) {
    await rejects([file('a.zip', archive([{ name: 'a.xsh', ...item }]))], 'importArchive')
  }
})

test('bounds both selections and expanded session counts; counts all central records across archives', async () => {
  const files = Array.from({ length: 200 }, (_, i) => file(`${i}.txt`, text))
  assert.equal((await readImportFiles(files)).length, 200)
  await rejects([...files, files[0]], 'importLimit')
  const items = Array.from({ length: 200 }, (_, i) => ({ name: `${i}.xsh`, method: 0 }))
  const full = file('full.zip', archive(items))
  assert.equal((await readImportFiles([full])).length, 200)
  await rejects([full, files[0]], 'importLimit')
  const folders = Array.from({ length: 513 }, (_, i) => ({ name: `${i}/`, method: 0, content: '' }))
  const dirs = file('dirs.xts', archive(folders))
  await rejects([dirs, dirs], 'importLimit')
})

test('checks aggregate selection size before reading and enforces the expanded budget across all inputs', async () => {
  let read = false
  const big = { name: 'large', size: limit, async arrayBuffer() { read = true } }
  const tiny = file('tiny', '1')
  await rejects([big, tiny], 'importLimit')
  assert.equal(read, false)
  const full = file('full.xts', archive([{ name: 'all.xsh', content: 'z'.repeat(limit) }]))
  await rejects([full, tiny], 'importLimit')
  await rejects([full, full], 'importLimit')
  assert.equal((await readImportFiles([full]))[0].text.length, limit)
})
