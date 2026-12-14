/**
 * Cost math and formatting shared by every HUD view.
 *
 * Host-computed `cost`/`unpricedModels` values are authoritative. The
 * fallbacks here only exist for an older host and never invent a Flash price
 * for a model without an explicit current tier.
 */
/** One pricing tier: cache hit / miss / output (CNY per 1M tokens). */
export interface PriceTier {
    readonly hit: number;
    readonly miss: number;
    readonly output: number;
}
/** Four-bucket token counts for one model. */
export interface PriceUsageBucket {
    readonly i: number;
    readonly o: number;
    readonly cr: number;
    readonly cw: number;
}
/** Display-only price estimate for the footer badge. */
export interface PriceEstimate {
    readonly input: number;
    readonly cacheRead: number;
    readonly output: number;
    readonly mode?: 'flat' | 'peak' | 'offpeak';
}
export interface CostRow {
    readonly cost?: number;
    readonly unpricedModels?: readonly string[];
    readonly modelUsage?: Record<string, PriceUsageBucket>;
    readonly usage?: {
        readonly uncachedInputTokens: number;
        readonly outputTokens: number;
        readonly cacheReadTokens: number;
        readonly cacheWriteTokens: number;
    };
    readonly model?: string;
}
export interface CostStat {
    readonly input: number;
    readonly output: number;
    readonly cacheRead: number;
    readonly cacheWrite: number;
    readonly cost?: number;
    readonly models?: Record<string, PriceUsageBucket>;
}
/** The subset of locale keys these helpers need. */
export type CostTranslator = (key: 'costTiny' | 'unpriced' | 'unpricedHint' | 'costTitle') => string;
/** Replace {name} placeholders in a localized template. */
export declare function fill(template: string, values: Readonly<Record<string, string | number>>): string;
/** Estimate cost from usage buckets against one per-model tier. */
export declare function estimateTierCost(input: number, cacheRead: number, cacheWrite: number, output: number, tier: PriceTier): number;
/** Session cost: host-computed historical cost wins. When an old host did not
 *  send `cost`, price only models that have an explicit current tier. Models
 *  without one stay unpriced (never billed as Flash). */
export declare function estimateRowCost(row: CostRow, _prices: PriceEstimate, modelPrices?: Record<string, PriceTier>): number;
/** Aggregate cost of one day/month stat, pricing each model bucket separately. */
export declare function estimateStatCost(stat: CostStat, _prices: PriceEstimate, modelPrices?: Record<string, PriceTier>): number;
/** Format a CNY cost for display. Sub-cent amounts show trimmed ¥ decimals
 *  (e.g. ¥0.001); ¥1+ keeps cent precision with thousands separators. */
export declare function formatCost(cost: number, t: CostTranslator): string;
/** Community pricing convention: an unpriced model is not "free". Show the
 *  unpriced state when nothing could be priced, and `+` for a partial total. */
export declare function formatCostWithUnpriced(cost: number, unpriced: readonly string[] | undefined, t: CostTranslator): string;
export declare function unpricedHint(unpriced: readonly string[], t: CostTranslator): string;
