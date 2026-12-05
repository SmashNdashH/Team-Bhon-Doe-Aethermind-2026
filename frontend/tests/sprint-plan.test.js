import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ROUND3_SPRINT_DAYS } from '../src/data/mockScenarios.js'
import { readRepoFile } from './helpers.js'

test('every member has a planned commit on all 10 build days', () => {
  const build = ROUND3_SPRINT_DAYS.filter((d) => /^Day \d+$/.test(d.day))
  assert.equal(build.length, 10)
  for (const m of ['Abrar', 'Anindya', 'Sayed'])
    assert.equal(build.filter((d) => d.commits?.[m]?.trim()).length, 10, m)
})

test('ARCHITECTURE_PLAN has per-member columns, keyed hashing, one display name', () => {
  const doc = readRepoFile('docs/ARCHITECTURE_PLAN.md')
  assert.ok(doc.includes('| Sprint Day | Date | Milestone & Core Deliverables | Abrar | Anindya | Sayed |'))
  assert.ok(doc.includes('HMAC-SHA-256') && !doc.includes('salted and SHA-256 hashed'))
  assert.equal((doc.match(/Opin/g) || []).length, (doc.match(/Islam Opin/g) || []).length)
  assert.match(doc, /git config user\.email/)
  assert.ok(doc.includes('two days of slack') && !doc.includes('one day of slack'), '10 planned vs 8 required = 2 days slack')
})
