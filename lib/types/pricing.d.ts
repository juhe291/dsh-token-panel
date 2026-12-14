/**
 * DeepSeek API pricing: official CNY rates per 1M tokens, including the
 * effective dates and the peak/off-peak calendar.
 *
 * Sources (checked 2026-12-14):
 * - https://api-docs.deepseek.com/zh-cn/quick_start/pricing/
 * - https://api-docs.deepseek.com/zh-cn/news/news260910/
 *
 * Cost estimates are display-only: the provider dashboard is authoritative.
 */
/** One pricing tier: cache hit / cache miss / output, CNY per 1M tokens. */
export interface PriceTier {
    readonly hit: number;
    readonly miss: number;
    readonly output: number;
}
/** One model's three pricing tiers (CNY per 1M tokens). */
export interface ModelPriceTable {
    readonly flat: PriceTier;
    readonly peak: PriceTier;
    readonly offpeak: PriceTier;
}
export type PricePeriod = 'flat' | 'peak' | 'offpeak';
export type PriceMode = 'flat' | 'peak-offpeak' | 'auto';
/** Display-only price estimate (CNY per 1M tokens). */
export interface PriceEstimate {
    readonly input: number;
    readonly cacheRead: number;
    readonly output: number;
    /** Pricing mode in effect: flat, peak or off-peak. */
    readonly mode: PricePeriod;
}
/** Config fields that take part in pricing. */
export interface PricingSettings {
    readonly priceMode: PriceMode;
    readonly pricePerMInput: number;
    readonly pricePerMCacheRead: number;
    readonly pricePerMOutput: number;
    readonly pricePeakInput: number;
    readonly pricePeakCacheRead: number;
    readonly pricePeakOutput: number;
    readonly priceOffpeakInput: number;
    readonly priceOffpeakCacheRead: number;
    readonly priceOffpeakOutput: number;
    readonly modelPrices: Record<string, ModelPriceTable>;
}
/** Resolved tier for one model at one instant. */
export interface ResolvedTier {
    readonly tier: PriceTier;
    readonly period: PricePeriod;
    readonly source: 'official' | 'custom';
}
/**
 * 2026-08-17 00:00 Beijing: the flat table becomes weekday peak / off-peak.
 * UTC is used for the schedule so the display timezone cannot change a bill.
 */
export declare const DEEPSEEK_PEAK_REVISION_MS: number;
/** 2026-09-10 12:00 Beijing: the Flash price cut takes effect. */
export declare const DEEPSEEK_FLASH_PRICE_CUT_MS: number;
/** DSH provider ids that bill through DeepSeek's official CNY price list. */
export declare const OFFICIAL_DEEPSEEK_PROVIDERS: readonly ["deepseek-official", "deepseek-account"];
export declare function isOfficialDeepSeekProvider(provider: string | undefined): boolean;
/**
 * Map a provider model id (or one of its retired aliases) to the official
 * DeepSeek price family. Unknown models return undefined so callers can fall
 * back to explicit custom rates instead of silently inventing one.
 */
export declare function deepseekPriceFamily(model: string | undefined | null): 'flash' | 'pro' | undefined;
/**
 * Whether one instant falls in a DeepSeek peak window.
 * Beijing = UTC+8; Mon–Fri only, excluding Chinese statutory holidays;
 * 09:00–12:00 and 14:00–18:00 (start inclusive, end exclusive).
 */
export declare function isDeepSeekPeak(at: number): boolean;
/** Official rate for a model at an instant, or undefined for unknown models. */
export declare function officialTierAt(model: string, at: number): ResolvedTier | undefined;
/**
 * Resolve the CNY tier for one model at one instant.
 *
 * `auto` (default) follows the official DeepSeek schedule, including the
 * historical flat table and the Flash price cut, so old usage is never
 * re-priced at today's rate. An explicit modelPrices entry is treated as a
 * custom override first. Models with neither an official rate nor a custom
 * table are UNPRICED (undefined) — never silently billed at Flash's rate.
 *
 * `flat` / `peak-offpeak` pin the custom modelPrices table to one mode. They
 * no longer have a global price fallback.
 */
export declare function resolveTierAt(settings: PricingSettings, model: string | undefined, at: number): ResolvedTier | undefined;
/**
 * Provider-aware variant of {@link resolveTierAt}.
 *
 * Exact custom keys may be qualified as `provider:model` (for example
 * `openrouter:deepseek-v4-flash`), which wins over a bare `model` entry. The
 * built-in DeepSeek schedule is used ONLY for the official DSH provider ids
 * (`deepseek-official`, `deepseek-account`); the same model id through a
 * third-party relay is unpriced unless the user supplies a custom table.
 */
export declare function resolveTierAtForProvider(settings: PricingSettings, model: string | undefined, at: number, provider: string | undefined): ResolvedTier | undefined;
/** Price one usage bucket at a resolved tier (CNY). Cache writes are billed at
 *  the miss rate for DeepSeek; the adapter reports 0 for DeepSeek calls. */
export declare function tierCost(tier: PriceTier, input: number, cacheRead: number, cacheWrite: number, output: number): number;
/** The current "headline" (Flash) price shown in the footer badge. This is
 *  always the official schedule, independent of custom per-model overrides. */
export declare function resolvePriceEstimate(settings: PricingSettings, at: number): PriceEstimate;
/** Current tiers for the models the host can price (unpriced models omitted). */
export declare function resolveCurrentModelPrices(settings: PricingSettings, at: number): Record<string, PriceTier>;
