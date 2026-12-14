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
  readonly hit: number
  readonly miss: number
  readonly output: number
}

/** One model's three pricing tiers (CNY per 1M tokens). */
export interface ModelPriceTable {
  readonly flat: PriceTier
  readonly peak: PriceTier
  readonly offpeak: PriceTier
}

export type PricePeriod = 'flat' | 'peak' | 'offpeak'
export type PriceMode = 'flat' | 'peak-offpeak' | 'auto'

/** Display-only price estimate (CNY per 1M tokens). */
export interface PriceEstimate {
  readonly input: number
  readonly cacheRead: number
  readonly output: number
  /** Pricing mode in effect: flat, peak or off-peak. */
  readonly mode: PricePeriod
}

/** Config fields that take part in pricing. */
export interface PricingSettings {
  readonly priceMode: PriceMode
  readonly pricePerMInput: number
  readonly pricePerMCacheRead: number
  readonly pricePerMOutput: number
  readonly pricePeakInput: number
  readonly pricePeakCacheRead: number
  readonly pricePeakOutput: number
  readonly priceOffpeakInput: number
  readonly priceOffpeakCacheRead: number
  readonly priceOffpeakOutput: number
  readonly modelPrices: Record<string, ModelPriceTable>
}

/** Resolved tier for one model at one instant. */
export interface ResolvedTier {
  readonly tier: PriceTier
  readonly period: PricePeriod
  readonly source: 'official' | 'custom'
}

/**
 * 2026-08-17 00:00 Beijing: the flat table becomes weekday peak / off-peak.
 * UTC is used for the schedule so the display timezone cannot change a bill.
 */
export const DEEPSEEK_PEAK_REVISION_MS = Date.UTC(2026, 7, 16, 16, 0, 0)

/** 2026-09-10 12:00 Beijing: the Flash price cut takes effect. */
export const DEEPSEEK_FLASH_PRICE_CUT_MS = Date.UTC(2026, 8, 10, 4, 0, 0)

/** DSH provider ids that bill through DeepSeek's official CNY price list. */
export const OFFICIAL_DEEPSEEK_PROVIDERS = ['deepseek-official', 'deepseek-account'] as const

export function isOfficialDeepSeekProvider(provider: string | undefined): boolean {
  return provider !== undefined && (OFFICIAL_DEEPSEEK_PROVIDERS as readonly string[]).includes(provider)
}

// Flat table valid before 2026-08-17 00:00 Beijing (flash and pro).
const FLASH_FLAT: PriceTier = { hit: 0.02, miss: 1, output: 2 }
const PRO_FLAT: PriceTier = { hit: 0.025, miss: 3, output: 6 }

// 2026-08-17 00:00 – 2026-09-10 12:00 Beijing.
const FLASH_OLD_PEAK: PriceTier = { hit: 0.1, miss: 3, output: 9 }
const FLASH_OLD_OFFPEAK: PriceTier = { hit: 0.05, miss: 1.5, output: 4.5 }

// From 2026-09-10 12:00 Beijing (the 2026-08-17 Pro rates never changed after).
const FLASH_NEW_PEAK: PriceTier = { hit: 0.04, miss: 2, output: 8 }
const FLASH_NEW_OFFPEAK: PriceTier = { hit: 0.02, miss: 1, output: 4 }
const PRO_PEAK: PriceTier = { hit: 0.3, miss: 9, output: 27 }
const PRO_OFFPEAK: PriceTier = { hit: 0.15, miss: 4.5, output: 13.5 }

/**
 * Chinese statutory holiday dates covering the peak/off-peak schedule.
 * The official rule: peak is Monday–Friday (excluding Chinese statutory
 * holidays) 9:00–12:00 and 14:00–18:00 Beijing; weekends and holidays are
 * off-peak all day. Make-up working weekends stay off-peak because they are
 * not Monday–Friday.
 *
 * Sources: State Council holiday notices for 2026 and 2027.
 */
const CHINA_HOLIDAY_RANGES: readonly (readonly [string, string])[] = [
  ['2026-01-01', '2026-01-03'],
  ['2026-02-15', '2026-02-23'],
  ['2026-04-04', '2026-04-06'],
  ['2026-05-01', '2026-05-05'],
  ['2026-06-19', '2026-06-21'],
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
]

const HOLIDAYS: ReadonlySet<string> = (() => {
  const dates = new Set<string>()
  for (const [start, end] of CHINA_HOLIDAY_RANGES) {
    let at = Date.parse(`${start}T00:00:00+08:00`)
    const last = Date.parse(`${end}T00:00:00+08:00`)
    while (at <= last) {
      dates.add(new Date(at + 8 * 3_600_000).toISOString().slice(0, 10))
      at += 86_400_000
    }
  }
  return dates
})()

/**
 * Map a provider model id (or one of its retired aliases) to the official
 * DeepSeek price family. Unknown models return undefined so callers can fall
 * back to explicit custom rates instead of silently inventing one.
 */
export function deepseekPriceFamily(model: string | undefined | null): 'flash' | 'pro' | undefined {
  if (typeof model !== 'string') return undefined
  let id = model.trim().toLowerCase()
  if (id === '') return undefined
  const slash = id.lastIndexOf('/')
  if (slash !== -1) id = id.slice(slash + 1)
  if (id === 'deepseek-v4-pro' || id.startsWith('deepseek-v4-pro-')) return 'pro'
  if (
    id === 'deepseek-flash'
    || id.startsWith('deepseek-flash-')
    || id === 'deepseek-v4-flash'
    || id.startsWith('deepseek-v4-flash-')
    || id.startsWith('deepseek-v4.1-flash')
    || id === 'deepseek-chat'
    || id === 'deepseek-reasoner'
  ) return 'flash'
  return undefined
}

