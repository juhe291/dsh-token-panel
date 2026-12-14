/**
 * Capture real usage for the DeepSeek native search provider.
 *
 * The provider calls `POST https://api.deepseek.com/anthropic/v1/messages`
 * directly with global fetch, maps the response to search results, and drops
 * its `usage`. It does not go through `llm/stream`. We therefore scope each
 * `ctx.web.search()` call with AsyncLocalStorage and observe only that official
 * request inside the scope. The response is returned untouched; a narrow
 * `response.json` wrapper reads `usage` from the already-parsed object. No
 * request body, credential, or search text is inspected or stored.
 *
 * If no valid usage is observed by the time `web.search()` settles, the caller
 * gets one coverage-gap record (reason only). We never invent token counts.
 */
/** Prefix for synthetic ledger entry seq values used by exact search usage. */
export declare const SEARCH_SEQ_BASE = 1000000000;
export declare function isSearchEntrySeq(seq: number): boolean;
export interface SearchUsageSample {
    readonly sessionId?: string;
    /** Request start time (epoch ms) — the time that selects the price tier. */
    readonly startedAt: number;
    readonly model: string;
    readonly provider: string;
    readonly usage: {
        readonly inputTokens: number;
        readonly outputTokens: number;
        readonly cacheReadTokens: number;
        readonly cacheWriteTokens: number;
        readonly reasoningTokens?: number;
    };
}
export interface SearchGapSample {
    readonly sessionId?: string;
    readonly startedAt: number;
    readonly reason: string;
}
export interface SearchCaptureCallbacks {
    getSessionId(): string | undefined;
    /** Return false when the sample could not be persisted. */
    onUsage(sample: SearchUsageSample): boolean | void;
    onGap(sample: SearchGapSample): void;
}
interface CaptureHost {
    get(name: string): unknown;
    effect?: (callback: () => void | (() => void), message?: string) => unknown;
}
/**
 * Read the usage shape returned by the official Anthropic-compatible Messages
 * API. Both snake_case (raw API) and camelCase (normalized) buckets are
 * accepted defensively.
 */
export declare function searchUsageFromResponse(value: unknown): {
    readonly model: string;
    readonly usage: SearchUsageSample['usage'];
} | null;
/**
 * Install the observer. It patches only `web.search` (for the request scope)
 * and `globalThis.fetch` (narrowly, while that scope is active), restoring
 * both from the owning Cordis effect on unload. All observer errors are
 * swallowed so search behavior, results, cancellation and errors stay intact.
 */
export declare function installSearchUsageCapture(host: CaptureHost, callbacks: SearchCaptureCallbacks): () => void;
export {};
