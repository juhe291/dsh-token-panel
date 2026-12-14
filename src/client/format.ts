import { fill } from './cost.ts'
import type { HistoryPoint, SessionTokenRow, Translate } from './types.ts'

export function formatNumber(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return String(Math.round(value))
}

/** Axis-value formatter: small values keep one decimal (0.5 stays 0.5). */
export function formatAxisNumber(value: number): string {
  if (value >= 1_000) return formatNumber(value)
  if (value >= 10) return String(Math.round(value))
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

/** Compact axis tick: 1.00B → 1B, 500.00M → 500M, 12.3k → 12k. */
export function formatAxisTick(value: number): string {
  if (value >= 1_000_000_000) {
    const b = value / 1_000_000_000
    return `${b >= 100 ? Math.round(b) : b >= 10 ? b.toFixed(0) : b.toFixed(1)}B`
  }
  if (value >= 1_000_000) {
    const m = value / 1_000_000
    return `${m >= 100 ? Math.round(m) : m >= 10 ? m.toFixed(0) : m.toFixed(1)}M`
  }
  if (value >= 1_000) {
    const k = value / 1_000
    return `${k >= 100 ? Math.round(k) : k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`
  }
  return formatAxisNumber(value)
}

/** Rough SVG text width at ~9px mono: CJK glyphs are wider than ASCII. */
export function estimateTextW(text: string): number {
  let width = 0
  for (const ch of text) {
    width += ch.charCodeAt(0) > 0x2e7f ? 10 : 5.6
  }
  return width
}

/** Format a timestamp as HH:MM:SS. */
export function formatTime(t: number): string {
  const date = new Date(t)
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

/** Format a timestamp as a compact date, e.g. 2026/8/14. */
export function formatDateShort(t: number): string {
  const date = new Date(t)
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
}

/** Locale-aware date label for a YYYY-MM-DD key (e.g. 8/14). */
export function dateLabel(date: string, t: Translate): string {
  const [y, m, d] = date.split('-')
  return `${Number(m)}/${Number(d)}`
}

/** Locale-aware month label for a YYYY-MM key (e.g. 2026/8). */
export function monthLabel(month: string, t: Translate): string {
  const [y, m] = month.split('-')
  return fill(t('monthFmt'), { y: Number(y), m: Number(m) })
}

/** Occupancy percent for the pressure bar (capacity may be absent). */
export function occupancy(row: SessionTokenRow): number | undefined {
  const capacity = row.contextWindow
  if (capacity === undefined || capacity <= 0) return undefined
  const pressure = row.projectedTokens ?? row.pressureTokens ?? row.totalTokens
  return Math.min(100, Math.max(0, (pressure / capacity) * 100))
}

/** Filter history points to the trailing window ending at `now` (optionally
 *  capped at `end`, used when scrubbing back through time). */
export function filterRange(points: readonly HistoryPoint[], now: number, rangeMs: number, end?: number): readonly HistoryPoint[] {
  const cutoff = now - rangeMs
  const upper = end ?? Infinity
  return points.filter((point) => point.t >= cutoff && point.t <= upper)
}

/** Format a timestamp for a day-scale axis (M/D). */
export function formatDateTick(t: number): string {
  const date = new Date(t)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

/** Format a timestamp for a month-scale axis (locale-aware). */
export function formatMonthTick(t: number, translate: Translate): string {
  const date = new Date(t)
  return fill(translate('monthFmt'), { y: date.getFullYear(), m: date.getMonth() + 1 })
}

/** Convert cumulative output samples into per-tick consumption deltas
 *  (idle ticks become 0, so the curve drops to zero when not in use). */
export function toConsumption(points: readonly HistoryPoint[]): readonly HistoryPoint[] {
  let previous = points[0]?.output ?? 0
  return points.map((point, index) => {
    const output = point.output ?? 0
    const delta = index === 0 ? 0 : Math.max(0, output - previous)
    previous = output
    return { t: point.t, total: delta }
  })
}

/**
 * Sparkline: renders the timestamped history as an SVG area chart with
 * ticks on the bottom axis. Pass `tickFormat` for non-time scales (e.g.
 * daily/monthly stats).
 */
