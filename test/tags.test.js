import test from 'node:test'
import assert from 'node:assert/strict'
import { TAG_LIMIT } from '../lib/protocol.js'
import { profile } from '../lib/validation.js'
import { libraryTree } from '../ui/tree.js'
import { ssTagPresets, ssNextColor, ssKnownTags, tagCatalog, ssTagOptions, ssEditedTags, ssSaveCandidate,
  ssTagError, ssTagCursor, ssTagStep, ssTagPlacement } from '../ui/tag-model.js'

const tag = (name, color = '#157673') => ({ name, color })
const item = (lastUsed, ...tags) => ({ name: 'example', host: 'host.example', username: 'tester', port: 22,
  auth: 'key', folder: '', lastUsed, tags })

test('suggestions prefer existing tags by use count then recency, without changing stored data', () => {
  const profiles = [item(1, tag('DB', '#123456'), tag('web')), item(100, tag('db'), tag('QA')), item(0, tag('Db'))]
  const original = structuredClone(profiles)
  const known = ssKnownTags(profiles)
  assert.deepEqual([...known.keys()], ['db', 'qa', 'web'])
  assert.deepEqual(known.get('db').colors, ['#157673', '#123456'])
  assert.equal(known.get('db').color, '#157673')
  assert.equal(known.get('db').count, 3)
  const result = ssTagOptions(known, [tag('WEB')], '')
  assert.deepEqual(result.options.map(x => x.name), ['DB', 'QA'])
  assert.equal(result.canCreate, false)
  assert.deepEqual(profiles, original)
})

test('search ranks exact and prefix hits first; duplicate spelling and equivalent Unicode do not offer creation', () => {
  const profiles = [item(5, tag('test-db'), tag('db2')), item(2, tag('DB'), tag('Café')), item(8, tag('test-db'))]
  const known = ssKnownTags(profiles)
  const result = ssTagOptions(known, [], ' dB ')
  assert.deepEqual(result.options.map(x => x.key), ['db', 'db2', 'test-db'])
  assert.equal(result.canCreate, false)
  const used = ssTagOptions(known, [tag('db')], 'Db')
  assert.equal(used.canCreate, false)
  assert.equal(used.selected, true)
  assert.deepEqual(used.options.map(x => x.key), ['db2', 'test-db'])
  assert.equal(ssTagCursor(used.options.length, -1, 'Db', used.selected), -1)
  assert.equal(ssTagOptions(known, [], 'Cafe\u0301').canCreate, false)
  assert.equal(libraryTree(profiles, [], 'all', 'CAFE\u0301').count, 1)
  assert.equal(libraryTree(profiles, [], 'all', '', 'cafe\u0301').count, 1)
  assert.equal(ssTagOptions(known, [], 'new').canCreate, true)
})

test('keyboard matching, wraparound and empty results stay inside the suggestion list', () => {
  assert.equal(ssTagCursor(3, -1, '', false), -1)
  assert.equal(ssTagCursor(3, -1, 'a', false), 0)
  assert.equal(ssTagCursor(0, 1, 'x', false), -1)
  assert.equal(ssTagCursor(3, 2, '', false), 2)
  assert.equal(ssTagStep(0, -1, 'ArrowDown'), -1)
  assert.equal(ssTagStep(3, 2, 'ArrowDown'), 0)
  assert.equal(ssTagStep(3, 0, 'ArrowUp'), 2)
  assert.equal(ssTagStep(3, -1, 'ArrowDown'), 0)
})

test('picker pins to its trigger and remains in the visual viewport when scrolling or opening a keyboard', () => {
  const desktop = { width: 900, height: 720 }
  const above = ssTagPlacement({ left: 210, top: 400, bottom: 426 }, desktop)
  assert.deepEqual(above, { width: '350px', left: '210px', top: '394px', maxHeight: '386px', transform: 'translateY(-100%)' })
  const below = ssTagPlacement({ left: 800, top: 48, bottom: 74 }, desktop)
  assert.deepEqual(below, { width: '350px', left: '542px', top: '80px', maxHeight: '632px', transform: '' })
  const phone = { width: 320, height: 220, offsetLeft: 16, offsetTop: 90 }
  for (const top of [-100, 95, 182, 260, 400]) {
    const box = ssTagPlacement({ left: 140, top, bottom: top + 26 }, phone)
    assert.equal(box.left, '24px')
    assert.equal(box.width, '304px')
    const h = parseFloat(box.maxHeight), y = parseFloat(box.top) - (box.transform ? h : 0)
    assert.ok(h >= 120 && y >= 98 && y + h <= 302)
  }
})

