import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as data from '../src/data/mockScenarios.js'
import { readRepoFile, listSourceFiles } from './helpers.js'

const { SCAM_SCENARIOS, DISTRICT_HOTSPOTS, FAMILY_GUARDIAN_STEPS } = data
// 11-digit BD mobile (01[3-9] + 8 digits), with optional +880 and space or hyphen separators.
const REAL_BD_MOBILE = /(?:\+?880[\s-]?)?0?1[3-9](?:[\s-]?\d){8}(?!\d)/

test('phone pattern catches spaced and hyphenated forms but not masked ones', () => {
  for (const s of ['01711-000492', '01711 000492', '+880 1711 000492', '+8801711000492', '017 1100 0492'])
    assert.match(s, REAL_BD_MOBILE, s)
  for (const s of ['+88017XX-XXX492', '017XX-XXX492', '16167', '*247#'])
    assert.doesNotMatch(s, REAL_BD_MOBILE, s)
})

test('no realistic BD mobile number in the app, deck or docs', () => {
  const files = [...listSourceFiles('frontend/src', ['.js', '.jsx']), 'README.md', 'docs/pitch_deck.html',
    'docs/MARKET_RESEARCH.md', 'docs/ARCHITECTURE_PLAN.md']
  for (const f of files) assert.doesNotMatch(readRepoFile(f), REAL_BD_MOBILE, f)
})

test('senders are masked to operator digit + last 3', () => {
  const s = Object.fromEntries(SCAM_SCENARIOS.map((x) => [x.id, x.sender]))
  assert.equal(s['bkash-fake-cashin'], '+88017XX-XXX492')
  assert.equal(s['nagad-otp-social'], '+88019XX-XXX814')
  assert.equal(s['fake-lottery-5lakh'], '+88016XX-XXX729')
  assert.equal(s['parcel-phishing-link'], '+88018XX-XXX519')
  assert.equal(s['elderly-parent-sms'], '+88017XX-XXX908')
})

test('every highlight phrase occurs exactly once in its SMS', () => {
  for (const sc of SCAM_SCENARIOS)
    for (const h of sc.highlights)
      assert.equal(sc.smsText.split(h.phrase).length - 1, 1, `${sc.id}: ${h.phrase}`)
})

test('FamilyGuardianView reads SMS, sender and score from the scenario', () => {
  const src = readRepoFile('frontend/src/components/FamilyGuardianView.jsx')
  assert.ok(!src.includes('আসসালামু') && !src.includes('97/100') && !src.includes('৯৭/১০০'))
  assert.match(src, /GUARDIAN_SCENARIO_ID/)
})

test('guardian story is about a mother, and the steps use the same sender', () => {
  const sc = SCAM_SCENARIOS.find((x) => x.id === data.GUARDIAN_SCENARIO_ID)
  assert.ok(sc, 'GUARDIAN_SCENARIO_ID must name a scenario')
  assert.ok(sc.smsText.includes('আন্টি') && !sc.smsText.includes('আঙ্কেল'))
  assert.ok(sc.voiceReassuranceBn?.startsWith('মা,'))
  assert.ok(FAMILY_GUARDIAN_STEPS[0].parentStatusEn.includes(sc.sender))
  assert.ok(FAMILY_GUARDIAN_STEPS[0].parentStatusBn.includes(sc.sender))
})

test('guardian relay status takes its score from the scenario', async () => {
  const { toBanglaDigits } = await import('../src/lib/bnDigits.js')
  const sc = SCAM_SCENARIOS.find((x) => x.id === data.GUARDIAN_SCENARIO_ID)
  const blocked = FAMILY_GUARDIAN_STEPS.find((st) => st.id === 'blocked')
  assert.ok(blocked.relayStatusEn.includes(`${sc.riskScore}/100`))
  assert.ok(blocked.relayStatusBn.includes(`${toBanglaDigits(sc.riskScore)}/১০০`))
  const src = readRepoFile('frontend/src/data/mockScenarios.js')
  assert.ok(!src.includes("'Risk Score 97/100 Detected'") && !src.includes("'৯৭/১০০ ঝুঁকি শনাক্ত'"), 'score is hard-coded')
})

test('phishing domain is defanged', () => {
  const all = JSON.stringify(SCAM_SCENARIOS) + JSON.stringify(DISTRICT_HOTSPOTS)
  assert.ok(!all.includes('bkash-parcel-verify.xyz') && all.includes('bkash-parcel-verify[.]xyz'))
})

test('PIN-reset advice is realistic', () => {
  const n = SCAM_SCENARIOS.find((x) => x.id === 'nagad-otp-social')
  assert.ok(!n.actionsEn.join(' ').includes('30 seconds') && !n.actionsBn.join(' ').includes('৩০ সেকেন্ড'))
  assert.ok(n.actionsEn[2].includes('immediately') && n.actionsEn[2].includes('16167'))
})

test('toBanglaDigits', async () => {
  const { toBanglaDigits } = await import('../src/lib/bnDigits.js')
  assert.equal(toBanglaDigits(97), '৯৭')
  assert.equal(toBanglaDigits('12,000'), '১২,০০০')
})
