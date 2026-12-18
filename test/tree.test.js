import assert from 'node:assert/strict'
import test from 'node:test'
import { libraryTree, profileListName, profileCopyName, referencedProfile, profilePasswordMode, editedForward, duplicateForwardPorts } from '../ui/tree.js'

test('list names keep 60 whole graphemes and only elide additional characters', () => {
  for (const last of ['A', '界', '𠀀', '😀', 'e\u0301', '👩‍💻']) {
    const prefix = '云A'.repeat(29) + 'B'
    const name = prefix + last
    assert.equal(profileListName(prefix), prefix)
    assert.equal(profileListName(name), name)
    assert.equal(profileListName(name + '尾'), name + '…')
  }
})

test('configured rules start by default, undo restores a manual rule and only repeated fixed ports conflict', () => {
  const manual = { remoteHost: '127.0.0.1', localPort: 0, remotePort: 80, auto: false }
  const edited = editedForward(manual, { ...manual, remotePort: '443' })
  assert.equal(edited.auto, true)
  const restored = editedForward(edited, { ...edited, remotePort: '80', localPort: '0' })
  assert.equal(restored.auto, false)
  assert.equal(manual.auto, false)
  assert.equal(editedForward({ ...manual, auto: true }, { ...manual, localPort: '8080' }).auto, true)
  const rules = [0, '0', '', '1024', 8080, 1024, '8080', '9000'].map(localPort => ({ localPort }))
  assert.deepEqual([...duplicateForwardPorts(rules)], [1024, 8080])
})

test('one password input distinguishes retention, replacement, clearing and an explicit choice on retarget', () => {
  assert.equal(profilePasswordMode(false, false, false, false), 'clear')
  assert.equal(profilePasswordMode(true, false, false, false), 'keep')
  assert.equal(profilePasswordMode(true, true, false, false), 'choose')
  for (const saved of [true, false]) for (const changed of [true, false]) {
    assert.equal(profilePasswordMode(saved, changed, false, true), 'replace')
    assert.equal(profilePasswordMode(saved, changed, true, true), 'clear')
    assert.equal(profilePasswordMode(saved, changed, true, false), 'clear')
  }
})

const profile = (name, folder, tag, lastUsed = 0) => ({ name, folder, host: '::1', port: 2208, username: 'Test',
  tags: tag ? [{ name: tag, color: '#3165bb' }] : [], lastUsed })
const items = [profile('主库', '生产/节点2', 'DB', 20), profile('临近', '生产区'),
  profile('备库', '生产/节点10', 'DB-test', 40), profile('Local', '', '', 15), profile('Nested', 'a/b/c/d/e/f', 'Db')]
const folders = ['生产/节点10', '生产/节点2', '生产区', '空目录', 'a/b/c/d/e/f']

test('search and details keep the hidden part of a list name', () => {
  const name = '中'.repeat(60) + 'Tail'
  const item = profile(name, '')
  assert.equal(profileListName(item.name), '中'.repeat(60) + '…')
  assert.equal(libraryTree([item], [], 'all', 'tail').items[0].name, name)
})

test('library tree preserves empty folders, separates prefixes and includes each profile only once', () => {
  const root = libraryTree(items, folders, 'all', '')
  assert.equal(root.count, items.length)
  assert.deepEqual(root.items, [items[3]])
  assert.equal(root.folders.find(f => f.path === '空目录').count, 0)
  const prod = root.folders.find(f => f.path === '生产')
  assert.equal(prod.count, 2)
  assert.deepEqual(prod.folders.map(f => f.name), ['节点2', '节点10'])
  assert.equal(root.folders.find(f => f.path === '生产区').count, 1)
})

test('filtered tree keeps matching ancestors; recent is chronological and leaves source order intact', () => {
  const tagged = libraryTree(items, folders, 'all', 'nested', 'db')
  assert.equal(tagged.count, 1)
  let leaf = tagged
  for (const name of 'abcdef') { assert.equal(leaf.folders.length, 1); leaf = leaf.folders[0]; assert.equal(leaf.name, name) }
  assert.equal(leaf.items[0], items[4])
  assert.equal(libraryTree(items, folders, 'all', '生产/节点2').count, 1)
  assert.equal(libraryTree(items, folders, 'all', ' test@[::1]:2208 ').count, 5)
  assert.equal(libraryTree(items, folders, 'all', '空目录').folders[0].count, 0)
  assert.deepEqual(libraryTree(items, folders, 'recent', '').items.map(p => p.lastUsed), [40, 20, 15])
  assert.equal(items[0].lastUsed, 20)
  assert.deepEqual(libraryTree(items, folders, 'ungrouped', '').items, [items[3]])
})

test('key name and short algorithm are searchable without using the public key preview', () => {
  const keyed = [{ ...items[3], keyName: 'Deploy', keyType: 'Ed25519', publicPreview: 'hidden-preview' }]
  for (const query of ['deploy', 'ED25519']) assert.equal(libraryTree(keyed, [], 'all', query).count, 1)
  assert.equal(libraryTree(keyed, [], 'all', 'hidden-preview').count, 0)
})

test('tag search allows substrings, while the selector matches one tag exactly in every section', () => {
  assert.equal(libraryTree(items, folders, 'all', 'DB').count, 3)
  assert.equal(libraryTree(items, folders, 'all', '', 'db').count, 2)
  assert.deepEqual(libraryTree(items, folders, 'recent', '', 'db').items, [items[0]])
  assert.equal(libraryTree(items, folders, 'ungrouped', '', 'db').count, 0)
  assert.equal(libraryTree(items, folders, 'all', '', 'missing').folders.length, 0)
})

test('numeric, multilingual and empty folders retain their original ordering on successive searches', () => {
  const input = ['db100', 'DB2', 'db3', '备份11', '备份2', '测试', 'Café', 'Cafe\u0301', 'A-1']
  const sorted = input.slice().sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  for (const q of ['', 'Db', '备份', '']) {
    const result = libraryTree([], input, 'all', q)
    assert.deepEqual(result.folders.map(f => f.name), sorted.filter(name => name.toLowerCase().includes(q.toLowerCase())))
  }
})

test('copies use a unique bounded name in the destination; stale clipboard IDs never select a different revision', () => {
  const source = { id: 'one', revision: 'old', name: 'Server', folder: 'prod' }
  const profiles = [source, { name: 'Server (副本)', folder: 'dev' }, { name: 'Server (副本 2)', folder: 'dev' }]
  assert.equal(profileCopyName(profiles, source, 'dev', '副本'), 'Server (副本 3)')
  assert.equal(profileCopyName(profiles, source, 'prod', '副本'), 'Server (副本)')
  const name = profileCopyName([], { name: '😀'.repeat(32) }, '', '副本')
  assert.ok(name.length <= 64 && name.isWellFormed())
  assert.equal(referencedProfile(profiles, { id: source.id, revision: 'old' }), source)
  assert.equal(referencedProfile(profiles, { id: source.id, revision: 'new' }), undefined)
  assert.equal(referencedProfile([], source), undefined)
})
