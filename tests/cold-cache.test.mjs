import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { serializeBillingFold } from '../lib/billing.js'
import { Config, TokenPanelService } from '../lib/index.js'

const SESSION_ID = 'session-cache-test'
const EVENTS = [{
  type: 'assistant/message',
  seq: 1,
  time: Date.parse('2026-10-01T02:00:00Z'),
  data: {
    turn: 1,
    step: 1,
    usage: { inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0 },
    message: { source: { kind: 'model', provider: 'deepseek-official', model: 'deepseek-v4-flash' } },
  },
}]

function makeService(dataDir, revision) {
  const svc = Object.create(TokenPanelService.prototype)
  Object.assign(svc, {
    config: Config({ dataDir }),
    dataDir,
    frozenCosts: new Map(),
    frozenCostsDirty: false,
    auxUsage: new Map(),
    searchGaps: {},
    ledgers: new Map(),
    cachedLedgers: new Map(),
    ledgerRevisions: new Map(),
    ledgerCacheDirty: false,
    ledgerCacheVersion: 0,
    ledgerCacheTimer: null,
    knownSessions: new Map([[SESSION_ID, { label: SESSION_ID, totalTokens: 1, lastSeen: 1 }]]),
    ledgerLoaded: false,
    ledgerLoading: null,
    sessionModelUsage: new Map(),
    sessionCost: new Map(),
    reads: 0,
  })
  svc.ctx = {
    logger: { debug() {}, warn() {} },
    agents: { list: () => [] },
    get: (name) => {
      if (name === 'sessionPersistence') {
        return { list: async () => [{ header: { id: SESSION_ID }, revision }] }
      }
      if (name === 'sessionQuery') {
        return { readSession: async () => { svc.reads += 1; return { events: EVENTS } } }
      }
      return undefined
    },
  }
  return svc
}

test('a matching persistence revision reuses the disk ledger without readSession', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-token-panel-cache-'))
  try {
    const seed = makeService(dataDir, 'rev-1')
    const ledger = seed.buildLedger(SESSION_ID, EVENTS)
    fs.writeFileSync(path.join(dataDir, 'ledger-cache.json'), JSON.stringify({
      version: 1,
      sessions: { [SESSION_ID]: { revision: 'rev-1', fold: serializeBillingFold(ledger.fold) } },
    }))
    const svc = makeService(dataDir, 'rev-1')
    svc.loadLedgerCache()
    await svc.ensureLedgerLoaded()
    assert.equal(svc.reads, 0)
    assert.equal(svc.ledgers.get(SESSION_ID).cost, ledger.cost)
    if (svc.ledgerCacheTimer) clearTimeout(svc.ledgerCacheTimer)
  } finally {
    fs.rmSync(dataDir, { recursive: true, force: true })
  }
})

test('a changed persistence revision falls back to readSession', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-token-panel-cache-'))
  try {
    const seed = makeService(dataDir, 'rev-1')
    const ledger = seed.buildLedger(SESSION_ID, EVENTS)
    fs.writeFileSync(path.join(dataDir, 'ledger-cache.json'), JSON.stringify({
      version: 1,
      sessions: { [SESSION_ID]: { revision: 'rev-1', fold: serializeBillingFold(ledger.fold) } },
    }))
    const svc = makeService(dataDir, 'rev-2')
    svc.loadLedgerCache()
    await svc.ensureLedgerLoaded()
    assert.equal(svc.reads, 1)
    assert.equal(svc.ledgers.get(SESSION_ID).cost, ledger.cost)
    assert.equal(svc.ledgerRevisions.get(SESSION_ID), 'rev-2')
    if (svc.ledgerCacheTimer) clearTimeout(svc.ledgerCacheTimer)
  } finally {
    fs.rmSync(dataDir, { recursive: true, force: true })
  }
})

