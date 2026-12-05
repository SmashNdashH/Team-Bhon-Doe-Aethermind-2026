import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRepoFile } from './helpers.js'

const L = 100_000
const fam = (n) => n * 49 * 12
const telco = (n) => n * 9 * 12
const b2b = (n) => n * 36 * L

test('SOM and cost arithmetic', () => {
  assert.equal(fam(25_000) + telco(80_000) + b2b(3), 34_140_000) // ৳3.41 Cr = Month-24 ARR
  assert.equal(fam(35_000) + telco(120_000) + b2b(4), 47_940_000) // ৳4.79 Cr
  assert.equal(49 - (1.5 + 3 + 2), 42.5)
})

test('deck, research, README and console agree', () => {
  const deck = readRepoFile('docs/pitch_deck.html')
  const mr = readRepoFile('docs/MARKET_RESEARCH.md')
  const readme = readRepoFile('README.md')
  const b2bView = readRepoFile('frontend/src/components/B2BConsoleRoadmapView.jsx')
  assert.ok(deck.includes('৳3.41 - 4.79 Cr ARR') && deck.includes('B2C COST: ৳6.50 / USER / MO → ৳42.50 MARGIN'))
  assert.ok(mr.includes('৳3.41 crore to ৳4.79 crore') && mr.includes('~$285K to $400K'))
  for (const s of ['৳24 lakh pilot ACV', '৳36 lakh full-contract ACV', '৳42 lakh steady-state ACV'])
    assert.ok(mr.includes(s), s)
  assert.ok(!mr.includes('Average Monthly Revenue per B2B Client'), '৳42L is steady-state, not an average')
  for (const [name, t] of Object.entries({ deck, mr, readme, b2bView }))
    for (const s of ['2.67', '4.56', '$222K', '$380K', 'COST STAYS AT', 'Avg ACV', 'avg ACV', '৳30 lakh'])
      assert.ok(!t.includes(s), `${name}: ${s}`)
})
