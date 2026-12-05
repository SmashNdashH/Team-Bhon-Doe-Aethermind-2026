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

test('.gitignore has no stale note or personal filename', () => {
  const g = readRepoFile('.gitignore')
  assert.ok(!g.includes('TEAM_GUIDE.md') && !/943114972_/.test(g) && g.includes('/*_n.png'))
})
