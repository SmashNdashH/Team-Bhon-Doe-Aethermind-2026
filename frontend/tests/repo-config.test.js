import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRepoFile, NON_AFFILIATION_EN } from './helpers.js'

const readOptional = (p) => {
  try {
    return readRepoFile(p)
  } catch {
    return ''
  }
}

test('Vercel installs from the lockfile; Node is pinned', () => {
  assert.equal(JSON.parse(readRepoFile('vercel.json')).installCommand, 'npm --prefix frontend ci')
  assert.equal(JSON.parse(readRepoFile('frontend/package.json')).engines?.node, '22.x')
  assert.equal(readOptional('.nvmrc').trim(), '22')
})

test('README licences, disclosure and non-affiliation', () => {
  const r = readRepoFile('README.md')
  assert.ok(r.includes('MIT / BSD-2-Clause / ISC') && r.includes(NON_AFFILIATION_EN) && !r.includes('64-District'))
  assert.ok(!r.includes('Live Phone Scam-Shield') && !r.includes('live walkthrough'))
  assert.ok(!r.includes('demonstrating zero false alarm'), 'README overclaims zero false alarm')
  assert.match(r, /Claude Code:.*\r?\n.*review-driven fixes/)
})

test('deck PDF uses the submitted name and the README links all four deliverables', () => {
  const r = readRepoFile('README.md')
  assert.ok(readOptional('docs/TEAM_AM26-0463_Sabdhan_AI.pdf').length > 0, 'renamed PDF missing')
  assert.ok(!r.includes('Sabdhan_AI_Lean_Canvas_Pitch_Deck.pdf'), 'README still names the old PDF')
  assert.ok(r.includes('docs/TEAM_AM26-0463_Sabdhan_AI.pdf'))
  assert.ok(r.includes('https://drive.google.com/file/d/1c99PZS31u4qzbIbDnH9wK7RACWxUERJ4/view'))
  assert.ok(r.includes('https://youtu.be/SQX9SAvh6LU'))
  assert.ok(r.includes('https://sabdhan-ai.vercel.app'))
  assert.ok(!/\*Pending/.test(r), 'a deliverable is still marked Pending')
})

test('.gitignore has no stale note or personal filename', () => {
  const g = readRepoFile('.gitignore')
  assert.ok(!g.includes('TEAM_GUIDE.md') && !/943114972_/.test(g) && g.includes('/*_n.png'))
})
