import z from '@deepseek-ai/schemastery'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { TokenUsageProjection } from '@deepseek-ai/dsh-token-meter'
import type { BillingEntry, BillingFoldState } from './billing.ts'
import type { ModelPriceTable, PriceEstimate, PriceTier } from './pricing.ts'

export type { ModelPriceTable, PriceEstimate, PriceTier } from './pricing.ts'

export interface Config {
  /** Browser panel poll cadence in milliseconds. */
  pollInterval: number
  /** @deprecated No fallback pricing: unknown models are unpriced (never billed
   *  as Flash). Kept only so existing configs still validate. */
  pricePerMInput: number
  /** @deprecated Ignored; see pricePerMInput. */
  pricePerMCacheRead: number
  /** @deprecated Ignored; see pricePerMInput. */
  pricePerMOutput: number
  /** 'auto' (default) follows the official DeepSeek schedule: flat before
   *  2026-08-17, then weekday peak / off-peak with the 2026-09-10 Flash price
   *  cut, and prices every usage settlement at its own timestamp.
   *  'flat' / 'peak-offpeak' pin custom modelPrices entries to one tier
   *  (there is no global price fallback in any mode). */
  priceMode: 'flat' | 'peak-offpeak' | 'auto'
  /** @deprecated Ignored legacy fallback field. */
  pricePeakInput: number
  /** @deprecated Ignored legacy fallback field. */
  pricePeakCacheRead: number
  /** @deprecated Ignored legacy fallback field. */
  pricePeakOutput: number
  /** @deprecated Ignored legacy fallback field. */
  priceOffpeakInput: number
  /** @deprecated Ignored legacy fallback field. */
  priceOffpeakCacheRead: number
  /** @deprecated Ignored legacy fallback field. */
  priceOffpeakOutput: number
  /** OPTIONAL custom per-model override tables (CNY / 1M tokens):
   *  model id → {flat, peak, offpeak}. Explicit entries win over the built-in
   *  official schedule. Models with neither a built-in nor a custom rate are
   *  UNPRICED (tokens still counted, never silently priced as Flash).
   *  Default: {} — the official DeepSeek schedule is compiled in. */
  modelPrices: Record<string, ModelPriceTable>
  /** Monthly budget in CNY for the budget meter; 0 disables the meter. */
  budgetMonthly: number
  /** Optional CNY per-call estimate for native DeepSeek searches whose real
   *  usage could not be observed. 0 (default) leaves them as coverage gaps. */
  searchEstimateCny: number
  /** Directory for durable per-day usage logs (default ~/.dsh/cache/dsh-token-panel). */
  dataDir?: string
  /** Hide the entire HUD (pill + panel). Set from DSH settings to silence
   *  the panel while keeping the plugin installed; flip back to restore. */
  hidden?: boolean
}

const priceTierSchema = z.object({
  hit: z.number().min(0),
  miss: z.number().min(0),
  output: z.number().min(0),
})

const modelPriceSchema = z.object({
  flat: priceTierSchema,
  peak: priceTierSchema,
  offpeak: priceTierSchema,
})

export const Config: z<Config> = z.object({
  pollInterval: z.number().default(1500),
  // Deprecated fallback fields: accepted for config compatibility but ignored.
  // Unknown models are unpriced (community convention, never silently Flash).
  pricePerMInput: z.number().default(1),
  pricePerMCacheRead: z.number().default(0.02),
  pricePerMOutput: z.number().default(2),
  priceMode: z.union([z.const('flat'), z.const('peak-offpeak'), z.const('auto')]).default('auto'),
  // Deprecated fallback fields: accepted for config compatibility but ignored.
  pricePeakInput: z.number().default(3),
  pricePeakCacheRead: z.number().default(0.1),
  pricePeakOutput: z.number().default(9),
  priceOffpeakInput: z.number().default(1.5),
  priceOffpeakCacheRead: z.number().default(0.05),
  priceOffpeakOutput: z.number().default(4.5),
  modelPrices: z.dict(modelPriceSchema).default({}),
  budgetMonthly: z.number().default(0),
  searchEstimateCny: z.number().min(0).default(0),
  dataDir: z.string(),
})


