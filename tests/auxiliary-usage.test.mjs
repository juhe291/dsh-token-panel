import assert from 'node:assert/strict'
import test from 'node:test'
import { installAuxiliaryUsageCapture } from '../lib/auxiliary-usage.js'

function setup() {
  let listener
  const host = {
    on(name, handler) {
      assert.equal(name, 'llm/stream')
      listener = handler
      return () => {}
    },
  }
  const samples = []
  installAuxiliaryUsageCapture(host, (sample) => { samples.push(sample) })
  return { listener, samples }
}

test('captures purpose-tagged llm/stream usage and passes every chunk through', async () => {
  const { listener, samples } = setup()
  const chunks = [
    { type: 'text-delta', index: 0, text: 'hi' },
    { type: 'usage', usage: { inputTokens: 5, outputTokens: 2, cacheReadTokens: 1 } },
    { type: 'finish', reason: { kind: 'stop' } },
  ]
  async function* source() {
    for (const chunk of chunks) yield chunk
  }
  const got = []
  for await (const chunk of listener(
    { provider: 'deepseek-official', model: 'deepseek-v4-flash', purpose: 'session-title', sessionId: 'session-x' },
    () => source(),
  )) got.push(chunk)
  assert.deepEqual(got, chunks)
  assert.equal(samples.length, 1)
  assert.equal(samples[0].sessionId, 'session-x')
  assert.equal(samples[0].purpose, 'session-title')
  assert.equal(samples[0].provider, 'deepseek-official')
  assert.equal(samples[0].model, 'deepseek-v4-flash')
  assert.ok(Number.isFinite(samples[0].startedAt))
  assert.deepEqual(samples[0].usage, { inputTokens: 5, outputTokens: 2, cacheReadTokens: 1, cacheWriteTokens: 0 })
})

test('ordinary conversation and compaction calls are left untouched', async () => {
  const { listener, samples } = setup()
  let nextCalls = 0
  for (const purpose of [undefined, 'compaction']) {
    let iterator
    async function* source() {
      iterator = 'source'
      yield { type: 'usage', usage: { inputTokens: 5, outputTokens: 2 } }
    }
    const returned = listener({ provider: 'deepseek-official', model: 'deepseek-v4-flash', purpose }, () => {
      nextCalls += 1
      return source()
    })
    assert.equal(iterator, undefined)
    for await (const _chunk of returned) { /* drain */ }
    assert.equal(iterator, 'source')
  }
  assert.equal(nextCalls, 2)
  assert.equal(samples.length, 0)
})

test('usage produced before an interrupted stream is still reported', async () => {
  const { listener, samples } = setup()
  async function* source() {
    yield { type: 'usage', usage: { inputTokens: 7, outputTokens: 3 } }
    throw new Error('interrupted')
  }
  await assert.rejects(async () => {
    for await (const _chunk of listener(
      { provider: 'deepseek-official', model: 'deepseek-v4-flash', purpose: 'auto-review', sessionId: 'session-y' },
      () => source(),
    )) { /* drain */ }
  }, /interrupted/)
  assert.equal(samples.length, 1)
  assert.equal(samples[0].usage.inputTokens, 7)
})
