import type { HistoryPoint, Translate } from './types.ts';
/** Round a value up to a "nice" axis number (1/2/2.5/5 × 10^n). */
export declare function niceCeil(value: number): number;
export declare function Sparkline({ points, now, width, height, tickFormat, hover, follow, t }: {
    readonly points: readonly HistoryPoint[];
    readonly now: number;
    readonly width?: number;
    readonly height?: number;
    readonly tickFormat?: (t: number) => string;
    /** Disc-per-point hover (daily/monthly stats): hovering a plotted point pops
     *  a bubble with that point's value. The last point (current day/month) is
     *  excluded — its floating value pill already labels it. */
    readonly hover?: boolean;
    /** Steam-style follow (live trends): hovering anywhere along the curve snaps
     *  to the nearest sample and pops a bubble with its value that follows the
     *  pointer. */
    readonly follow?: boolean;
    readonly t: Translate;
}): import("react").JSX.Element;
/** A slim time scrubber under the live trend / stats curves. `offset` is how
 *  far back from the newest data (0 = live/latest, max = oldest available);
 *  the thumb sits on the right at 0, media-player style. */
export declare function Scrubber({ offset, max, onChange, t }: {
    readonly offset: number;
    readonly max: number;
    readonly onChange: (offset: number) => void;
    readonly t: Translate;
}): import("react").JSX.Element | null;