/**
 * Whether one instant falls in a DeepSeek peak window.
 * Beijing = UTC+8; Mon–Fri only, excluding Chinese statutory holidays;
 * 09:00–12:00 and 14:00–18:00 (start inclusive, end exclusive).
 */
export function isDeepSeekPeak(at: number): boolean {
  const beijing = new Date(at + 8 * 3_600_000)
  const weekday = beijing.getUTCDay()
  if (weekday === 0 || weekday === 6) return false
  if (HOLIDAYS.has(beijing.toISOString().slice(0, 10))) return false
  const hour = beijing.getUTCHours()
  return (hour >= 9 && hour < 12) || (hour >= 14 && hour < 18)
}

/** Official rate for a model at an instant, or undefined for unknown models. */
export function officialTierAt(model: string, at: number): ResolvedTier | undefined {
  const family = deepseekPriceFamily(model)
  if (family === undefined) return undefined
  if (at < DEEPSEEK_PEAK_REVISION_MS) {
    return {
      tier: family === 'pro' ? PRO_FLAT : FLASH_FLAT,
      period: 'flat',
      source: 'official',
    }
  }
  if (family === 'pro') {
    const peak = isDeepSeekPeak(at)
    return { tier: peak ? PRO_PEAK : PRO_OFFPEAK, period: peak ? 'peak' : 'offpeak', source: 'official' }
  }
  const peak = isDeepSeekPeak(at)
  const afterCut = at >= DEEPSEEK_FLASH_PRICE_CUT_MS
  const tier = afterCut
    ? (peak ? FLASH_NEW_PEAK : FLASH_NEW_OFFPEAK)
    : (peak ? FLASH_OLD_PEAK : FLASH_OLD_OFFPEAK)
  return { tier, period: peak ? 'peak' : 'offpeak', source: 'official' }
}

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
export function resolveTierAt(settings: PricingSettings, model: string | undefined, at: number): ResolvedTier | undefined {
  return resolveTierAtForProvider(settings, model, at, 'deepseek-official')
}

/**
 * Provider-aware variant of {@link resolveTierAt}.
 *
 * Exact custom keys may be qualified as `provider:model` (for example
 * `openrouter:deepseek-v4-flash`), which wins over a bare `model` entry. The
 * built-in DeepSeek schedule is used ONLY for the official DSH provider ids
 * (`deepseek-official`, `deepseek-account`); the same model id through a
 * third-party relay is unpriced unless the user supplies a custom table.
 */
export function resolveTierAtForProvider(
  settings: PricingSettings,
  model: string | undefined,
  at: number,
  provider: string | undefined,
): ResolvedTier | undefined {
  const qualified = provider !== undefined && provider !== '' && model !== undefined
    ? settings.modelPrices?.[`${provider}:${model}`]
    : undefined
  const custom = qualified ?? (model !== undefined ? settings.modelPrices?.[model] : undefined)
  if (settings.priceMode === 'flat') {
    return custom === undefined ? undefined : { tier: custom.flat, period: 'flat', source: 'custom' }
  }
  if (settings.priceMode === 'peak-offpeak') {
    if (custom === undefined) return undefined
    const peak = isDeepSeekPeak(at)
    return { tier: peak ? custom.peak : custom.offpeak, period: peak ? 'peak' : 'offpeak', source: 'custom' }
  }
  if (custom !== undefined) {
    if (at < DEEPSEEK_PEAK_REVISION_MS) return { tier: custom.flat, period: 'flat', source: 'custom' }
    const peak = isDeepSeekPeak(at)
    return { tier: peak ? custom.peak : custom.offpeak, period: peak ? 'peak' : 'offpeak', source: 'custom' }
  }
  if (!isOfficialDeepSeekProvider(provider)) return undefined
  return model !== undefined ? officialTierAt(model, at) : undefined
}

/** Price one usage bucket at a resolved tier (CNY). Cache writes are billed at
 *  the miss rate for DeepSeek; the adapter reports 0 for DeepSeek calls. */
export function tierCost(tier: PriceTier, input: number, cacheRead: number, cacheWrite: number, output: number): number {
  return (((input + cacheWrite) / 1_000_000) * tier.miss)
    + ((cacheRead / 1_000_000) * tier.hit)
    + ((output / 1_000_000) * tier.output)
}

/** The current "headline" (Flash) price shown in the footer badge. This is
 *  always the official schedule, independent of custom per-model overrides. */
export function resolvePriceEstimate(settings: PricingSettings, at: number): PriceEstimate {
  const flash = officialTierAt('deepseek-flash', at)!
  void settings
  return { input: flash.tier.miss, cacheRead: flash.tier.hit, output: flash.tier.output, mode: flash.period }
}

/** Current tiers for the models the host can price (unpriced models omitted). */
export function resolveCurrentModelPrices(settings: PricingSettings, at: number): Record<string, PriceTier> {
  const names = new Set<string>([
    'deepseek-flash',
    'deepseek-v4-flash',
    'deepseek-v4-flash-vision-exp',
    'deepseek-v4.1-flash-expires-on-0910',
    'deepseek-v4-pro',
    'deepseek-chat',
    'deepseek-reasoner',
    ...Object.keys(settings.modelPrices ?? {}),
  ])
  const resolved: Record<string, PriceTier> = {}
  for (const name of names) {
    const rate = resolveTierAt(settings, name, at)
    if (rate !== undefined) resolved[name] = rate.tier
  }
  return resolved
}
