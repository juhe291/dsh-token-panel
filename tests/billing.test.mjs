import assert from 'node:assert/strict'
import test from 'node:test'
import {
  advanceBillingFold,
  billingEntriesFromEvents,
  createBillingFoldState,
  deserializeBillingFold,
  serializeBillingFold,
} from '../lib/billing.js'

const usage = (i, o, cr = 0, cw = 0) => ({
  inputTokens: i,
  outputTokens: o,
  cacheReadTokens: cr,
  cacheWriteTokens: cw,
})

const message = (seq, time, turn, step, u, model, provider = 'deepseek-official') => ({
  type: 'assistant/message',
  seq,
  time,
  data: {
    turn,
    step,
    usage: u,
    message: { source: { kind: 'model', provider, model } },
  },
})

const header = (time, model) => ({
  type: 'request/header',
  time,
  data: { header: { config: { provider: 'deepseek-official', model } } },
})

test('each settlement keeps its own routed model and timestamp', () => {
  const entries = billingEntriesFromEvents([
    header(10, 'deepseek-v4-flash'),
    message(2, 1000, 1, 1, usage(100, 50, 1000), 'deepseek-v4-flash'),
    header(1500, 'deepseek-v4-pro'),
    message(4, 2000, 1, 2, usage(200, 60, 3000), 'deepseek-v4-pro'),
  ])
  assert.equal(entries.length, 2)
  assert.deepEqual(entries.map(({ t, model, i, o, cr, cw }) => ({ t, model, i, o, cr, cw })), [
    { t: 1000, model: 'deepseek-v4-flash', i: 100, o: 50, cr: 1000, cw: 0 },
    { t: 2000, model: 'deepseek-v4-pro', i: 200, o: 60, cr: 3000, cw: 0 },
  ])
})

test('same-turn/step settlements replace rather than double count', () => {
  const entries = billingEntriesFromEvents([
    message(2, 1000, 1, 1, usage(100, 50, 1000), 'deepseek-v4-flash'),
    message(4, 2000, 1, 1, usage(120, 70, 1100), 'deepseek-v4-flash'),
    // identical duplicate is a no-op
    message(5, 2500, 1, 1, usage(120, 70, 1100), 'deepseek-v4-flash'),
  ])
  assert.equal(entries.length, 1)
  assert.deepEqual(entries[0], {
    seq: 4, t: 2000, model: 'deepseek-v4-flash', provider: 'deepseek-official', i: 120, o: 70, cr: 1100, cw: 0,
  })
})

test('llm/retry-started closes the slot so the retried attempt is added', () => {
  const entries = billingEntriesFromEvents([
    message(2, 1000, 5, 1, usage(100, 50, 0), 'deepseek-v4-flash'),
    { type: 'llm/retry-started', time: 1100, data: { turn: 5, step: 1, retry: 1 } },
    message(4, 2000, 5, 1, usage(100, 50, 0), 'deepseek-v4-flash'),
  ])
  assert.equal(entries.length, 2)
  assert.equal(entries.reduce((sum, entry) => sum + entry.i, 0), 200)
})

test('assistant/attempt usage comes from the usage stream chunk and header model', () => {
  const entries = billingEntriesFromEvents([
    header(10, 'deepseek-v4-pro'),
    {
      type: 'assistant/attempt',
      seq: 3,
      time: 1500,
      data: {
        turn: 1,
        step: 1,
        stream: [
          { type: 'text-chunks', time0: 1000, index: 0, dt: [1], texts: ['hi'] },
          { type: 'chunk', time: 1400, chunk: { type: 'usage', usage: usage(40, 20, 500) } },
        ],
      },
    },
  ])
  assert.equal(entries.length, 1)
  assert.deepEqual(entries[0], { seq: 3, t: 1500, model: 'deepseek-v4-pro', provider: 'deepseek-official', i: 40, o: 20, cr: 500, cw: 0 })
})

test('zero-token samples and unrelated events produce no ledger entries', () => {
  const entries = billingEntriesFromEvents([
    { type: 'turn/start', time: 1, data: { turn: 1 } },
    { type: 'assistant/attempt', seq: 2, time: 1000, data: { turn: 1, step: 1, stream: [] } },
    message(3, 1100, 1, 2, usage(0, 0, 0), 'deepseek-v4-flash'),
  ])
  assert.deepEqual(entries, [])
})

test('step/start is the request-time billing anchor for its assistant message', () => {
  const entries = billingEntriesFromEvents([
    { type: 'step/start', seq: 1, time: 500_000, data: { turn: 7, step: 2 } },
    message(3, 900_000, 7, 2, usage(10, 20, 30), 'deepseek-v4-flash'),
  ])
  assert.equal(entries.length, 1)
  assert.equal(entries[0].t, 500_000)
})

