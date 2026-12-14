/**
 * Event-sourced usage ledger.
 *
 * DSH session logs store the provider-reported TokenUsage on every settled
 * assistant step together with its exact timestamp and the routed model
 * (`assistant/message` → message.source.model), plus the separate
 * `compaction/summary` model calls and their usage. Pricing from those events
 * avoids the two big errors of poll-based deltas:
 *
 * - usage is attributed to the model that actually served the request
 *   (a session can switch models mid-way, and a poll delta may span a switch);
 * - usage is priced at the instant it happened (polling can lag across a
 *   price change, and a first-observation baseline used to lump old usage
 *   into the current minute).
 *
 * The fold mirrors the durable `tokenUsage` projection: repeated samples for
 * the same turn/step replace the previous one, an `llm/retry-started` event
 * closes the slot so the next attempt is added on top. It additionally:
 *
 * - excludes usage inherited through a Session fork (`seedLength` /
 *   `session/end-seed { inherited: true }`), matching the community billing
 *   plugins: the parent session already accounts for it;
 * - prices a step at its `step/start` time (the request-start billing anchor
 *   used by dsh-cost-meter), falling back to the settlement time for old logs;
 * - includes `compaction/summary` usage, which is a real billed model call but
 *   is NOT part of the `tokenUsage` projection.
 */

/** One billable usage settlement. */
export interface BillingEntry {
  /** `assistant/message` / `assistant/attempt` seq that produced the sample. */
  readonly seq: number
  /** Billed request time (epoch ms): step/start when recorded, else settlement. */
  readonly t: number
  /** Routed model id from message.source.model (header fallback for attempts). */
  readonly model: string
  /** Routed provider id (message.source.provider; header fallback). Official
   *  DeepSeek pricing only applies to deepseek-official / deepseek-account. */
  readonly provider: string
  /** Uncached input tokens. */
  readonly i: number
  /** Output tokens (reasoning tokens are included by the provider's output count). */
  readonly o: number
  /** Cache-read (cache hit) input tokens. */
  readonly cr: number
  /** Cache-write tokens. */
  readonly cw: number
}

interface UsageLike {
  readonly inputTokens?: unknown
  readonly outputTokens?: unknown
  readonly cacheReadTokens?: unknown
  readonly cacheWriteTokens?: unknown
}

interface EventLike {
  readonly type?: unknown
  readonly seq?: unknown
  readonly time?: unknown
  readonly seedLength?: unknown
  readonly isSeeded?: unknown
  readonly data?: {
    readonly turn?: unknown
    readonly step?: unknown
    readonly usage?: UsageLike
    readonly provider?: unknown
    readonly model?: unknown
    readonly t?: unknown
    readonly chunk?: { readonly type?: unknown; readonly usage?: UsageLike }
    readonly message?: {
      readonly source?: { readonly kind?: unknown; readonly provider?: unknown; readonly model?: unknown }
    }
    readonly stream?: readonly unknown[]
    readonly header?: { readonly config?: { readonly model?: unknown } }
  }
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0
}

/** Read the last raw `usage` stream chunk, like the tokenUsage projection does. */
function lastStreamUsage(stream: readonly unknown[] | undefined): UsageLike | undefined {
  if (!Array.isArray(stream)) return undefined
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const record = stream[index] as
      | { readonly type?: unknown; readonly chunk?: { readonly type?: unknown; readonly usage?: UsageLike } }
      | null
      | undefined
    if (record?.type === 'chunk' && record.chunk?.type === 'usage') return record.chunk.usage
  }
  return undefined
}

function usageOf(event: EventLike): UsageLike | undefined {
  const data = event.data
  if (data === undefined) return undefined
  if (event.type === 'assistant/chunk' && data.chunk?.type === 'usage') return data.chunk.usage
  if (event.type === 'assistant/message' && data.usage !== undefined) return data.usage
  if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return undefined
  return lastStreamUsage(data.stream)
}

