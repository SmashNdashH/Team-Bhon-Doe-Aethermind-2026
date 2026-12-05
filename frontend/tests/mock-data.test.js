import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as data from '../src/data/mockScenarios.js'
import { readRepoFile, listSourceFiles } from './helpers.js'

const { SCAM_SCENARIOS, DISTRICT_HOTSPOTS, FAMILY_GUARDIAN_STEPS } = data
const REAL_BD_MOBILE = /(?:\+?880)?01[3-9]\d{2}-?\d{6}/

test('no realistic BD mobile number anywhere in frontend/src', () => {
  for (const f of listSourceFiles('frontend/src', ['.js', '.jsx']))
    assert.doesNotMatch(readRepoFile(f), REAL_BD_MOBILE, f)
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
