import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import {
  checkForUpdate,
  compareVersions,
  currentPluginVersion,
  fetchLatestUpdateInfo,
  isNewerVersion,
  normalizeVersion,
} from '../lib/update-check.js'

const CURRENT_VERSION = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

test('update version comparison follows semver-like ordering', () => {
  assert.equal(normalizeVersion('v0.4.7'), '0.4.7')
  assert.equal(compareVersions('0.4.8', '0.4.7'), 1)
  assert.equal(compareVersions('0.4.7', '0.4.7'), 0)
  assert.equal(compareVersions('0.4.7', '0.4.7'), 0)
  assert.equal(compareVersions('1.0.0', '0.9.9'), 1)
  assert.equal(compareVersions('0.5.0-rc.2', '0.5.0'), -1)
  assert.equal(compareVersions('0.5.0-rc.2', '0.5.0-rc.1'), 1)
  assert.equal(compareVersions('garbage', '0.5.0'), null)
  assert.equal(isNewerVersion('0.4.7', '0.4.7'), false)
  assert.equal(isNewerVersion('0.4.8', '0.4.7'), true)
  assert.equal(currentPluginVersion(), CURRENT_VERSION)
})

test('update check reads GitHub release and reports a newer version', async () => {
  const requested = []
  const fake = async (url) => {
    requested.push(url)
    if (String(url).includes('/releases/latest')) {
      return new Response(JSON.stringify({
        tag_name: 'v99.0.0',
        html_url: 'https://github.com/juhe291/dsh-token-panel/releases/tag/v99.0.0',
        published_at: '2026-12-01T00:00:00Z',
      }), { status: 200 })
    }
    throw new Error('fallback should not be used')
  }
  const result = await checkForUpdate(CURRENT_VERSION, fake)
  assert.equal(result.updateAvailable, true)
  assert.equal(result.latestVersion, '99.0.0')
  assert.equal(result.currentVersion, CURRENT_VERSION)
  assert.equal(result.source, 'github-release')
  assert.equal(result.releaseUrl, 'https://github.com/juhe291/dsh-token-panel/releases/tag/v99.0.0')
  assert.equal(requested.length, 1)
})

test('update check reports current when latest equals current', async () => {
  const fake = async () => new Response(JSON.stringify({ tag_name: `v${CURRENT_VERSION}` }), { status: 200 })
  const result = await checkForUpdate(CURRENT_VERSION, fake)
  assert.equal(result.updateAvailable, false)
  assert.equal(result.latestVersion, CURRENT_VERSION)
})

test('update check falls back to raw package.json when the release API fails', async () => {
  const fake = async (url) => {
    if (String(url).includes('/releases/latest')) return new Response('no', { status: 403 })
    return new Response(JSON.stringify({ version: '0.6.0' }), { status: 200 })
  }
  const latest = await fetchLatestUpdateInfo(fake)
  assert.equal(latest.latestVersion, '0.6.0')
  assert.equal(latest.source, 'package-json')
  assert.equal(latest.releaseUrl, 'https://github.com/juhe291/dsh-token-panel/releases')
})