test('tag preview stops after ten available entries without losing counts, colors or full search matches', () => {
  const profiles = Array.from({ length: 200 }, (_, i) => item(0, ...Array.from({ length: 16 }, (_, j) => tag(`node${(i * 16 + j) * 313 % 3200}`))))
  const known = tagCatalog(profiles)
  assert.equal(tagCatalog(profiles), known)
  const replaced = profiles.with(0, item(100, tag('New')))
  assert.equal(tagCatalog(replaced).has('new'), true)
  assert.equal(known.has('new'), false)
  assert.equal(known.size, 3200)
  assert.deepEqual([...known.keys()].slice(0, 12), Array.from({ length: 12 }, (_, i) => `node${i}`))
  const used = [tag('NODE1'), tag('node10'), tag('unsaved')]
  const all = ssTagOptions(known, used, '')
  let visited = 0
  const counted = { size: known.size, has: key => known.has(key), *[Symbol.iterator]() {
    for (const entry of known) { visited++; yield entry }
  } }
  const preview = ssTagOptions(counted, used, '  ', true)
  assert.equal(visited, 12)
  assert.equal(preview.count, 3198)
  assert.deepEqual(preview.options, all.options.slice(0, 10))
  assert.equal(all.options.length, preview.count)
  for (const q of ['node', 'node1', '23', 'NODE98', 'missing']) {
    const matches = ssTagOptions(known, used, q, true)
    const needle = q.toLowerCase()
    const rank = key => key === needle ? 0 : key.startsWith(needle) ? 1 : 2
    const expected = all.options.filter(x => x.key.includes(needle)).sort((a, b) => rank(a.key) - rank(b.key))
    assert.deepEqual(matches.options, expected)
    assert.equal(matches.count, expected.length)
  }
})

test('pending edits preserve other colors and never alter the profile or reuse catalog', () => {
  const before = [tag('a'), tag('b')]
  const edited = ssEditedTags(before, { index: 0, name: ' Cafe\u0301 ', color: '#0123ab' })
  assert.deepEqual(edited, [tag('Café', '#0123ab'), tag('b')])
  assert.deepEqual(before, [tag('a'), tag('b')])
  const next = ssEditedTags(edited, { index: 2, name: ' B ', color: '#00aa99' })
  assert.equal(ssTagError(next, 2), 'tgDuplicate')
  assert.equal(ssTagError(edited, 0), '')
})

test('save accepts unambiguous names and preserves exact matches without treating incomplete searches as tags', () => {
  const known = ssKnownTags([item(1, tag('Alpha', '#229944'), tag('Alpha-2'))])
  const tags = [tag('one')]
  const candidate = query => {
    const { options, selected } = ssTagOptions(known, tags, query)
    return ssSaveCandidate(tags, query, options, selected)
  }
  assert.equal(candidate('alpha-'), null)
  assert.equal(candidate('A'), null)
  assert.equal(candidate(' ONE '), tags)
  assert.equal(candidate(' '), tags)
  assert.deepEqual(candidate(' ALPHA '), [...tags, tag('Alpha', '#229944')])
  assert.deepEqual(candidate('  new  '), [...tags, tag('new', ssNextColor(tags))])
  assert.deepEqual(tags, [tag('one')])
})

test('ten distinct presets, custom colors and tag validation agree with Host constraints', () => {
  assert.equal(new Set(ssTagPresets.map(pair => pair[1])).size, 10)
  const tags = []
  for (let i = 0; i < TAG_LIMIT; i++) tags.push(tag(`label-${i}`, ssNextColor(tags)))
  assert.equal(new Set(tags.map(t => t.color)).size, 10)
  const basic = { name: 'example', host: 'host.example', username: 'tester', port: 22, auth: 'key' }
  assert.deepEqual(profile({ ...basic, tags }).tags, tags)
  for (const t of [tag(''), tag('  '), tag('a\u202eb'), tag('too long'.repeat(5)), tag('valid', '#12aaef'),
    tag('dev', '#fff'), tag('db', 'var(--user-color)'), tag('💻'.repeat(12)), tag('💻'.repeat(13))]) {
    const bad = ssTagError([t], 0)
    if (bad) assert.throws(() => profile({ ...basic, tags: [t] }), { code: 'badTags' })
    else assert.deepEqual(profile({ ...basic, tags: [t] }).tags, [t])
  }
})
