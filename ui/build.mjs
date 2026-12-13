// Deterministically assemble one local DSH factory. No package install, code
// evaluation, CDN or network fetch. Run manually after changing a source file.
import { lstatSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const term = read('../terminal/xterm.js')
const style = ['style.css', 'choices.css', 'tags.css', 'keys.css', 'workbench.css', 'ports.css', '../terminal/xterm.css'].map(read).join('\n')
const result = [
  '// Generated from ui/ and terminal/ by ui/build.mjs. Do not edit the output.',
  "window.__ModuleLoader__.load({ id: '@local/dsh-ssh', factory(require) {",
  "'use strict'",
  "const React = require('react')",
  `const css = ${JSON.stringify(style)}`,
  'function terminalClass() {', term, 'return Terminal', '}',
  read('../lib/protocol.js').replace(/^export const /gm, 'const '),
  read('../lib/key-kind.js').replace(/^export function /gm, 'function '),
  read('tag-model.js').replace(/^export (function|const) /gm, '$1 '),
  read('tree.js').replace(/^export function /gm, 'function '),
  read('workbench.js').replace(/^export function /gm, 'function '),
  read('feed-model.js').replace(/^export (function|const) /gm, '$1 '),
  ...['words', 'common', 'choices', 'tags', 'keys', 'organize', 'port-words', 'network', 'profiles', 'terminal', 'sidebar', 'app'].map(n => read(n + '.js')),
  'return plugin', '}})', '',
].join('\n')
const out = fileURLToPath(new URL('../client.js', import.meta.url))
const previous = lstatSync(out, { throwIfNoEntry: false })
if (previous && (!previous.isFile() || previous.nlink !== 1)) throw Error('Refusing to write a linked or special client.js')
if (process.argv.includes('--check')) {
  if (read('../client.js') !== result) throw Error('Generated client is out of date')
} else writeFileSync(out, result)
console.log('Client SHA-256:', createHash('sha256').update(result).digest('hex'))
