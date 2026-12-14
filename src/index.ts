/**
 * dsh-token-panel host plugin entrypoint.
 *
 * The implementation is split into:
 * - `types.ts`   — Config schema + wire/statistics types
 * - `service.ts` — TokenPanelService (event-sourced ledger, pricing, balance)
 * - `http.ts`    — HTTP routes + apply(ctx, config)
 * - `pricing.ts` / `billing.ts` / `auxiliary-usage.ts` — shared billing core
 *
 * @module dsh-token-panel
 */

export const name = 'dsh-token-panel'
export const inject = ['tokenMeter', 'sessionProjections', 'sessionTitle', 'agents', 'credentials', 'sessionQuery', 'sessionPersistence', 'web']

export { apply } from './http.ts'
export { TokenPanelService } from './service.ts'
export { Config } from './types.ts'
export type { DayStat, HistoryPoint, MonthStat, SessionTokenSnapshot, TokenPanelSnapshot, TokenStats, UsageBucket } from './types.ts'
export type { ModelPriceTable, PriceEstimate, PriceTier } from './pricing.ts'
