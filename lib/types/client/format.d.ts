import type { HistoryPoint, SessionTokenRow, Translate } from './types.ts';
export declare function formatNumber(value: number): string;
/** Axis-value formatter: small values keep one decimal (0.5 stays 0.5). */
export declare function formatAxisNumber(value: number): string;
/** Compact axis tick: 1.00B → 1B, 500.00M → 500M, 12.3k → 12k. */
export declare function formatAxisTick(value: number): string;
/** Rough SVG text width at ~9px mono: CJK glyphs are wider than ASCII. */
export declare function estimateTextW(text: string): number;
/** Format a timestamp as HH:MM:SS. */
export declare function formatTime(t: number): string;
/** Format a timestamp as a compact date, e.g. 2026/8/14. */
export declare function formatDateShort(t: number): string;
/** Locale-aware date label for a YYYY-MM-DD key (e.g. 8/14). */
export declare function dateLabel(date: string, t: Translate): string;
/** Locale-aware month label for a YYYY-MM key (e.g. 2026/8). */
export declare function monthLabel(month: string, t: Translate): string;
/** Occupancy percent for the pressure bar (capacity may be absent). */
export declare function occupancy(row: SessionTokenRow): number | undefined;
/** Filter history points to the trailing window ending at `now` (optionally
 *  capped at `end`, used when scrubbing back through time). */
export declare function filterRange(points: readonly HistoryPoint[], now: number, rangeMs: number, end?: number): readonly HistoryPoint[];
/** Format a timestamp for a day-scale axis (M/D). */
export declare function formatDateTick(t: number): string;
/** Format a timestamp for a month-scale axis (locale-aware). */
export declare function formatMonthTick(t: number, translate: Translate): string;
/** Convert cumulative output samples into per-tick consumption deltas
 *  (idle ticks become 0, so the curve drops to zero when not in use). */
export declare function toConsumption(points: readonly HistoryPoint[]): readonly HistoryPoint[];
/**
 * Sparkline: renders the timestamped history as an SVG area chart with
 * ticks on the bottom axis. Pass `tickFormat` for non-time scales (e.g.
 * daily/monthly stats).
 */