test('compaction/summary usage is a separate billable entry', () => {
  const entries = billingEntriesFromEvents([
    header(10, 'deepseek-v4-flash'),
    message(2, 1000, 1, 1, usage(100, 50, 1000), 'deepseek-v4-flash'),
    {
      type: 'compaction/summary',
      seq: 4,
      time: 2000,
      data: {
        provider: 'deepseek-official',
        model: 'deepseek-v4-flash',
        usage: usage(728_712, 2_863, 16_256),
      },
    },
  ])
  assert.equal(entries.length, 2)
  assert.deepEqual(entries[1], {
    seq: 4, t: 2000, model: 'deepseek-v4-flash', provider: 'deepseek-official', i: 728_712, o: 2_863, cr: 16_256, cw: 0,
  })
})

test('usage inherited from a fork seed is not billed again', () => {
  const entries = billingEntriesFromEvents([
    { type: 'session', seq: 0, time: 1, isSeeded: true },
    message(1, 1000, 1, 1, usage(100, 50, 0), 'deepseek-v4-flash'),
    { type: 'session/end-seed', seq: 2, time: 1100, data: { inherited: true } },
    message(3, 2000, 1, 2, usage(20, 5, 0), 'deepseek-v4-flash'),
  ])
  assert.equal(entries.length, 1)
  assert.equal(entries[0].seq, 3)
})

test('auxiliary llm/stream usage is recorded as its own entry with request time', () => {
  const entries = billingEntriesFromEvents([
    {
      type: 'token-panel/aux-usage',
      seq: 9,
      time: 5000,
      data: {
        t: 4000,
        provider: 'deepseek-official',
        model: 'deepseek-v4-flash',
        purpose: 'session-title',
        usage: usage(500, 30, 0),
      },
    },
  ])
  assert.equal(entries.length, 1)
  assert.deepEqual(entries[0], {
    seq: 9, t: 4000, model: 'deepseek-v4-flash', provider: 'deepseek-official', i: 500, o: 30, cr: 0, cw: 0,
  })
})

test('provider is taken from message.source (not inferred from the model name)', () => {
  const entries = billingEntriesFromEvents([
    { type: 'request/header', time: 1, data: { header: { config: { provider: 'openrouter', model: 'deepseek-v4-flash' } } } },
    message(2, 1000, 1, 1, usage(10, 20), 'deepseek-v4-flash', 'openrouter'),
  ])
  assert.equal(entries[0].provider, 'openrouter')
})

test('incremental fold matches a full fold across appended events and replacements', () => {
  const first = [
    header(10, 'deepseek-v4-flash'),
    message(2, 1000, 1, 1, usage(100, 50, 1000), 'deepseek-v4-flash'),
  ]
  const state = createBillingFoldState(first)
  advanceBillingFold(state, first, 0)
  const second = [
    ...first,
    message(4, 2000, 1, 1, usage(120, 70, 1100), 'deepseek-v4-flash'),
    {
      type: 'compaction/summary', seq: 5, time: 3000,
      data: { provider: 'deepseek-official', model: 'deepseek-v4-flash', usage: usage(300, 10, 50) },
    },
    message(6, 4000, 1, 2, usage(5, 6, 7), 'deepseek-v4-pro'),
  ]
  advanceBillingFold(state, second, first.length)
  const incremental = state.entries.filter((entry) => entry.i + entry.o + entry.cr + entry.cw > 0)
  assert.deepEqual(incremental, billingEntriesFromEvents(second))
})

test('a serialized fold rehydrates and continues incrementally', () => {
  const first = [
    header(10, 'deepseek-v4-flash'),
    message(2, 1000, 1, 1, usage(100, 50, 1000), 'deepseek-v4-flash'),
    { type: 'step/start', seq: 3, time: 1500, data: { turn: 1, step: 2 } },
  ]
  const state = createBillingFoldState(first)
  advanceBillingFold(state, first, 0)
  const restored = deserializeBillingFold(JSON.parse(JSON.stringify(serializeBillingFold(state))))
  assert.ok(restored)
  assert.deepEqual(restored.entries, state.entries)
  assert.equal(restored.processed, first.length)
  const next = [...first, message(4, 2000, 1, 2, usage(5, 6, 7), 'deepseek-v4-flash')]
  advanceBillingFold(restored, next, restored.processed)
  assert.deepEqual(restored.entries, billingEntriesFromEvents(next))
  assert.equal(restored.entries.at(-1).t, 1500)
})
