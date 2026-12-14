/**
 * Capture auxiliary `llm/stream` calls whose usage never reaches a session
 * event (session-title generation, auto-review, timeline reports, ...).
 *
 * The ordinary conversation loop is already covered by `assistant/message`
 * usage, and compaction has its own `compaction/summary` usage — those are
 * skipped here to avoid double counting.
 *
 * The listener wraps the waterfall's downstream async iterable, keeps the
 * last `usage` chunk, and reports it once the stream settles (including
 * after an interrupted stream that already produced usage). An
 * AsyncLocalStorage depth guard mirrors dsh-cost-meter so a wrapper route
 * that re-enters `ctx.llm.stream()` is not counted twice.
 */
export interface AuxiliaryUsageSample {
    readonly sessionId?: string;
    readonly provider: string;
    readonly model: string;
    readonly purpose: string;
    /** Request start time (epoch ms). */
    readonly startedAt: number;
    readonly usage: {
        readonly inputTokens: number;
        readonly outputTokens: number;
        readonly cacheReadTokens: number;
        readonly cacheWriteTokens: number;
    };
}
interface StreamOptions {
    readonly provider?: unknown;
    readonly model?: unknown;
    readonly purpose?: unknown;
    readonly sessionId?: unknown;
}
interface EventHost {
    on(name: string, listener: (options: StreamOptions, next: () => AsyncIterable<unknown>) => AsyncIterable<unknown>, options?: {
        global?: boolean;
        prepend?: boolean;
    }): unknown;
}
/**
 * Install the waterfall listener. It never consumes the stream itself; every
 * chunk is passed through untouched and listener failures are swallowed.
 */
export declare function installAuxiliaryUsageCapture(host: EventHost, onUsage: (sample: AuxiliaryUsageSample) => void): void;
export {};