/** One session's aggregated token snapshot served to the browser. */
export interface SessionTokenSnapshot {
  readonly sessionId: string
  /** True when the session has a live agent (otherwise archival/historic). */
  readonly live: boolean
  /** Model id this session's requests use (drives per-model pricing). */
  readonly model?: string
  /** Per-model token buckets accumulated across the durable logs. */
  readonly modelUsage?: Record<string, UsageBucket>
  /** Historical-rate cost in ¥ (only priced usage; see unpricedModels). */
  readonly cost?: number
  /** Models with usage but no official/custom price. Their tokens are counted
   *  but never silently priced; the cost above excludes them. */
  readonly unpricedModels?: readonly string[]
  /** Title hint: the session title when available, else the id tail. */
  readonly label: string
  /** Session title text when the title service has one. */
  readonly title?: string
  /** Total request-and-response pressure (provider or heuristic anchor). */
  readonly totalTokens: number
  /** Heuristic total across the current model-visible surface. */
  readonly surfaceTokens: number
  /** Durable provider usage buckets (absent until the first provider report). */
  readonly usage?: TokenUsageProjection
  /** Newest request pressure and route capacity (absent until usage lands). */
  readonly pressureTokens?: number
  readonly projectedTokens?: number
  readonly contextWindow?: number
  /** Heuristic context composition (system/tools/messages). */
  readonly systemTokens: number
  readonly toolsTokens: number
  readonly messageTokens: number
  /** Rolling history of total pressure per poll tick (oldest first). */
  readonly history: readonly HistoryPoint[]
}

/** One timestamped history sample. */
export interface HistoryPoint {
  /** Sample timestamp in epoch milliseconds. */
  readonly t: number
  /** Total request-and-response pressure at that sample. */
  readonly total: number
  /** Cumulative output tokens at that sample (for the consumption curve). */
  readonly output: number
}

/** Aggregate snapshot for every live agent session. */
export interface TokenPanelSnapshot {
  readonly generatedAt: number
  readonly sessions: readonly SessionTokenSnapshot[]
  /** Display-only price estimates (CNY per 1M tokens). */
  readonly prices: PriceEstimate
  /** Per-model price tiers in effect right now (flat/peak/offpeak). */
  readonly modelPrices: Record<string, PriceTier>
  /** Models across the snapshot that have no price (never priced as Flash). */
  readonly unpricedModels?: readonly string[]
  /** Aggregate generation speed (output tokens / second across sessions). */
  readonly tps: number
  /** Monthly budget in CNY (0 = meter disabled). */
  readonly budgetMonthly: number
  /** True when the host config hides the whole HUD. */
  readonly hidden: boolean
}

/** One day's usage aggregate. */
export interface DayStat {
  readonly date: string
  readonly input: number
  readonly output: number
  readonly cacheRead: number
  readonly cacheWrite: number
  readonly total: number
  /** Estimated cost priced at the rates in effect that day (CNY). */
  readonly cost: number
  /** Per-model token buckets so costs price each model separately. */
  readonly models: Record<string, UsageBucket>
  /** Models in this day with unpriced usage (excluded from `cost`). */
  readonly unpricedModels?: readonly string[]
}

/** One month's usage aggregate. */
export interface MonthStat {
  readonly month: string
  readonly input: number
  readonly output: number
  readonly cacheRead: number
  readonly cacheWrite: number
  readonly total: number
  /** Estimated cost priced at the rates in effect that month (CNY). */
  readonly cost: number
  /** Per-model token buckets so costs price each model separately. */
  readonly models: Record<string, UsageBucket>
  /** Models in this month with unpriced usage (excluded from `cost`). */
  readonly unpricedModels?: readonly string[]
}

