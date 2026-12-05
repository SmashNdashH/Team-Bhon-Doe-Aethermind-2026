import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRepoFile } from './helpers.js'

test('Round 1 badge wraps instead of truncating', () => {
  const src = readRepoFile('frontend/src/App.jsx')
  const i = src.indexOf('{ROUND_1_BADGE}')
  const block = src.slice(src.lastIndexOf('<div className="flex flex-wrap items-center gap-2', i), i + 20)
  assert.doesNotMatch(block, /\btruncate\b/)
  assert.match(block, /min-w-0/)
  assert.match(block, /whitespace-normal/)
})
