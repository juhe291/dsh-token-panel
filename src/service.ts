import type { IncomingMessage } from 'node:http'
import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Context, Service } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type { Session } from '@deepseek-ai/dsh-session'
import type { SessionProjectionRegistry } from '@deepseek-ai/dsh-session-projection'
import type { SessionTitleService } from '@deepseek-ai/dsh-session-title'
import type { TokenMeter, TokenUsageProjection } from '@deepseek-ai/dsh-token-meter'
import { installAuxiliaryUsageCapture, type AuxiliaryUsageSample } from './auxiliary-usage.ts'
import { advanceBillingFold, createBillingFoldState, deserializeBillingFold, serializeBillingFold, type BillingEntry, type BillingFoldState, type SerializedBillingFold } from './billing.ts'
import { resolveCurrentModelPrices, resolvePriceEstimate, resolveTierAtForProvider, tierCost, type PriceEstimate, type PriceTier } from './pricing.ts'
import { installSearchUsageCapture, isSearchEntrySeq, SEARCH_SEQ_BASE, type SearchGapSample, type SearchUsageSample } from './search-usage.ts'
import { checkForUpdate as checkPluginUpdate, currentPluginVersion, type UpdateCheckResult } from './update-check.ts'
import { Config, HISTORY_CAP, dayKey, defaultDataDir, monthKey } from './types.ts'
import type { DayStat, HistoryPoint, KnownSession, LastUsage, MonthStat, SessionLedger, SessionQueryLike, SessionTokenSnapshot, TokenPanelSnapshot, TokenStats, UsageBucket, UsageDeltaLine } from './types.ts'

declare module '@deepseek-ai/cordis' {
  interface Context {
    tokenPanel: TokenPanelService
  }
}
/**
 * Service aggregating token data for the panel. Constructing the service
 * registers it on `ctx.tokenPanel` (the Service base class provides the
 * key automatically), so the web surface can resolve it through a stable
 * key even while the web server binds later.
 */
export class TokenPanelService extends Service {
  static Config = Config

  private readonly history = new Map<string, HistoryPoint[]>()
  private readonly lastUsage = new Map<string, LastUsage>()
  private readonly knownSessions = new Map<string, KnownSession>()
  /** Per-session per-model token buckets (rebuilt from logs on restart). */
  private readonly sessionModelUsage = new Map<string, Map<string, { i: number; o: number; cr: number; cw: number }>>()
  /** Per-session cumulative cost priced at each delta's historical rate. */
  private readonly sessionCost = new Map<string, number>()
  /** Auxiliary llm/stream usage kept outside the session log (separate JSONL). */
  private readonly auxUsage = new Map<string, BillingEntry[]>()
  /** Daily counts of search requests for which no exact usage was observed. */
  private searchGaps: Record<string, number> = {}
  /** Event-sourced ledgers: exact per-request model + timestamp attribution. */
  private readonly ledgers = new Map<string, SessionLedger>()
  /** Validated cold-session ledger summaries loaded from disk (not yet adopted). */
  private readonly cachedLedgers = new Map<string, { readonly revision: string; readonly fold: BillingFoldState }>()
  /** Persisted revision each in-memory ledger is known to correspond to. */
  private readonly ledgerRevisions = new Map<string, string>()
  private ledgerCacheDirty = false
  private ledgerCacheVersion = 0
  private ledgerCacheTimer: ReturnType<typeof setTimeout> | null = null
  /** Frozen per-settlement CNY amounts: `${sessionId}|${seq}` -> cost. */
  private readonly frozenCosts = new Map<string, number>()
  private frozenCostsDirty = false
  private ledgerLoaded = false
  private ledgerLoading: Promise<void> | null = null
  private lastSampleAt = 0
  private readonly dataDir: string
  private lastTpsOutput = 0
  private lastTpsAt = 0
  private cachedBalance: { value: number; currency: string; at: number } | null = null
  private balanceInFlight = false
  private updateCheckCache: { at: number; result: UpdateCheckResult } | null = null

  constructor(ctx: Context, public readonly config: Config) {
    super(ctx, 'tokenPanel')
    this.dataDir = config.dataDir !== undefined && config.dataDir !== ''
      ? config.dataDir
      : defaultDataDir()
    this.loadState()
    this.loadKnownSessions()
    this.rebuildSessionModelUsage()
    this.loadFrozenCosts()
    this.loadLedgerCache()
    this.loadAuxUsage()
    this.loadSearchUsage()
    this.loadSearchGaps()
  }

  /** Robust JSONL store for auxiliary usage (never mutates session logs). */
  private loadAuxUsage(): void {
    try {
      const path = join(this.dataDir, 'aux-usage.jsonl')
      if (!existsSync(path)) return
      let lineNumber = 0
      for (const line of readFileSync(path, 'utf8').split('\n')) {
        lineNumber += 1
        if (line.trim() === '') continue
        try {
          const raw = JSON.parse(line) as Record<string, unknown>
          const sessionId = raw.s
          if (typeof sessionId !== 'string' || sessionId === '') continue
          if (typeof raw.t !== 'number' || typeof raw.i !== 'number' || typeof raw.o !== 'number'
            || typeof raw.cr !== 'number' || typeof raw.cw !== 'number') continue
          const entry: BillingEntry = {
            seq: typeof raw.seq === 'number' && raw.seq < 0 ? raw.seq : -lineNumber,
            t: raw.t,
            model: typeof raw.model === 'string' ? raw.model : typeof raw.m === 'string' ? raw.m : 'unknown',
            provider: typeof raw.provider === 'string' ? raw.provider : typeof raw.p === 'string' ? raw.p : 'unknown',
            i: raw.i,
            o: raw.o,
            cr: raw.cr,
            cw: raw.cw,
          }
          const list = this.auxUsage.get(sessionId) ?? []
          list.push(entry)
          this.auxUsage.set(sessionId, list)
        } catch {
          // Torn or foreign aux line: skip.
        }
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: auxiliary usage restore failed: ${String(error)}`)
    }
  }

  /** Load exact native-search usage into the same external fold list as aux. */
  private loadSearchUsage(): void {
    try {
      const path = join(this.dataDir, 'search-usage.jsonl')
      if (!existsSync(path)) return
      const counts = new Map<string, number>()
      let lineNumber = 0
      for (const line of readFileSync(path, 'utf8').split('\n')) {
        lineNumber += 1
        if (line.trim() === '') continue
        try {
          const raw = JSON.parse(line) as Record<string, unknown>
          const sessionId = raw.s
          if (typeof sessionId !== 'string' || sessionId === '') continue
          if (typeof raw.t !== 'number' || typeof raw.i !== 'number' || typeof raw.o !== 'number'
            || typeof raw.cr !== 'number' || typeof raw.cw !== 'number') continue
          const count = (counts.get(sessionId) ?? 0) + 1
          counts.set(sessionId, count)
          const seq = typeof raw.seq === 'number' && isSearchEntrySeq(raw.seq)
            ? raw.seq
            : -(SEARCH_SEQ_BASE + lineNumber)
          const entry: BillingEntry = {
            seq,
            t: raw.t,
            model: typeof raw.model === 'string' ? raw.model : typeof raw.m === 'string' ? raw.m : 'unknown',
            provider: typeof raw.provider === 'string' ? raw.provider : typeof raw.p === 'string' ? raw.p : 'deepseek-official',
            i: raw.i,
            o: raw.o,
            cr: raw.cr,
            cw: raw.cw,
          }
          const list = this.auxUsage.get(sessionId) ?? []
          list.push(entry)
          this.auxUsage.set(sessionId, list)
        } catch {
          // Torn or foreign line: skip.
        }
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: search usage restore failed: ${String(error)}`)
    }
  }