test('auxiliary usage persists to aux-usage.jsonl and folds into the ledger', () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-token-panel-aux-'))
  try {
    const svc = makeService(dataDir, 'rev-1')
    const base = svc.buildLedger(SESSION_ID, EVENTS).cost
    svc.recordAuxiliaryUsage({
      sessionId: SESSION_ID,
      provider: 'deepseek-official',
      model: 'deepseek-v4-flash',
      purpose: 'session-title',
      startedAt: Date.parse('2026-10-01T02:00:00Z'),
      usage: { inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
    })
    const file = path.join(dataDir, 'aux-usage.jsonl')
    assert.equal(fs.readFileSync(file, 'utf8').trim().split('\n').length, 1)
    const reloaded = makeService(dataDir, 'rev-1')
    reloaded.loadAuxUsage()
    const ledger = reloaded.buildLedger(SESSION_ID, EVENTS)
    assert.equal(ledger.auxApplied, 1)
    assert.equal(ledger.cost, base * 2)
    if (svc.ledgerCacheTimer) clearTimeout(svc.ledgerCacheTimer)
    if (reloaded.ledgerCacheTimer) clearTimeout(reloaded.ledgerCacheTimer)
  } finally {
    fs.rmSync(dataDir, { recursive: true, force: true })
  }
})

test('exact search usage persists separately and is summarized as exact search cost', () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-token-panel-search-'))
  try {
    const svc = makeService(dataDir, 'rev-1')
    const base = svc.buildLedger(SESSION_ID, EVENTS).cost
    assert.equal(svc.recordSearchUsage({
      sessionId: SESSION_ID,
      startedAt: Date.parse('2026-10-01T02:00:00Z'),
      model: 'deepseek-v4-flash',
      provider: 'deepseek-official',
      usage: { inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
    }), true)
    assert.equal(fs.readFileSync(path.join(dataDir, 'search-usage.jsonl'), 'utf8').trim().split('\n').length, 1)
    const ledger = svc.buildLedger(SESSION_ID, EVENTS)
    assert.equal(ledger.searchCalls, 1)
    assert.ok(ledger.searchCost > 0)
    assert.equal(ledger.cost, base + ledger.searchCost)
    const reloaded = makeService(dataDir, 'rev-1')
    reloaded.loadAuxUsage()
    reloaded.loadSearchUsage()
    const reloadedLedger = reloaded.buildLedger(SESSION_ID, EVENTS)
    assert.equal(reloadedLedger.searchCalls, 1)
    assert.equal(reloadedLedger.cost, ledger.cost)
    for (const timerOwner of [svc, reloaded]) {
      if (timerOwner.ledgerCacheTimer) clearTimeout(timerOwner.ledgerCacheTimer)
    }
  } finally {
    fs.rmSync(dataDir, { recursive: true, force: true })
  }
})

test('search coverage gaps stay uncovered by default and are estimated only when configured', () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-token-panel-gaps-'))
  try {
    const svc = makeService(dataDir, 'rev-1')
    svc.config = Config({ dataDir, searchEstimateCny: 0 })
    const ledger = svc.buildLedger(SESSION_ID, EVENTS)
    svc.ledgers.set(SESSION_ID, ledger)
    svc.recordSearchGap({
      sessionId: SESSION_ID,
      startedAt: Date.parse('2026-10-01T02:00:00Z'),
      reason: 'usage-unavailable',
    })
    const withoutEstimate = svc.collectStats()
    assert.equal(withoutEstimate.search.estimatedCalls, 0)
    assert.equal(withoutEstimate.search.uncoveredCalls, 1)
    assert.equal(withoutEstimate.search.estimatedCost, 0)
    assert.equal(withoutEstimate.months.reduce((sum, month) => sum + month.cost, 0), ledger.cost)
    svc.config = Config({ dataDir, searchEstimateCny: 0.02 })
    const withEstimate = svc.collectStats()
    assert.equal(withEstimate.search.estimatedCalls, 1)
    assert.equal(withEstimate.search.uncoveredCalls, 0)
    assert.equal(withEstimate.search.estimatedCost, 0.02)
    assert.ok(Math.abs(withEstimate.months.reduce((sum, month) => sum + month.cost, 0) - (ledger.cost + 0.02)) < 1e-9)
    const reloaded = makeService(dataDir, 'rev-1')
    reloaded.loadSearchGaps()
    assert.equal(reloaded.searchGaps['2026-10-01'], 1)
    for (const timerOwner of [svc, reloaded]) {
      if (timerOwner.ledgerCacheTimer) clearTimeout(timerOwner.ledgerCacheTimer)
    }
  } finally {
    fs.rmSync(dataDir, { recursive: true, force: true })
  }
})