function sameBuckets(left: { i: number; o: number; cr: number; cw: number }, right: { i: number; o: number; cr: number; cw: number }): boolean {
  return left.i === right.i && left.o === right.o && left.cr === right.cr && left.cw === right.cw
}

/** First seq of the current (non-inherited) part of a session log. */
function inheritedBoundaryOf(events: readonly unknown[]): number | null {
  let header: EventLike | undefined
  let inheritedMarker: number | null = null
  for (const raw of events) {
    if (raw === null || typeof raw !== 'object') continue
    const event = raw as EventLike
    if (event.type === 'session') header = event
    if (event.type === 'session/end-seed' && typeof event.seq === 'number'
      && (event.data as { inherited?: unknown } | undefined)?.inherited === true) {
      inheritedMarker = event.seq
    }
  }
  if (header !== undefined) {
    if (typeof header.seedLength === 'number' && Number.isSafeInteger(header.seedLength) && header.seedLength >= 0) return header.seedLength
    if (header.isSeeded === false) return 0
  }
  return inheritedMarker
}

function modelOf(event: EventLike, headerModel: string | undefined): string {
  const sourceModel = event.data?.message?.source?.model
  if (typeof sourceModel === 'string' && sourceModel !== '') return sourceModel
  const dataModel = event.data?.model
  if (typeof dataModel === 'string' && dataModel !== '') return dataModel
  return headerModel !== undefined && headerModel !== '' ? headerModel : 'unknown'
}

function providerOf(event: EventLike, headerProvider: string | undefined): string {
  const sourceProvider = event.data?.message?.source?.provider
  if (typeof sourceProvider === 'string' && sourceProvider !== '') return sourceProvider
  const dataProvider = event.data?.provider
  if (typeof dataProvider === 'string' && dataProvider !== '') return dataProvider
  return headerProvider !== undefined && headerProvider !== '' ? headerProvider : 'unknown'
}

/** Incremental fold state for one session's ever-growing event log. */
export interface BillingFoldState {
  entries: BillingEntry[]
  last: {
    turn: number
    step: number
    i: number
    o: number
    cr: number
    cw: number
    index: number
  } | null
  headerModel: string | undefined
  headerProvider: string | undefined
  stepStarts: Map<string, number>
  inheritedBoundary: number | null
  /** Number of events already folded; the next advance starts here. */
  processed: number
}

/** JSON-safe shape of a fold state for the on-disk cold-session cache. */
export interface SerializedBillingFold {
  readonly entries: readonly BillingEntry[]
  readonly last: BillingFoldState['last']
  readonly headerModel: string | null
  readonly headerProvider: string | null
  readonly stepStarts: readonly (readonly [string, number])[]
  readonly inheritedBoundary: number | null
  readonly processed: number
}

export function serializeBillingFold(state: BillingFoldState): SerializedBillingFold {
  return {
    entries: state.entries,
    last: state.last,
    headerModel: state.headerModel ?? null,
    headerProvider: state.headerProvider ?? null,
    stepStarts: [...state.stepStarts],
    inheritedBoundary: state.inheritedBoundary,
    processed: state.processed,
  }
}

