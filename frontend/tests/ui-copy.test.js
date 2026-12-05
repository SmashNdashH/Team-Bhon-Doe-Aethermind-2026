import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRepoFile, listSourceFiles, NON_AFFILIATION_EN, NON_AFFILIATION_BN } from './helpers.js'

const BANNED = ['Proves Sabdhan', 'to test Bangla/Banglish detection', 'BFIU Ready', '64-District Map',
  '৬৪-জেলা হটস্পট ম্যাপ', "'All (11)'", 'Sabdhan AI intercepts social engineering', 'রিয়েল-টাইম মক',
  'LIVE GUARDIAN TELEMETRY', 'Active Sabdhan Shield']

test('no overclaiming copy in frontend/src', () => {
  const src = listSourceFiles('frontend/src', ['.js', '.jsx']).map(readRepoFile).join('\n')
  for (const s of BANNED) assert.ok(!src.includes(s), s)
})

test('footer shows the non-affiliation line in both languages', () => {
  const app = readRepoFile('frontend/src/App.jsx')
  assert.ok(app.includes(NON_AFFILIATION_EN) && app.includes(NON_AFFILIATION_BN))
})

test('map tab label and derived sprint count', () => {
  assert.match(readRepoFile('frontend/src/App.jsx'), /labelEn: 'District Hotspot Map',\s*labelBn: 'জেলা হটস্পট ম্যাপ'/)
  const b2b = readRepoFile('frontend/src/components/B2BConsoleRoadmapView.jsx')
  assert.ok(b2b.includes('`All (${ROUND3_SPRINT_DAYS.length})`') && b2b.includes('HMAC-SHA-256'))
  // Keyed hashing happens server-side, so the note must not promise that no phone number is uploaded.
  assert.ok(!b2b.includes('কোনো ফোন নম্বর'), 'Bangla privacy note contradicts server-side HMAC')
})

test('Round 1 badge wraps instead of truncating', () => {
  const src = readRepoFile('frontend/src/App.jsx')
  const i = src.indexOf('{ROUND_1_BADGE}')
  const block = src.slice(src.lastIndexOf('<div className="flex flex-wrap items-center gap-2', i), i + 20)
  assert.doesNotMatch(block, /\btruncate\b/)
  assert.match(block, /min-w-0/)
  assert.match(block, /whitespace-normal/)
})

test('sprint header stacks until xl and its filter row can wrap', () => {
  const src = readRepoFile('frontend/src/components/B2BConsoleRoadmapView.jsx')
  assert.ok(!src.includes('flex flex-col sm:flex-row sm:items-center justify-between gap-3'), 'header goes side by side too early')
  assert.ok(src.includes('flex flex-col xl:flex-row xl:items-center justify-between gap-3'))
  assert.ok(src.includes('flex flex-wrap gap-1.5 xl:shrink-0'), 'filter row must be able to wrap below xl')
})

test('map container isolates Leaflet layers under the sticky header', () => {
  const src = readRepoFile('frontend/src/components/HotspotMapView.jsx')
  assert.match(src, /ref=\{mapContainerRef\}\s*className="[^"]*\bisolate\b/)
})
