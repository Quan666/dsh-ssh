import assert from 'node:assert/strict'
import test from 'node:test'
import { libraryTree, profileCopyName, referencedProfile } from '../ui/tree.js'

const profile = (name, folder, tag, lastUsed = 0) => ({ name, folder, host: '::1', port: 2208, username: 'Test',
  tags: tag ? [{ name: tag, color: '#3165bb' }] : [], lastUsed })
const items = [profile('主库', '生产/节点2', 'DB', 20), profile('临近', '生产区'),
  profile('备库', '生产/节点10', 'DB-test', 40), profile('Local', '', '', 15), profile('Nested', 'a/b/c/d/e/f', 'Db')]
const folders = ['生产/节点10', '生产/节点2', '生产区', '空目录', 'a/b/c/d/e/f']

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

test('tag search allows substrings, while the selector matches one tag exactly in every section', () => {
  assert.equal(libraryTree(items, folders, 'all', 'DB').count, 3)
  assert.equal(libraryTree(items, folders, 'all', '', 'db').count, 2)
  assert.deepEqual(libraryTree(items, folders, 'recent', '', 'db').items, [items[0]])
  assert.equal(libraryTree(items, folders, 'ungrouped', '', 'db').count, 0)
  assert.equal(libraryTree(items, folders, 'all', '', 'missing').folders.length, 0)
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