/** Rehydrate a cached fold; returns undefined for corrupt/old cache records. */
export function deserializeBillingFold(value: unknown): BillingFoldState | undefined {
  if (value === null || typeof value !== 'object') return undefined
  const raw = value as Record<string, unknown>
  if (!Array.isArray(raw.entries) || typeof raw.processed !== 'number' || !Number.isFinite(raw.processed)) return undefined
  const entries: BillingEntry[] = []
  for (const item of raw.entries) {
    if (item === null || typeof item !== 'object') return undefined
    const entry = item as Record<string, unknown>
    if (typeof entry.seq !== 'number' || typeof entry.t !== 'number' || typeof entry.model !== 'string'
      || typeof entry.i !== 'number' || typeof entry.o !== 'number' || typeof entry.cr !== 'number' || typeof entry.cw !== 'number') {
      return undefined
    }
    entries.push({
      seq: entry.seq,
      t: entry.t,
      model: entry.model,
      provider: typeof entry.provider === 'string' ? entry.provider : 'unknown',
      i: entry.i,
      o: entry.o,
      cr: entry.cr,
      cw: entry.cw,
    })
  }
  const stepStarts = new Map<string, number>()
  if (Array.isArray(raw.stepStarts)) {
    for (const pair of raw.stepStarts) {
      if (Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'number') stepStarts.set(pair[0], pair[1])
    }
  }
  let last: BillingFoldState['last'] = null
  if (raw.last !== null && raw.last !== undefined && typeof raw.last === 'object') {
    const value = raw.last as Record<string, unknown>
    if (typeof value.turn === 'number' && typeof value.step === 'number' && typeof value.i === 'number'
      && typeof value.o === 'number' && typeof value.cr === 'number' && typeof value.cw === 'number'
      && typeof value.index === 'number' && value.index >= 0 && value.index < entries.length) {
      last = { turn: value.turn, step: value.step, i: value.i, o: value.o, cr: value.cr, cw: value.cw, index: value.index }
    }
  }
  return {
    entries,
    last,
    headerModel: typeof raw.headerModel === 'string' ? raw.headerModel : undefined,
    headerProvider: typeof raw.headerProvider === 'string' ? raw.headerProvider : undefined,
    stepStarts,
    inheritedBoundary: typeof raw.inheritedBoundary === 'number' ? raw.inheritedBoundary : null,
    processed: raw.processed,
  }
}

/** Start a fold for a session (computes the fork seed boundary once). */
export function createBillingFoldState(events: readonly unknown[]): BillingFoldState {
  return {
    entries: [],
    last: null,
    headerModel: undefined,
    headerProvider: undefined,
    stepStarts: new Map(),
    inheritedBoundary: inheritedBoundaryOf(events),
    processed: 0,
  }
}

/**
 * Fold newly appended events into a session's existing state. Only the
 * suffix from `from` (default `state.processed`) is scanned, so a streaming
 * session costs O(new events) per poll instead of O(whole log).
 */
