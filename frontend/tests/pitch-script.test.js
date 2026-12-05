import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRepoFile, spokenWordCounts } from './helpers.js'

const md = readRepoFile('docs/VIDEO_PITCH_SCRIPT.md')
const counts = spokenWordCounts(md)
const total = counts.reduce((a, b) => a + b, 0)
const CAPS = [72, 277, 48, 36] // 145 wpm x slot length (30s, 115s, 20s, 15s)

test('each segment fits its slot at 145 wpm', () => {
  assert.equal(counts.length, 4)
  counts.forEach((c, i) => assert.ok(c <= CAPS[i], `S${i + 1}: ${c}`))
})

test('total leaves slack under 3:00', () => assert.ok(total <= 420, `total ${total}`))

test('stated counts match the text', () => {
  assert.deepEqual([...md.matchAll(/^## Segment .*\| (\d+) Words\)/gm)].map((m) => +m[1]), counts)
  assert.ok(md.includes(`(${total} spoken words total`))
})

test('no overclaiming or stale facts', () => {
  for (const s of ['in real time', 'because our system understands', 'our live Round 1', '60fps',
    '"64-District Map"', 'Live Phone Scam-Shield', 'Sabdhan speaks Bangla reassurance', '2:55 - 2:59'])
    assert.ok(!md.includes(s), s)
  assert.ok(md.includes('B-roll re-recorded after phone-number masking'))
})