  /** Load daily counts of search calls whose exact usage could not be read. */
  private loadSearchGaps(): void {
    try {
      const path = join(this.dataDir, 'search-coverage.json')
      if (!existsSync(path)) return
      const raw = JSON.parse(readFileSync(path, 'utf8')) as { version?: unknown; days?: unknown }
      if (raw.version !== 1 || raw.days === null || typeof raw.days !== 'object') return
      for (const [date, count] of Object.entries(raw.days as Record<string, unknown>)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(date) && typeof count === 'number' && Number.isFinite(count) && count > 0) {
          this.searchGaps[date] = Math.floor(count)
        }
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: search coverage restore failed: ${String(error)}`)
    }
  }

  /** Load disk-cached fold states; validated against persistence later. */
  private loadLedgerCache(): void {
    try {
      const path = join(this.dataDir, 'ledger-cache.json')
      if (!existsSync(path)) return
      const raw = JSON.parse(readFileSync(path, 'utf8')) as { version?: unknown; sessions?: unknown }
      if (raw?.version !== 1 || raw.sessions === null || typeof raw.sessions !== 'object') return
      for (const [id, record] of Object.entries(raw.sessions as Record<string, unknown>)) {
        if (record === null || typeof record !== 'object') continue
        const row = record as { revision?: unknown; fold?: unknown }
        if (typeof row.revision !== 'string') continue
        const fold = deserializeBillingFold(row.fold)
        if (fold !== undefined) this.cachedLedgers.set(id, { revision: row.revision, fold })
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: ledger cache restore failed: ${String(error)}`)
    }
  }

  /** A short-lived persistence observation (revision only) for cache checks. */
  private sessionPersistence(): { list(): Promise<readonly { header: { id: string }; revision: unknown }[]> } | undefined {
    try {
      const service = (this.ctx as unknown as { get(name: string): unknown }).get('sessionPersistence') as
        | { list?: () => Promise<readonly { header: { id: string }; revision: unknown }[]> }
        | undefined
      return service !== undefined && typeof service.list === 'function'
        ? { list: service.list.bind(service) }
        : undefined
    } catch {
      return undefined
    }
  }

  /** Schedule a debounced durable ledger-cache write after ledger changes. */
  private scheduleLedgerCacheSave(): void {
    this.ledgerCacheDirty = true
    this.ledgerCacheVersion += 1
    if (this.ledgerCacheTimer !== null) return
    this.ledgerCacheTimer = setTimeout(() => {
      this.ledgerCacheTimer = null
      void this.saveLedgerCache()
    }, 2000)
    this.ledgerCacheTimer.unref?.()
  }

  /**
   * Persist validated fold states. A session is written only when the
   * persistence revision we recorded for it still matches the current list,
   * so a cache hit next start is guaranteed to describe the same event log.
   */
  private async saveLedgerCache(): Promise<void> {
    if (!this.ledgerCacheDirty) return
    const version = this.ledgerCacheVersion
    try {
      const persistence = this.sessionPersistence()
      if (persistence === undefined) return
      const snapshots = await persistence.list()
      const liveRevisions = new Map<string, string>()
      for (const snapshot of snapshots) liveRevisions.set(snapshot.header.id, String(snapshot.revision))
      const sessions: Record<string, { revision: string; fold: SerializedBillingFold }> = {}
      for (const [id, ledger] of this.ledgers) {
        const revision = this.ledgerRevisions.get(id)
        if (revision === undefined || liveRevisions.get(id) !== revision) continue
        sessions[id] = { revision, fold: serializeBillingFold(ledger.fold) }
      }
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      const tmp = join(this.dataDir, 'ledger-cache.json.tmp')
      const final = join(this.dataDir, 'ledger-cache.json')
      writeFileSync(tmp, JSON.stringify({ version: 1, sessions }))
      renameSync(tmp, final)
      if (this.ledgerCacheVersion === version) this.ledgerCacheDirty = false
      else this.scheduleLedgerCacheSave()
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: ledger cache save failed: ${String(error)}`)
    }
  }

  /** Load the frozen price ledger written when a settlement was first priced. */
  private loadFrozenCosts(): void {
    try {
      const path = join(this.dataDir, 'price-ledger.json')
      if (!existsSync(path)) return
      const raw = JSON.parse(readFileSync(path, 'utf8')) as { version?: unknown; frozen?: unknown }
      if (raw?.version !== 1 || typeof raw.frozen !== 'object' || raw.frozen === null) return
      for (const [key, value] of Object.entries(raw.frozen as Record<string, unknown>)) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0) this.frozenCosts.set(key, value)
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: price ledger restore failed: ${String(error)}`)
    }
  }

  /** Persist frozen amounts atomically. Called after collect/preload. */
  private saveFrozenCosts(): void {
    if (!this.frozenCostsDirty) return
    try {
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      const frozen: Record<string, number> = {}
      for (const [key, value] of this.frozenCosts) frozen[key] = value
      const tmp = join(this.dataDir, 'price-ledger.json.tmp')
      const final = join(this.dataDir, 'price-ledger.json')
      writeFileSync(tmp, JSON.stringify({ version: 1, frozen }))
      renameSync(tmp, final)
      this.frozenCostsDirty = false
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: price ledger save failed: ${String(error)}`)
    }
  }

  /** Rebuild per-session per-model buckets by replaying the usage logs. */
  private rebuildSessionModelUsage(): void {
    if (!existsSync(this.dataDir)) return
    try {
      for (const entry of readdirSync(this.dataDir)) {
        if (!/^usage-\d{4}-\d{2}-\d{2}\.jsonl$/.test(entry)) continue
        for (const line of readFileSync(join(this.dataDir, entry), 'utf8').split('\n')) {
          if (line === '') continue
          try {
            const delta = JSON.parse(line) as UsageDeltaLine
            if (typeof delta.i !== 'number' || typeof delta.o !== 'number') continue
            this.addModelUsage(delta.s, delta.m, delta.i, delta.o, delta.cr, delta.cw)
            this.addSessionCost(delta.s, this.deltaCost(delta))
          } catch {
            // Torn or foreign line: skip.
          }
        }
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: session model usage rebuild failed: ${String(error)}`)
    }
  }

  /** Accumulate a delta into the per-session per-model bucket map. */
  private addModelUsage(sessionTail: string, model: string, i: number, o: number, cr: number, cw: number): void {
    let byModel = this.sessionModelUsage.get(sessionTail)
    if (byModel === undefined) {
      byModel = new Map()
      this.sessionModelUsage.set(sessionTail, byModel)
    }
    const key = typeof model === 'string' && model !== '' ? model : 'unknown'
    const bucket = byModel.get(key) ?? { i: 0, o: 0, cr: 0, cw: 0 }
    bucket.i += i
    bucket.o += o
    bucket.cr += cr
    bucket.cw += cw
    byModel.set(key, bucket)
  }

  /** Accumulate one delta's historical-rate cost into the session total. */
  private addSessionCost(sessionTail: string, cost: number): void {
    this.sessionCost.set(sessionTail, (this.sessionCost.get(sessionTail) ?? 0) + cost)
  }

  /**
   * Append not-yet-applied auxiliary usage entries to a fold. Auxiliary
   * entries live outside the session log (negative synthetic seq) and are
   * appended after folded raw entries, leaving existing indices intact.
   */
  private addAuxToFold(sessionId: string, fold: BillingFoldState, from: number): number {
    const list = this.auxUsage.get(sessionId) ?? []
    for (let i = from; i < list.length; i++) {
      const entry = list[i]
      if (entry !== undefined) fold.entries.push(entry)
    }
    return list.length
  }

  /** Aux seqs live in [-N, -1]; search entries use a disjoint range. */
  private nextAuxSeq(sessionId: string): number {
    let count = 0
    for (const entry of this.auxUsage.get(sessionId) ?? []) {
      if (!isSearchEntrySeq(entry.seq)) count += 1
    }
    return -(count + 1)
  }

  /** Summarize a fold into the ledger view, freezing first-seen prices. */
  private summarizeLedger(sessionId: string, fold: BillingFoldState, auxApplied: number): SessionLedger {
    const entries = fold.entries.filter((entry) => entry.i + entry.o + entry.cr + entry.cw > 0)
    const modelUsage: Record<string, { i: number; o: number; cr: number; cw: number }> = {}
    const unpricedModels = new Set<string>()
    const usageTotals = { uncachedInputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 }
    let cost = 0
    let searchCalls = 0
    let searchCost = 0
    for (const entry of entries) {
      const isSearch = isSearchEntrySeq(entry.seq)
      if (isSearch) searchCalls += 1
      let bucket = modelUsage[entry.model]
      if (bucket === undefined) {
        bucket = { i: 0, o: 0, cr: 0, cw: 0 }
        modelUsage[entry.model] = bucket
      }
      bucket.i += entry.i
      bucket.o += entry.o
      bucket.cr += entry.cr
      bucket.cw += entry.cw
      usageTotals.uncachedInputTokens += entry.i
      usageTotals.outputTokens += entry.o
      usageTotals.cacheReadTokens += entry.cr
      usageTotals.cacheWriteTokens += entry.cw
      const key = `${sessionId}|${entry.seq}`
      const frozen = this.frozenCosts.get(key)
      const resolved = resolveTierAtForProvider(this.config, entry.model, entry.t, entry.provider)
      if (frozen === undefined && resolved === undefined) {
        // Community convention: a missing price is missing information, never
        // a reason to fall back to another model's rate (or to zero).
        unpricedModels.add(entry.model)
        continue
      }
      if (frozen !== undefined) {
        // Price changes never rewrite yesterday: once priced, the amount for
        // this settlement is frozen (community: explicit reprice only).
        cost += frozen
        if (isSearch) searchCost += frozen
        continue
      }
      const amount = tierCost(resolved!.tier, entry.i, entry.cr, entry.cw, entry.o)
      cost += amount
      if (isSearch) searchCost += amount
      this.frozenCosts.set(key, amount)
      this.frozenCostsDirty = true
    }
    return {
      eventCount: fold.processed,
      entries,
      cost,
      modelUsage,
      unpricedModels: [...unpricedModels].sort(),
      usageTotals,
      fold,
      auxApplied,
      searchCalls,
      searchCost,
    }
  }

  /** Build one session's billing ledger from its raw Session events. */
  private buildLedger(sessionId: string, events: readonly unknown[]): SessionLedger {
    const fold = createBillingFoldState(events)
    advanceBillingFold(fold, events, 0)
    const auxApplied = this.addAuxToFold(sessionId, fold, 0)
    return this.summarizeLedger(sessionId, fold, auxApplied)
  }

  /** Advance a live session's ledger by folding only newly appended events. */
  private syncLedgerFromEvents(sessionId: string, events: readonly unknown[]): SessionLedger {
    const existing = this.ledgers.get(sessionId)
    const auxCount = (this.auxUsage.get(sessionId) ?? []).length
    if (existing !== undefined && existing.eventCount === events.length) {
      if (existing.auxApplied >= auxCount) return existing
      this.addAuxToFold(sessionId, existing.fold, existing.auxApplied)
      const ledger = this.summarizeLedger(sessionId, existing.fold, auxCount)
      this.ledgers.set(sessionId, ledger)
      this.scheduleLedgerCacheSave()
      return ledger
    }
    let fold: BillingFoldState
    let auxFrom = 0
    if (existing !== undefined && existing.eventCount < events.length) {
      // Streaming path: only the new suffix is scanned. Replacement of the
      // previous (turn, step) entry and all fold state stay intact.
      fold = existing.fold
      advanceBillingFold(fold, events, existing.eventCount)
      auxFrom = existing.auxApplied
    } else {
      fold = createBillingFoldState(events)
      advanceBillingFold(fold, events, 0)
    }
    const auxApplied = this.addAuxToFold(sessionId, fold, auxFrom)
    const ledger = this.summarizeLedger(sessionId, fold, auxApplied)
    this.ledgers.set(sessionId, ledger)
    // The ledger changed: it no longer corresponds to the previously
    // recorded persistence revision until the next save validates it again.
    this.ledgerRevisions.delete(sessionId)
    this.scheduleLedgerCacheSave()
    return ledger
  }

  /**
   * Cold-start the event ledger: live agents come straight from memory; other
   * known sessions are loaded once through `sessionQuery.readSession`.
   * Robust when the optional service is unavailable (log fallback remains).
   */
  ensureLedgerLoaded(): Promise<void> {
    if (this.ledgerLoaded) return Promise.resolve()
    if (this.ledgerLoading !== null) return this.ledgerLoading
    this.ledgerLoading = (async () => {
      let fullyLoaded = false
      try {
        const agents = (this.ctx as Context & { agents: { list(): Agent[] } }).agents
        for (const agent of agents.list()) {
          try {
            this.syncLedgerFromEvents(agent.session.id, agent.session.events)
          } catch (error: unknown) {
            this.ctx.logger.debug(`token-panel: ledger sync failed for ${agent.session.id}: ${String(error)}`)
          }
        }
        let persistenceRevisions = new Map<string, string>()
        const persistence = this.sessionPersistence()
        if (persistence !== undefined) {
          try {
            for (const snapshot of await persistence.list()) {
              persistenceRevisions.set(snapshot.header.id, String(snapshot.revision))
            }
          } catch (error: unknown) {
            this.ctx.logger.debug(`token-panel: persistence list failed: ${String(error)}`)
          }
        }

        // Adopt disk-cached ledgers whose recorded persistence revision still
        // matches — no full session log decompression for unchanged sessions.
        for (const id of [...this.knownSessions.keys()]) {
          if (this.ledgers.has(id)) continue
          const cached = this.cachedLedgers.get(id)
          if (cached !== undefined && persistenceRevisions.get(id) === cached.revision) {
            const applied = cached.fold.entries.reduce((count, entry) => count + (entry.seq < 0 ? 1 : 0), 0)
            const auxApplied = this.addAuxToFold(id, cached.fold, applied)
            this.ledgers.set(id, this.summarizeLedger(id, cached.fold, auxApplied))
            this.ledgerRevisions.set(id, cached.revision)
          }
        }

        const query = (this.ctx as unknown as { get(name: string): unknown }).get('sessionQuery') as SessionQueryLike | undefined
        if (query === undefined || typeof query.readSession !== 'function') {
          // apply() can run before the optional query service is mounted. Do
          // not mark the ledger loaded in that case: the next snapshot poll
          // (1.5s later) retries instead of silently falling back forever to
          // the legacy usage-*.jsonl view.
          this.ctx.logger.debug('token-panel: sessionQuery not ready; ledger preload deferred')
        } else {
          const ids = [...this.knownSessions.keys()].filter((id) => !this.ledgers.has(id))
          let cursor = 0
          const worker = async (): Promise<void> => {
            for (;;) {
              const id = ids[cursor]
              cursor += 1
              if (id === undefined) return
              try {
                const snapshot = await query.readSession(id)
                if (snapshot !== undefined && Array.isArray(snapshot.events)) {
                  this.syncLedgerFromEvents(id, snapshot.events)
                  const revision = persistenceRevisions.get(id)
                  if (revision !== undefined) this.ledgerRevisions.set(id, revision)
                }
              } catch (error: unknown) {
                this.ctx.logger.debug(`token-panel: ledger read failed for ${id}: ${String(error)}`)
              }
            }
          }
          // Cold sessions are independent; a small worker pool avoids both a
          // sequential startup stall and unbounded full-log decompression.
          await Promise.all(Array.from({ length: Math.min(4, ids.length) }, () => worker()))
          fullyLoaded = true
        }
        if (this.ledgers.size > 0) this.scheduleLedgerCacheSave()
      } catch (error: unknown) {
        this.ctx.logger.warn(`token-panel: ledger preload failed: ${String(error)}`)
      } finally {
        this.saveFrozenCosts()
        if (fullyLoaded || this.knownSessions.size === 0) this.ledgerLoaded = true
        this.ledgerLoading = null
      }
    })()
    return this.ledgerLoading
  }

  /**
   * Explicitly reprice all history with the CURRENT config. Frozen amounts are
   * cleared only after a timestamped backup of the price ledger is written.
   * Exposed through POST /plugins/dsh-token-panel/reprice?confirm=1.
   */
  async repriceHistory(): Promise<{ cleared: number; backup?: string }> {
    if (this.ledgerLoading !== null) await this.ledgerLoading
    const cleared = this.frozenCosts.size
    const path = join(this.dataDir, 'price-ledger.json')
    let backup: string | undefined
    if (existsSync(path)) {
      backup = join(this.dataDir, `price-ledger.before-reprice-${Date.now()}.json`)
      try {
        copyFileSync(path, backup)
      } catch (error: unknown) {
        this.ctx.logger.warn(`token-panel: price ledger backup failed: ${String(error)}`)
        backup = undefined
        throw error
      }
    }
    this.frozenCosts.clear()
    this.frozenCostsDirty = true
    this.ledgers.clear()
    this.ledgerLoaded = false
    this.ledgerLoading = null
    await this.ensureLedgerLoaded()
    this.saveFrozenCosts()
    return { cleared, ...(backup !== undefined ? { backup } : {}) }
  }

  /**
   * Capture purpose-tagged auxiliary `llm/stream` calls (session title,
   * auto-review, timeline report, ...). Their usage is kept in a plugin-owned
   * `aux-usage.jsonl` file, not appended to the session log: DSH 0.3 refuses
   * unknown session events unless they are ignorable plugin records.
   * Compaction is skipped here because `compaction/summary` carries its usage.
   */
  installAuxiliaryUsageCapture(): void {
    try {
      installAuxiliaryUsageCapture(
        this.ctx as unknown as Parameters<typeof installAuxiliaryUsageCapture>[0],
        (sample: AuxiliaryUsageSample) => { this.recordAuxiliaryUsage(sample) },
      )
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: auxiliary usage capture install failed: ${String(error)}`)
    }
  }

  private recordAuxiliaryUsage(sample: AuxiliaryUsageSample): void {
    if (sample.sessionId === undefined) return
    const usage = sample.usage
    if (usage.inputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens <= 0) return
    const list = this.auxUsage.get(sample.sessionId) ?? []
    const entry: BillingEntry = {
      seq: this.nextAuxSeq(sample.sessionId),
      t: sample.startedAt,
      model: sample.model,
      provider: sample.provider,
      i: usage.inputTokens,
      o: usage.outputTokens,
      cr: usage.cacheReadTokens,
      cw: usage.cacheWriteTokens,
    }
    try {
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      appendFileSync(join(this.dataDir, 'aux-usage.jsonl'), `${JSON.stringify({ s: sample.sessionId, ...entry })}\n`)
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: auxiliary usage persist failed: ${String(error)}`)
      return
    }
    list.push(entry)
    this.auxUsage.set(sample.sessionId, list)
    const ledger = this.ledgers.get(sample.sessionId)
    if (ledger !== undefined && ledger.auxApplied < list.length) {
      this.addAuxToFold(sample.sessionId, ledger.fold, ledger.auxApplied)
      this.ledgers.set(sample.sessionId, this.summarizeLedger(sample.sessionId, ledger.fold, list.length))
      this.scheduleLedgerCacheSave()
    }
  }

  /**
   * Observe the official deepseek web search provider's direct Messages API
   * response. Exact usage is kept in `search-usage.jsonl`; a search whose
   * usage could not be read is counted in `search-coverage.json` instead.
   * Both files are plugin-owned — session logs stay untouched.
   */
  installSearchUsageCapture(): void {
    try {
      installSearchUsageCapture(
        this.ctx as unknown as Parameters<typeof installSearchUsageCapture>[0],
        {
          getSessionId: () => {
            try {
              const agents = (this.ctx as unknown as {
                agents?: { currentInitiator?: () => { session?: { id?: string } } | undefined }
              }).agents
              return agents?.currentInitiator?.()?.session?.id
            } catch {
              return undefined
            }
          },
          onUsage: (sample: SearchUsageSample) => this.recordSearchUsage(sample),
          onGap: (sample: SearchGapSample) => { this.recordSearchGap(sample) },
        },
      )
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: search usage capture install failed: ${String(error)}`)
    }
  }

  /** Persist one exact search-usage sample; false means the wrapper must record a gap. */
  private recordSearchUsage(sample: SearchUsageSample): boolean {
    if (sample.sessionId === undefined || sample.sessionId === '') return false
    const usage = sample.usage
    if (usage.inputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens <= 0) return false
    const list = this.auxUsage.get(sample.sessionId) ?? []
    let searchCount = 0
    for (const existing of list) if (isSearchEntrySeq(existing.seq)) searchCount += 1
    const entry: BillingEntry = {
      seq: -(SEARCH_SEQ_BASE + searchCount + 1),
      t: sample.startedAt,
      model: sample.model,
      provider: sample.provider,
      i: usage.inputTokens,
      o: usage.outputTokens,
      cr: usage.cacheReadTokens,
      cw: usage.cacheWriteTokens,
    }
    try {
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      appendFileSync(join(this.dataDir, 'search-usage.jsonl'), `${JSON.stringify({ s: sample.sessionId, ...entry })}\n`)
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: search usage persist failed: ${String(error)}`)
      return false
    }
    list.push(entry)
    this.auxUsage.set(sample.sessionId, list)
    try {
      const ledger = this.ledgers.get(sample.sessionId)
      if (ledger !== undefined && ledger.auxApplied < list.length) {
        this.addAuxToFold(sample.sessionId, ledger.fold, ledger.auxApplied)
        this.ledgers.set(sample.sessionId, this.summarizeLedger(sample.sessionId, ledger.fold, list.length))
        this.scheduleLedgerCacheSave()
      }
    } catch (error: unknown) {
      // The sample is durably saved even if the in-memory view fails; the next
      // ledger rebuild will include it, and we must not also count a gap.
      this.ctx.logger.warn(`token-panel: search usage ledger update failed: ${String(error)}`)
    }
    return true
  }

  /** Count one search call whose exact usage could not be captured (90-day cap). */
  private recordSearchGap(sample: SearchGapSample): void {
    const date = dayKey(sample.startedAt)
    this.searchGaps[date] = (this.searchGaps[date] ?? 0) + 1
    const dates = Object.keys(this.searchGaps).sort()
    while (dates.length > 90) {
      const oldest = dates.shift()
      if (oldest !== undefined) delete this.searchGaps[oldest]
    }
    try {
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      const tmp = join(this.dataDir, 'search-coverage.json.tmp')
      writeFileSync(tmp, JSON.stringify({ version: 1, days: this.searchGaps }))
      renameSync(tmp, join(this.dataDir, 'search-coverage.json'))
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: search coverage persist failed: ${String(error)}`)
    }
    this.ctx.logger.debug(`token-panel: search usage uncovered (${sample.reason}); counted in coverage gap`)
  }

  /** Restore previously-seen session snapshots from known-sessions.json. */
  private loadKnownSessions(): void {
    try {
      const path = join(this.dataDir, 'known-sessions.json')
      if (!existsSync(path)) return
      const rows = JSON.parse(readFileSync(path, 'utf8')) as Record<string, KnownSession>
      for (const [id, row] of Object.entries(rows)) {
        if (row !== null && typeof row === 'object'
          && typeof row.label === 'string' && typeof row.totalTokens === 'number') {
          this.knownSessions.set(id, row)
        }
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: known-sessions restore failed: ${String(error)}`)
    }
  }

  /** Persist the known-session registry atomically (tmp + rename). */
  private saveKnownSessions(): void {
    try {
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      const rows: Record<string, KnownSession> = {}
      for (const [id, row] of this.knownSessions) rows[id] = row
      const tmp = join(this.dataDir, 'known-sessions.json.tmp')
      const final = join(this.dataDir, 'known-sessions.json')
      writeFileSync(tmp, JSON.stringify(rows))
      renameSync(tmp, final)
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: known-sessions save failed: ${String(error)}`)
    }
  }

  /** Resolve the current headline price (shown in the footer badge). */
  resolvePrices(now: number): PriceEstimate {
    return resolvePriceEstimate(this.config, now)
  }

  /** Resolve the per-model price table in effect right now (flat/peak/offpeak). */
  resolveModelPrices(now: number): Record<string, PriceTier> {
    return resolveCurrentModelPrices(this.config, now)
  }

  /** Restore the last-seen usage baselines from state.json (crash-safe). */
  private loadState(): void {
    try {
      const statePath = join(this.dataDir, 'state.json')
      if (!existsSync(statePath)) return
      const state = JSON.parse(readFileSync(statePath, 'utf8')) as Record<string, LastUsage>
      for (const [id, usage] of Object.entries(state)) {
        if (usage !== null && typeof usage === 'object'
          && typeof usage.input === 'number' && typeof usage.output === 'number'
          && typeof usage.cacheRead === 'number' && typeof usage.cacheWrite === 'number') {
          this.lastUsage.set(id, usage)
        }
      }
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: state restore failed: ${String(error)}`)
    }
  }

  /** Persist last-seen baselines atomically (tmp + rename). */
  private saveState(): void {
    try {
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      const state: Record<string, LastUsage> = {}
      for (const [id, usage] of this.lastUsage) state[id] = usage
      const tmp = join(this.dataDir, 'state.json.tmp')
      const final = join(this.dataDir, 'state.json')
      writeFileSync(tmp, JSON.stringify(state))
      renameSync(tmp, final)
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: state save failed: ${String(error)}`)
    }
  }

  private sample(id: string, totalTokens: number, outputTokens: number, now: number): readonly HistoryPoint[] {
    let series = this.history.get(id)
    if (series === undefined) {
      series = []
      this.history.set(id, series)
    }
    // Only one sample per tick even when multiple tabs poll.
    if (now - this.lastSampleAt >= 500) {
      series.push({ t: now, total: totalTokens, output: outputTokens })
      if (series.length > HISTORY_CAP) series.shift()
    }
    return series
  }

  /** Persist a usage delta for one session to today's JSONL file. */
  private persistDelta(id: string, usage: TokenUsageProjection, now: number, model: string): void {
    const previous = this.lastUsage.get(id)
    if (previous === undefined) {
      // First observation (fresh install or a session unknown to state):
      // record the FULL current usage as the opening baseline so nothing
      // that happened before the panel started is silently lost. Subsequent
      // observations write deltas against this baseline.
      if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
      appendFileSync(join(this.dataDir, `usage-${dayKey(now)}.jsonl`), `${JSON.stringify({
        t: now,
        s: id.slice(-8),
        m: model,
        i: usage.uncachedInputTokens,
        o: usage.outputTokens,
        cr: usage.cacheReadTokens,
        cw: usage.cacheWriteTokens,
      } satisfies UsageDeltaLine)}\n`)
      this.addModelUsage(id.slice(-8), model, usage.uncachedInputTokens, usage.outputTokens, usage.cacheReadTokens, usage.cacheWriteTokens)
      this.lastUsage.set(id, {
        input: usage.uncachedInputTokens,
        output: usage.outputTokens,
        cacheRead: usage.cacheReadTokens,
        cacheWrite: usage.cacheWriteTokens,
      })
      this.saveState()
      return
    }
    const delta: UsageDeltaLine = {
      t: now,
      s: id.slice(-8),
      m: model,
      i: Math.max(0, usage.uncachedInputTokens - previous.input),
      o: Math.max(0, usage.outputTokens - previous.output),
      cr: Math.max(0, usage.cacheReadTokens - previous.cacheRead),
      cw: Math.max(0, usage.cacheWriteTokens - previous.cacheWrite),
    }
    this.lastUsage.set(id, {
      input: usage.uncachedInputTokens,
      output: usage.outputTokens,
      cacheRead: usage.cacheReadTokens,
      cacheWrite: usage.cacheWriteTokens,
    })
    if (delta.i === 0 && delta.o === 0 && delta.cr === 0 && delta.cw === 0) return
    if (!existsSync(this.dataDir)) mkdirSync(this.dataDir, { recursive: true })
    appendFileSync(join(this.dataDir, `usage-${dayKey(now)}.jsonl`), `${JSON.stringify(delta)}\n`)
    this.addModelUsage(id.slice(-8), model, delta.i, delta.o, delta.cr, delta.cw)
    this.addSessionCost(id.slice(-8), this.deltaCost(delta))
    this.saveState()
  }

  collect(): TokenPanelSnapshot {
    const ctx = this.ctx as Context & {
      tokenMeter: TokenMeter
      sessionProjections: SessionProjectionRegistry
      sessionTitle: SessionTitleService
      agents: { list(): Agent[] }
    }
    const agents = ctx.agents.list()
    const sessions: SessionTokenSnapshot[] = []
    const seen = new Set<string>()
    const now = Date.now()

    for (const agent of agents) {
      const session: Session = agent.session
      const id = session.id
      if (seen.has(id)) continue
      seen.add(id)

      // Event-sourced billing: exact model + timestamp per provider-reported
      // usage settlement. Rebuilt only when the session log has grown.
      let ledger: SessionLedger | undefined
      try {
        ledger = this.syncLedgerFromEvents(id, session.events)
      } catch (error: unknown) {
        ctx.logger.debug(`token-panel: ledger sync failed for ${id}: ${String(error)}`)
      }

      let usage: TokenUsageProjection | undefined
      let pressureTokens: number | undefined
      let projectedTokens: number | undefined
      let contextWindow: number | undefined
      let systemTokens = 0
      let toolsTokens = 0
      let messageTokens = 0

      try {
        const projection = ctx.sessionProjections.snapshot(session)
        const tokenUsage = projection.values.tokenUsage
        if (tokenUsage !== undefined) usage = tokenUsage
        const pressure = projection.values.contextPressure
        if (pressure !== undefined) {
          pressureTokens = pressure.pressureTokens
          projectedTokens = pressure.projectedTokens
          contextWindow = pressure.contextWindow
        }
        const breakdown = projection.values.contextBreakdown
        if (breakdown !== undefined) {
          systemTokens = breakdown.systemTokens
          toolsTokens = breakdown.toolsTokens
          messageTokens = breakdown.messageTokens
        }
      } catch (error: unknown) {
        // A cold or concurrently-removing session must not break the panel.
        ctx.logger.debug(`token-panel: projection read failed for ${id}: ${String(error)}`)
      }

      if (usage !== undefined) {
        try {
          this.persistDelta(id, usage, now, agent.options.model ?? 'unknown')
        } catch (error: unknown) {
          ctx.logger.warn(`token-panel: usage persist failed for ${id}: ${String(error)}`)
        }
      }

      let measurement: { totalTokens: number; surfaceTokens: number } | undefined
      try {
        measurement = ctx.tokenMeter.measure(session)
      } catch (error: unknown) {
        ctx.logger.debug(`token-panel: measure failed for ${id}: ${String(error)}`)
      }

      const totalTokens = measurement?.totalTokens ?? 0
      let title: string | undefined
      try {
        title = ctx.sessionTitle.get(session)?.title
      } catch (error: unknown) {
        ctx.logger.debug(`token-panel: title read failed for ${id}: ${String(error)}`)
      }
      // Display/cost come from the same ledger basis (includes compaction +
      // auxiliary usage); the host projection is only the fallback.
      const rowUsage = ledger !== undefined ? ledger.usageTotals : usage
      sessions.push({
        sessionId: id,
        live: true,
        model: agent.options.model,
        ...(ledger !== undefined
          ? { modelUsage: ledger.modelUsage }
          : this.sessionModelUsage.has(id.slice(-8))
            ? { modelUsage: Object.fromEntries([...this.sessionModelUsage.get(id.slice(-8))!.entries()].map(([model, bucket]) =>
              [model, { i: bucket.i, o: bucket.o, cr: bucket.cr, cw: bucket.cw }])) }
            : {}),
        ...(ledger !== undefined
          ? { cost: ledger.cost }
          : this.sessionCost.has(id.slice(-8)) ? { cost: this.sessionCost.get(id.slice(-8)) } : {}),
        ...(ledger !== undefined && ledger.unpricedModels.length > 0
          ? { unpricedModels: ledger.unpricedModels }
          : {}),
        label: title !== undefined && title !== '' ? title : id.slice(-8),
        ...(title !== undefined && title !== '' ? { title } : {}),
        totalTokens,
        surfaceTokens: measurement?.surfaceTokens ?? 0,
        ...(rowUsage !== undefined ? { usage: rowUsage } : {}),
        ...(pressureTokens !== undefined ? { pressureTokens } : {}),
        ...(projectedTokens !== undefined ? { projectedTokens } : {}),
        ...(contextWindow !== undefined ? { contextWindow } : {}),
        systemTokens,
        toolsTokens,
        messageTokens,
        history: [...this.sample(id, totalTokens, rowUsage?.outputTokens ?? 0, now)],
      })
      // Remember every live session so restarts keep the row (historic
      // sessions have no live agent after a restart; the registry is the
      // only way the "show all" list survives).
      this.knownSessions.set(id, {
        label: title !== undefined && title !== '' ? title : id.slice(-8),
        ...(title !== undefined && title !== '' ? { title } : {}),
        totalTokens,
        lastSeen: now,
      })
    }

    // Append historic sessions (no live agent right now) from the registry.
    for (const [id, known] of this.knownSessions) {
      if (seen.has(id)) continue
      const ledger = this.ledgers.get(id)
      sessions.push({
        sessionId: id,
        live: false,
        label: known.label,
        ...(known.title !== undefined && known.title !== '' ? { title: known.title } : {}),
        ...(ledger !== undefined ? { cost: ledger.cost, modelUsage: ledger.modelUsage } : {}),
        ...(ledger === undefined && this.sessionCost.has(id.slice(-8)) ? { cost: this.sessionCost.get(id.slice(-8)) } : {}),
        ...(ledger !== undefined && ledger.unpricedModels.length > 0
          ? { unpricedModels: ledger.unpricedModels }
          : {}),
        ...(ledger !== undefined ? { usage: ledger.usageTotals } : {}),
        totalTokens: known.totalTokens,
        surfaceTokens: 0,
        systemTokens: 0,
        toolsTokens: 0,
        messageTokens: 0,
        history: [],
      })
    }
    this.saveKnownSessions()
    this.saveFrozenCosts()

    this.lastSampleAt = now

    // Aggregate TPS: total output tokens delta across sessions per second.
    let totalOutput = 0
    for (const session of sessions) totalOutput += session.usage?.outputTokens ?? 0
    let tps = 0
    if (this.lastTpsAt > 0 && now > this.lastTpsAt) {
      const delta = Math.max(0, totalOutput - this.lastTpsOutput)
      tps = delta / ((now - this.lastTpsAt) / 1000)
    }
    this.lastTpsOutput = totalOutput
    this.lastTpsAt = now

    // Hide sessions that never actually consumed anything (fresh empty
    // conversations created by clicking "New chat" show 0/≈0 and are noise).
    const meaningful = sessions.filter((session) =>
      session.totalTokens > 0 || session.surfaceTokens > 0)
    meaningful.sort((a, b) => b.totalTokens - a.totalTokens)
    const unpricedModels = [...new Set(meaningful.flatMap((session) => session.unpricedModels ?? []))].sort()
    return {
      generatedAt: now,
      sessions: meaningful,
      prices: this.resolvePrices(now),
      modelPrices: this.resolveModelPrices(now),
      ...(unpricedModels.length > 0 ? { unpricedModels } : {}),
      tps,
      budgetMonthly: this.config.budgetMonthly,
      hidden: this.config.hidden === true,
    }
  }

  /** Persist one browser-pasted image and return its absolute path plus a
   *  modlens vision description (when the skill is installed and readable).
   *  The client sends the image block for display plus the description as
   *  text — the deepseek adapter drops image blocks and the attachment gate
   *  rejects images for text-only models, so the text description is what the
   *  model actually receives. */
  async savePastedImage(req: IncomingMessage): Promise<{ path: string; description?: string }> {
    const bytes = await readBody(req)
    const dir = join(this.dataDir, 'pasted')
    mkdirSync(dir, { recursive: true })
    const file = join(dir, `${Date.now()}${extFromContentType(req.headers['content-type'])}`)
    writeFileSync(file, bytes)
    const description = await this.describeImage(file)
    return { path: file, ...(description === undefined ? {} : { description }) }
  }

  /** Run the modlens skill on a saved image; undefined when unavailable or failed. */
  private describeImage(path: string): Promise<string | undefined> {
    return new Promise((resolve) => {
      const script = join(homedir(), '.dsh', 'skills', 'modlens', 'scripts', 'run.ps1')
      if (!existsSync(script)) {
        this.logPaste(`describeImage: modlens script missing at ${script}`)
        resolve(undefined)
        return
      }
      execFile('powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-i', path],
        { timeout: 90_000, windowsHide: true, maxBuffer: 8 * 1024 * 1024 },
        (error, stdout) => {
          if (error !== null) {
            this.logPaste(`describeImage: execFile failed: ${String(error)}`)
            resolve(undefined)
            return
          }
          try {
            const text = stdout.toString()
            const start = text.indexOf('{')
            const end = text.lastIndexOf('}')
            if (start === -1 || end <= start) {
              this.logPaste('describeImage: no JSON in modlens output')
              resolve(undefined)
              return
            }
            const parsed = JSON.parse(text.slice(start, end + 1)) as {
              result?: { summary?: string; ocr?: { full_text?: string } }
            }
            const summary = parsed.result?.summary ?? ''
            const ocr = parsed.result?.ocr?.full_text ?? ''
            const description = ocr.length > 0 && ocr !== summary
              ? `${summary}\n\nOCR:\n${ocr}`
              : summary
            this.logPaste(`describeImage: ok (${description.length} chars)`)
            resolve(description.length > 0 ? description : undefined)
          } catch (parseError) {
            this.logPaste(`describeImage: parse failed: ${String(parseError)}`)
            resolve(undefined)
          }
        })
    })
  }

  /** Append one line to <dataDir>/image-paste.log for diagnostics. */
  private logPaste(message: string): void {
    try {
      appendFileSync(join(this.dataDir, 'image-paste.log'), `${new Date().toISOString()} ${message}\n`)
    } catch { /* ignore */ }
  }

  /** Price one usage delta at the rate in effect at its observation time.
   *  Legacy fallback for the durable log path (the event ledger is primary). */
  private deltaCost(delta: UsageDeltaLine): number {
    const model = typeof delta.m === 'string' && delta.m !== '' ? delta.m : 'unknown'
    // Legacy logs never recorded a provider (the old panel only tracked the
    // DeepSeek Harness provider); treat them as the official provider.
    const resolved = resolveTierAtForProvider(this.config, model, delta.t, 'deepseek-official')
    return resolved === undefined ? 0 : tierCost(resolved.tier, delta.i, delta.cr, delta.cw, delta.o)
  }

  /**
   * Aggregate day/month statistics.
   *
   * Primary source: the event ledger (per-request timestamps, routed model,
   * official historical price schedule). Legacy usage-*.jsonl deltas are only
   * the fallback when no session ledger could be read. The old log path is
   * also priced correctly at each delta's timestamp.
   */
  collectStats(): TokenStats {
    interface MutableDay {
      date: string
      input: number
      output: number
      cacheRead: number
      cacheWrite: number
      cost: number
      unpriced: Set<string>
      models: Map<string, { i: number; o: number; cr: number; cw: number }>
    }
    interface MutableMonth {
      month: string
      input: number
      output: number
      cacheRead: number
      cacheWrite: number
      cost: number
      unpriced: Set<string>
      models: Map<string, { i: number; o: number; cr: number; cw: number }>
    }
    const days = new Map<string, MutableDay>()
    /** Add one usage bucket to a day (shared by ledger and log paths). */
    const addUsage = (day: MutableDay, model: string, provider: string, t: number, usage: { i: number; o: number; cr: number; cw: number }): void => {
      day.input += usage.i
      day.output += usage.o
      day.cacheRead += usage.cr
      day.cacheWrite += usage.cw
      const resolved = resolveTierAtForProvider(this.config, model, t, provider)
      if (resolved === undefined) day.unpriced.add(model)
      else day.cost += tierCost(resolved.tier, usage.i, usage.cr, usage.cw, usage.o)
      let bucket = day.models.get(model)
      if (bucket === undefined) {
        bucket = { i: 0, o: 0, cr: 0, cw: 0 }
        day.models.set(model, bucket)
      }
      bucket.i += usage.i
      bucket.o += usage.o
      bucket.cr += usage.cr
      bucket.cw += usage.cw
    }
    const ensureDay = (date: string): MutableDay => {
      let day = days.get(date)
      if (day === undefined) {
        day = { date, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0, unpriced: new Set(), models: new Map() }
        days.set(date, day)
      }
      return day
    }

    // Use the event ledger only when it covers every known session that has
    // usage; otherwise fall back to the legacy logs rather than silently
    // dropping a session. A blank just-created session (totalTokens 0, added
    // by the host UI's "new conversation" stub) has no ledger yet and must not
    // poison the whole stats view into the old usage-*.jsonl fallback.
    const useEventLedger = this.ledgers.size > 0
      && [...this.knownSessions].every(([id, known]) => this.ledgers.has(id) || known.totalTokens === 0)
    if (useEventLedger) {
      for (const ledger of this.ledgers.values()) {
        for (const entry of ledger.entries) {
          addUsage(ensureDay(dayKey(entry.t)), entry.model, entry.provider, entry.t, entry)
        }
      }
    } else if (existsSync(this.dataDir)) {
      // Fallback: legacy per-day delta logs (older profiles / no sessionQuery).
      for (const fileName of readdirSync(this.dataDir)) {
        const match = /^usage-(\d{4}-\d{2}-\d{2})\.jsonl$/.exec(fileName)
        if (match === null) continue
        const date = match[1] ?? ''
        const day = ensureDay(date)
        for (const line of readFileSync(join(this.dataDir, fileName), 'utf8').split('\n')) {
          if (line === '') continue
          try {
            const delta = JSON.parse(line) as UsageDeltaLine
            if (typeof delta.i !== 'number' || typeof delta.o !== 'number') continue
            const model = typeof delta.m === 'string' && delta.m !== '' ? delta.m : 'unknown'
            addUsage(day, model, 'deepseek-official', delta.t, { i: delta.i, o: delta.o, cr: delta.cr, cw: delta.cw })
          } catch {
            // Torn or foreign line: skip.
          }
        }
      }
    }

    // Native-search fallback estimate: only for calls whose exact usage was
    // not observed. Adds to day/month cost so the overall total reflects it,
    // while the `search` breakdown keeps it visibly separate from exact cost.
    const estimateCny = this.config.searchEstimateCny ?? 0
    let searchGapCalls = 0
    for (const count of Object.values(this.searchGaps)) searchGapCalls += count
    const estimatedCalls = estimateCny > 0 ? searchGapCalls : 0
    const estimatedCost = estimatedCalls * estimateCny
    if (estimateCny > 0) {
      for (const [date, count] of Object.entries(this.searchGaps)) {
        if (count > 0) ensureDay(date).cost += count * estimateCny
      }
    }
    let exactSearchCalls = 0
    let exactSearchCost = 0
    if (useEventLedger) {
      for (const ledger of this.ledgers.values()) {
        exactSearchCalls += ledger.searchCalls
        exactSearchCost += ledger.searchCost
      }
    }

    // Recompute totals and sort newest first.
    const dayList: DayStat[] = [...days.values()].map((day) => ({
      date: day.date,
      input: day.input,
      output: day.output,
      cacheRead: day.cacheRead,
      cacheWrite: day.cacheWrite,
      total: day.input + day.output + day.cacheRead + day.cacheWrite,
      cost: day.cost,
      ...(day.unpriced.size > 0 ? { unpricedModels: [...day.unpriced].sort() } : {}),
      models: Object.fromEntries([...day.models.entries()].map(([model, bucket]) =>
        [model, { i: bucket.i, o: bucket.o, cr: bucket.cr, cw: bucket.cw }])),
    })).sort((a, b) => b.date.localeCompare(a.date))

    const months = new Map<string, MutableMonth>()
    for (const day of dayList) {
      const month = monthKey(day.date)
      let entry = months.get(month)
      if (entry === undefined) {
        entry = { month, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0, unpriced: new Set(), models: new Map() }
        months.set(month, entry)
      }
      entry.input += day.input
      entry.output += day.output
      entry.cacheRead += day.cacheRead
      entry.cacheWrite += day.cacheWrite
      entry.cost += day.cost
      for (const model of day.unpricedModels ?? []) entry.unpriced.add(model)
      for (const [model, bucket] of Object.entries(day.models)) {
        let mb = entry.models.get(model)
        if (mb === undefined) {
          mb = { i: 0, o: 0, cr: 0, cw: 0 }
          entry.models.set(model, mb)
        }
        mb.i += bucket.i
        mb.o += bucket.o
        mb.cr += bucket.cr
        mb.cw += bucket.cw
      }
    }
    const monthList: MonthStat[] = [...months.values()].map((entry) => ({
      month: entry.month,
      input: entry.input,
      output: entry.output,
      cacheRead: entry.cacheRead,
      cacheWrite: entry.cacheWrite,
      total: entry.input + entry.output + entry.cacheRead + entry.cacheWrite,
      cost: entry.cost,
      ...(entry.unpriced.size > 0 ? { unpricedModels: [...entry.unpriced].sort() } : {}),
      models: Object.fromEntries([...entry.models.entries()].map(([model, bucket]) =>
        [model, { i: bucket.i, o: bucket.o, cr: bucket.cr, cw: bucket.cw }])),
    })).sort((a, b) => b.month.localeCompare(a.month))

    const now = Date.now()
    return {
      generatedAt: now,
      days: dayList,
      months: monthList,
      prices: this.resolvePrices(now),
      modelPrices: this.resolveModelPrices(now),
      ...(dayList.some((day) => day.unpricedModels !== undefined)
        ? { unpricedModels: [...new Set(dayList.flatMap((day) => day.unpricedModels ?? []))].sort() }
        : {}),
      search: {
        exactCalls: exactSearchCalls,
        exactCost: exactSearchCost,
        estimatedCalls,
        estimatedCost,
        uncoveredCalls: searchGapCalls - estimatedCalls,
        estimateCny,
      },
    }
  }

  /** Fetch the DeepSeek account balance (cached 5 min, single-flight). */
  async fetchBalance(force = false): Promise<{ value: number; currency: string; at: number } | null> {
    if (!force && this.cachedBalance !== null && Date.now() - this.cachedBalance.at < 5 * 60_000) {
      return this.cachedBalance
    }
    if (this.balanceInFlight) return this.cachedBalance
    this.balanceInFlight = true
    try {
      const ctx = this.ctx as Context & {
        credentials: {
          resolve(ref: string): Promise<{ value?: string; secret?: string } | undefined> | { value?: string; secret?: string } | undefined
        }
      }
      // DSH 0.3 resolves credentials asynchronously and returns `{ value }`;
      // earlier builds returned `{ secret }` synchronously. Accept both.
      const credential = await ctx.credentials.resolve('DEEPSEEK_API_KEY')
      const key = credential?.value ?? credential?.secret
      if (key === undefined || key === '') return null
      const response = await fetch('https://api.deepseek.com/user/balance', {
        headers: { Authorization: `Bearer ${key}` },
      })
      if (!response.ok) {
        this.ctx.logger.warn(`token-panel: balance fetch HTTP ${response.status}`)
        return this.cachedBalance
      }
      const body = (await response.json()) as {
        balance_infos?: Array<{ currency?: string; total_balance?: string }>
      }
      const info = body.balance_infos?.[0]
      const value = Number(info?.total_balance ?? NaN)
      if (!Number.isFinite(value)) return this.cachedBalance
      this.cachedBalance = { value, currency: info?.currency ?? 'CNY', at: Date.now() }
      return this.cachedBalance
    } catch (error: unknown) {
      this.ctx.logger.warn(`token-panel: balance fetch failed: ${String(error)}`)
      return this.cachedBalance
    } finally {
      this.balanceInFlight = false
    }
  }

  /** Check GitHub Releases (with package.json fallback); cached for ten minutes. */
  async checkForUpdate(force = false): Promise<UpdateCheckResult> {
    if (!force && this.updateCheckCache !== null && Date.now() - this.updateCheckCache.at < 10 * 60_000) {
      return this.updateCheckCache.result
    }
    const result = await checkPluginUpdate(currentPluginVersion())
    this.updateCheckCache = { at: Date.now(), result }
    return result
  }
}

/** Collect a raw request body into one Buffer. */
async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

const IMAGE_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/bmp': '.bmp',
}

/** Map an image content-type to a file extension (defaults to .png). */
function extFromContentType(contentType: string | undefined): string {
  const base = (contentType ?? '').split(';')[0]?.trim().toLowerCase() ?? ''
  return IMAGE_EXT[base] ?? '.png'
}
