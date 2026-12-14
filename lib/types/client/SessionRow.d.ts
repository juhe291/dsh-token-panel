import { type PriceEstimate, type PriceTier } from './cost.ts';
import type { SessionTokenRow, Translate } from './types.ts';
/** One session row inside the live view. */
export declare function SessionRow({ row, prices, modelPrices, rangeMs, now, t, onHint, onHintEnd }: {
    readonly row: SessionTokenRow;
    readonly prices: PriceEstimate;
    readonly modelPrices?: Record<string, PriceTier>;
    readonly rangeMs: number;
    readonly now: number;
    readonly t: Translate;
    readonly onHint: (text: string, el: HTMLElement) => void;
    readonly onHintEnd: () => void;
}): import("react").JSX.Element;
