/**
 * Event-sourced usage ledger.
 *
 * DSH session logs store the provider-reported TokenUsage on every settled
 * assistant step together with its exact timestamp and the routed model
 * (`assistant/message` → message.source.model), plus the separate
 * `compaction/summary` model calls and their usage. Pricing from those events
 * avoids the two big errors of poll-based deltas:
 *
 * - usage is attributed to the model that actually served the request
 *   (a session can switch models mid-way, and a poll delta may span a switch);
 * - usage is priced at the instant it happened (polling can lag across a
 *   price change, and a first-observation baseline used to lump old usage
 *   into the current minute).
 *
 * The fold mirrors the durable `tokenUsage` projection: repeated samples for
 * the same turn/step replace the previous one, an `llm/retry-started` event
 * closes the slot so the next attempt is added on top. It additionally:
 *
 * - excludes usage inherited through a Session fork (`seedLength` /
 *   `session/end-seed { inherited: true }`), matching the community billing
 *   plugins: the parent session already accounts for it;
 * - prices a step at its `step/start` time (the request-start billing anchor
 *   used by dsh-cost-meter), falling back to the settlement time for old logs;
 * - includes `compaction/summary` usage, which is a real billed model call but
 *   is NOT part of the `tokenUsage` projection.
 */
/** One billable usage settlement. */
export interface BillingEntry {
    /** `assistant/message` / `assistant/attempt` seq that produced the sample. */
    readonly seq: number;
    /** Billed request time (epoch ms): step/start when recorded, else settlement. */
    readonly t: number;
    /** Routed model id from message.source.model (header fallback for attempts). */
    readonly model: string;
    /** Routed provider id (message.source.provider; header fallback). Official
     *  DeepSeek pricing only applies to deepseek-official / deepseek-account. */
    readonly provider: string;
    /** Uncached input tokens. */
    readonly i: number;
    /** Output tokens (reasoning tokens are included by the provider's output count). */
    readonly o: number;
    /** Cache-read (cache hit) input tokens. */
    readonly cr: number;
    /** Cache-write tokens. */
    readonly cw: number;
}
/** Incremental fold state for one session's ever-growing event log. */
export interface BillingFoldState {
    entries: BillingEntry[];
    last: {
        turn: number;
        step: number;
        i: number;
        o: number;
        cr: number;
        cw: number;
        index: number;
    } | null;
    headerModel: string | undefined;
    headerProvider: string | undefined;
    stepStarts: Map<string, number>;
    inheritedBoundary: number | null;
    /** Number of events already folded; the next advance starts here. */
    processed: number;
}
/** JSON-safe shape of a fold state for the on-disk cold-session cache. */
export interface SerializedBillingFold {
    readonly entries: readonly BillingEntry[];
    readonly last: BillingFoldState['last'];
    readonly headerModel: string | null;
    readonly headerProvider: string | null;
    readonly stepStarts: readonly (readonly [string, number])[];
    readonly inheritedBoundary: number | null;
    readonly processed: number;
}
export declare function serializeBillingFold(state: BillingFoldState): SerializedBillingFold;
/** Rehydrate a cached fold; returns undefined for corrupt/old cache records. */
export declare function deserializeBillingFold(value: unknown): BillingFoldState | undefined;
/** Start a fold for a session (computes the fork seed boundary once). */
export declare function createBillingFoldState(events: readonly unknown[]): BillingFoldState;
/**
 * Fold newly appended events into a session's existing state. Only the
 * suffix from `from` (default `state.processed`) is scanned, so a streaming
 * session costs O(new events) per poll instead of O(whole log).
 */
export declare function advanceBillingFold(state: BillingFoldState, events: readonly unknown[], from?: number): void;
/**
 * Fold one full session event log into per-settlement billing entries.
 * @param events the session's ordered raw event log.
 */
export declare function billingEntriesFromEvents(events: readonly unknown[]): BillingEntry[];
