import assert from 'node:assert/strict'
import test from 'node:test'
import { installSearchUsageCapture, isSearchEntrySeq, SEARCH_SEQ_BASE, searchUsageFromResponse } from '../lib/search-usage.js'

const PAYLOAD = {
  model: 'deepseek-v4-flash',
  content: [{ type: 'text', text: 'result' }],
  usage: {
    input_tokens: 1200,
    output_tokens: 80,
    cache_read_input_tokens: 500,
    cache_creation_input_tokens: 25,
  },
}

function makeResponse(payload) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

test('searchUsageFromResponse reads official Anthropic-compatible usage', () => {
  assert.deepEqual(searchUsageFromResponse(PAYLOAD), {
    model: 'deepseek-v4-flash',
    usage: { inputTokens: 1200, outputTokens: 80, cacheReadTokens: 500, cacheWriteTokens: 25, reasoningTokens: 0 },
  })
  assert.equal(searchUsageFromResponse({ model: 'deepseek-v4-flash', usage: { input_tokens: -1, output_tokens: 2 } }), null)
  assert.equal(searchUsageFromResponse({ usage: PAYLOAD.usage }), null)
  assert.equal(searchUsageFromResponse({ model: 'deepseek-v4-flash' }), null)
  assert.equal(isSearchEntrySeq(-SEARCH_SEQ_BASE), true)
  assert.equal(isSearchEntrySeq(-2), false)
})

test('observes exact search usage, returns the provider response unchanged, and restores hooks', async () => {
  const oldFetch = globalThis.fetch
  const base = async () => makeResponse(PAYLOAD)
  globalThis.fetch = base
  const result = { ok: true }
  const originalSearch = async (query) => {
    const response = await fetch('https://api.deepseek.com/anthropic/v1/messages', { method: 'POST', body: '{}' })
    return { result, parsed: await response.json() }
  }
  const web = { search: originalSearch }
  const samples = []
  const gaps = []
  const disposers = []
  const cleanup = installSearchUsageCapture({
    get: (name) => name === 'web' ? web : undefined,
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(dispose)
    },
  }, {
    getSessionId: () => 'session-search',
    onUsage(sample) { samples.push(sample); return true },
    onGap(gap) { gaps.push(gap) },
  })
  try {
    const got = await web.search('query')
    assert.deepEqual(got, { result, parsed: PAYLOAD })
    assert.equal(samples.length, 1)
    assert.equal(samples[0].sessionId, 'session-search')
    assert.equal(samples[0].model, 'deepseek-v4-flash')
    assert.equal(samples[0].provider, 'deepseek-official')
    assert.equal(samples[0].usage.inputTokens, 1200)
    assert.equal(samples[0].usage.cacheReadTokens, 500)
    assert.equal(samples[0].usage.cacheWriteTokens, 25)
    assert.equal(gaps.length, 0)
    assert.notEqual(web.search, originalSearch)
    cleanup()
    assert.equal(web.search, originalSearch)
    assert.equal(globalThis.fetch, base)
    await web.search('after cleanup')
    assert.equal(samples.length, 1)
  } finally {
    cleanup()
    globalThis.fetch = oldFetch
  }
})

test('a search without valid usage is counted as one coverage gap, not invented tokens', async () => {
  const oldFetch = globalThis.fetch
  const base = async () => makeResponse({ model: 'deepseek-v4-flash', content: [] })
  globalThis.fetch = base
  const web = {
    search: async () => {
      const response = await fetch('https://api.deepseek.com/anthropic/v1/messages', { method: 'POST', body: '{}' })
      return { parsed: await response.json() }
    },
  }
  const samples = []
  const gaps = []
  const cleanup = installSearchUsageCapture({ get: (name) => name === 'web' ? web : undefined }, {
    getSessionId: () => 'session-gap',
    onUsage(sample) { samples.push(sample); return true },
    onGap(gap) { gaps.push(gap) },
  })
  try {
    await web.search('query')
    assert.equal(samples.length, 0)
    assert.equal(gaps.length, 1)
    assert.equal(gaps[0].sessionId, 'session-gap')
    assert.equal(gaps[0].reason, 'usage-unavailable')
  } finally {
    cleanup()
    globalThis.fetch = oldFetch
  }
})
