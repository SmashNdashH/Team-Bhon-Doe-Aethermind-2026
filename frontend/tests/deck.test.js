import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRepoFile, NON_AFFILIATION_EN } from './helpers.js'

const deck = readRepoFile('docs/pitch_deck.html')

test('deck makes no unverified live claims and carries the new labels', () => {
  for (const s of ['Live Vercel Prototype Ready', 'STATIC VIEWS ON VERCEL', 'Live Phone Scam-Shield',
    '64-District Hotspot Map', 'BFIU-ready', '>SHA-256 Hashed', 'AI intercepts Bangla', '50ms Real-Time',
    'proving zero false alarm', 'shows the block live', 'in &lt;= 15 seconds', 'notified in &lt;= 15s'])
    assert.ok(!deck.includes(s), s)
  assert.ok(deck.includes(NON_AFFILIATION_EN) && deck.includes('HMAC-SHA-256'))
  assert.match(deck, /Prototype: https:\/\/[\w-]+\.vercel\.app|Static Round 1 Prototype \(link in README\)/)
})

test('deck stays within the 7-slide limit', () => {
  assert.equal((deck.match(/<section class="slide"/g) || []).length, 7)
})