export function advanceBillingFold(state: BillingFoldState, events: readonly unknown[], from: number = state.processed): void {
  let last = state.last
  let headerModel = state.headerModel
  let headerProvider = state.headerProvider
  const stepStarts = state.stepStarts
  const inheritedBoundary = state.inheritedBoundary
  const entries = state.entries
  const start = Number.isInteger(from) && from >= 0 ? from : 0

  for (let eventIndex = start; eventIndex < events.length; eventIndex += 1) {
    const raw = events[eventIndex]
    if (raw === null || typeof raw !== 'object') continue
    const event = raw as EventLike
    const data = event.data
    if (event.type === 'request/header') {
      const model = data?.header?.config?.model
      if (typeof model === 'string' && model !== '') headerModel = model
      const provider = (data?.header?.config as { readonly provider?: unknown } | undefined)?.provider
      if (typeof provider === 'string' && provider !== '') headerProvider = provider
      continue
    }
    if (event.type === 'llm/retry-started') {
      if (last !== null && last.turn === data?.turn && last.step === data?.step) last = null
      continue
    }
    if (event.type === 'step/start') {
      const turn = data?.turn
      const step = data?.step
      const time = event.time
      if (typeof turn === 'number' && typeof step === 'number' && typeof time === 'number' && Number.isFinite(time) && time > 0) {
        stepStarts.set(`${turn}:${step}`, time)
      }
      continue
    }
    // Usage inherited from a fork ancestor is already counted by the parent
    // session. Still process its header/step state? No: own steps start after
    // the boundary and carry their own header; skip it entirely.
    if (inheritedBoundary !== null && typeof event.seq === 'number' && event.seq < inheritedBoundary) continue

    if (event.type === 'token-panel/aux-usage' && data?.usage !== undefined) {
      // Auxiliary llm/stream calls captured by this plugin (session-title,
      // auto-review, timeline-report, ...). Compaction is excluded at capture
      // time because compaction/summary already carries the same usage.
      const i = count(data.usage.inputTokens)
      const o = count(data.usage.outputTokens)
      const cr = count(data.usage.cacheReadTokens)
      const cw = count(data.usage.cacheWriteTokens)
      if (i + o + cr + cw > 0) {
        entries.push({
          seq: typeof event.seq === 'number' ? event.seq : entries.length,
          t: typeof data.t === 'number' && Number.isFinite(data.t) ? data.t : (typeof event.time === 'number' ? event.time : Date.now()),
          model: modelOf(event, headerModel),
          provider: providerOf(event, headerProvider),
          i, o, cr, cw,
        })
      }
      continue
    }

    if (event.type === 'compaction/summary' && data?.usage !== undefined) {
      // Compaction summary is a real billed model call, but it is log-only
      // (not a loop step and not part of the tokenUsage projection).
      const i = count(data.usage.inputTokens)
      const o = count(data.usage.outputTokens)
      const cr = count(data.usage.cacheReadTokens)
      const cw = count(data.usage.cacheWriteTokens)
      if (i + o + cr + cw > 0) {
        entries.push({
          seq: typeof event.seq === 'number' ? event.seq : entries.length,
          t: typeof event.time === 'number' && Number.isFinite(event.time) ? event.time : Date.now(),
          model: modelOf(event, headerModel),
          provider: providerOf(event, headerProvider),
          i, o, cr, cw,
        })
      }
      continue
    }
    // Legacy DSH logs (pre-v2 settlements) also stored provisional usage
    // chunks; the same per-step replace rule applies to them.
    if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt' && event.type !== 'assistant/chunk') continue

    const usage = usageOf(event)
    if (usage === undefined) continue
    const turn = typeof data?.turn === 'number' ? data.turn : -1
    const step = typeof data?.step === 'number' ? data.step : -1
    const i = count(usage.inputTokens)
    const o = count(usage.outputTokens)
    const cr = count(usage.cacheReadTokens)
    const cw = count(usage.cacheWriteTokens)
    const model = modelOf(event, headerModel)
    const provider = providerOf(event, headerProvider)
    const seq = typeof event.seq === 'number' ? event.seq : entries.length
    const settledAt = typeof event.time === 'number' && Number.isFinite(event.time) ? event.time : Date.now()
    const startedAt = stepStarts.get(`${typeof data?.turn === 'number' ? data.turn : -1}:${typeof data?.step === 'number' ? data.step : -1}`)
    const t = startedAt !== undefined && startedAt > 0 && startedAt <= settledAt ? startedAt : settledAt

    if (last !== null && last.turn === turn && last.step === step) {
      if (sameBuckets(last, { i, o, cr, cw })) continue
      // Same slot settled again: replace its contribution (do not add both).
      entries[last.index] = { seq, t, model, provider, i, o, cr, cw }
      last = { turn, step, i, o, cr, cw, index: last.index }
      continue
    }

    entries.push({ seq, t, model, provider, i, o, cr, cw })
    last = { turn, step, i, o, cr, cw, index: entries.length - 1 }
  }

  state.last = last
  state.headerModel = headerModel
  state.headerProvider = headerProvider
  state.processed = events.length
}

/**
 * Fold one full session event log into per-settlement billing entries.
 * @param events the session's ordered raw event log.
 */
export function billingEntriesFromEvents(events: readonly unknown[]): BillingEntry[] {
  const state = createBillingFoldState(events)
  advanceBillingFold(state, events, 0)
  return state.entries.filter((entry) => entry.i + entry.o + entry.cr + entry.cw > 0)
}