/** Four-bucket token counts for one model. */
export interface UsageBucket {
  readonly i: number
  readonly o: number
  readonly cr: number
  readonly cw: number
}

/** Durable statistics payload. */
export interface TokenStats {
  readonly generatedAt: number
  readonly days: readonly DayStat[]
  readonly months: readonly MonthStat[]
  /** Display-only price estimates (CNY per 1M tokens). */
  readonly prices: PriceEstimate
  /** Per-model price tiers in effect right now (flat/peak/offpeak). */
  readonly modelPrices: Record<string, PriceTier>
  /** Models with no official/custom price; their usage is not costed. */
  readonly unpricedModels?: readonly string[]
  /** Native DeepSeek search billing: exact vs optional estimate vs gaps. */
  readonly search?: SearchBillingSummary
}

/** Search calls split by evidence quality; never mixed into one hidden number. */
export interface SearchBillingSummary {
  /** Calls whose official response usage was observed and included in cost. */
  readonly exactCalls: number
  /** Exact search cost included in the ledger total (CNY). */
  readonly exactCost: number
  /** Gaps covered by the configured per-call estimate (when estimateCny > 0). */
  readonly estimatedCalls: number
  /** `estimatedCalls × estimateCny` added to day/month costs (CNY). */
  readonly estimatedCost: number
  /** Gaps left uncounted because the estimate is disabled. */
  readonly uncoveredCalls: number
  /** Configured per-call estimate in CNY; 0 means estimates are off. */
  readonly estimateCny: number
}

/** Rolling per-session history buffer (600 points ≈ 15 min at 1.5s polling). */
export const HISTORY_CAP = 600

/** One appended usage-delta line (short keys to keep logs compact). */
export interface UsageDeltaLine {
  /** Epoch ms of the observation. */
  readonly t: number
  /** Session id tail (stable identifier for display). */
  readonly s: string
  /** Model id this delta was billed against. */
  readonly m: string
  /** Delta of uncached input tokens since the last observation. */
  readonly i: number
  /** Delta of output tokens since the last observation. */
  readonly o: number
  /** Delta of cache-read tokens since the last observation. */
  readonly cr: number
  /** Delta of cache-write tokens since the last observation. */
  readonly cw: number
}

/** Last observed cumulative usage per session, for delta computation. */
export interface LastUsage {
  readonly input: number
  readonly output: number
  readonly cacheRead: number
  readonly cacheWrite: number
}

/** A previously-seen session snapshot, persisted for restart survival. */
export interface KnownSession {
  readonly label: string
  readonly title?: string
  readonly totalTokens: number
  readonly lastSeen: number
}

/** Per-session billing view rebuilt from the durable Session event log. */
export interface SessionLedger {
  /** Number of session events the ledger was built from (cache key). */
  readonly eventCount: number
  readonly entries: readonly BillingEntry[]
  readonly cost: number
  readonly modelUsage: Record<string, UsageBucket>
  /** Models with usage in this session but no official/custom rate. */
  readonly unpricedModels: readonly string[]
  /** All token usage in the ledger, including compaction + auxiliary calls. */
  readonly usageTotals: TokenUsageProjection
  /** Incremental fold cursor for the session's raw event log. */
  readonly fold: BillingFoldState
  /** How many auxiliary usage entries have been appended to `fold.entries`. */
  readonly auxApplied: number
  /** Exact native-search calls captured from the official response. */
  readonly searchCalls: number
  /** Exact native-search cost included in `cost` (CNY). */
  readonly searchCost: number
}

/** Minimal shape of the optional `sessionQuery` service used for cold sessions. */
export interface SessionQueryLike {
  readSession(id: string): Promise<{ readonly events?: readonly unknown[] } | undefined>
}

export function defaultDataDir(): string {
  return join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'cache', 'dsh-token-panel')
}

export function dayKey(t: number): string {
  const d = new Date(t)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function monthKey(day: string): string {
  return day.slice(0, 7)
}
