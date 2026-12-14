import type { IncomingMessage } from 'node:http';
import { Context, Service } from '@deepseek-ai/cordis';
import { type PriceEstimate, type PriceTier } from './pricing.ts';
import { type UpdateCheckResult } from './update-check.ts';
import { Config } from './types.ts';
import type { TokenPanelSnapshot, TokenStats } from './types.ts';
declare module '@deepseek-ai/cordis' {
    interface Context {
        tokenPanel: TokenPanelService;
    }
}
/**
 * Service aggregating token data for the panel. Constructing the service
 * registers it on `ctx.tokenPanel` (the Service base class provides the
 * key automatically), so the web surface can resolve it through a stable
 * key even while the web server binds later.
 */
export declare class TokenPanelService extends Service {
    readonly config: Config;
    static Config: import("@deepseek-ai/schemastery").default<Config>;
    private readonly history;
    private readonly lastUsage;
    private readonly knownSessions;
    /** Per-session per-model token buckets (rebuilt from logs on restart). */
    private readonly sessionModelUsage;
    /** Per-session cumulative cost priced at each delta's historical rate. */
    private readonly sessionCost;
    /** Auxiliary llm/stream usage kept outside the session log (separate JSONL). */
    private readonly auxUsage;
    /** Daily counts of search requests for which no exact usage was observed. */
    private searchGaps;
    /** Event-sourced ledgers: exact per-request model + timestamp attribution. */
    private readonly ledgers;
    /** Validated cold-session ledger summaries loaded from disk (not yet adopted). */
    private readonly cachedLedgers;
    /** Persisted revision each in-memory ledger is known to correspond to. */
    private readonly ledgerRevisions;
    private ledgerCacheDirty;
    private ledgerCacheVersion;
    private ledgerCacheTimer;
    /** Frozen per-settlement CNY amounts: `${sessionId}|${seq}` -> cost. */
    private readonly frozenCosts;
    private frozenCostsDirty;
    private ledgerLoaded;
    private ledgerLoading;
    private lastSampleAt;
    private readonly dataDir;
    private lastTpsOutput;
    private lastTpsAt;
    private cachedBalance;
    private balanceInFlight;
    private updateCheckCache;
    constructor(ctx: Context, config: Config);
    /** Robust JSONL store for auxiliary usage (never mutates session logs). */
    private loadAuxUsage;
    /** Load exact native-search usage into the same external fold list as aux. */
    private loadSearchUsage;
    /** Load daily counts of search calls whose exact usage could not be read. */
    private loadSearchGaps;
    /** Load disk-cached fold states; validated against persistence later. */
    private loadLedgerCache;
    /** A short-lived persistence observation (revision only) for cache checks. */
    private sessionPersistence;
    /** Schedule a debounced durable ledger-cache write after ledger changes. */
    private scheduleLedgerCacheSave;
    /**
     * Persist validated fold states. A session is written only when the
     * persistence revision we recorded for it still matches the current list,
     * so a cache hit next start is guaranteed to describe the same event log.
     */
    private saveLedgerCache;
    /** Load the frozen price ledger written when a settlement was first priced. */
    private loadFrozenCosts;
    /** Persist frozen amounts atomically. Called after collect/preload. */
    private saveFrozenCosts;
    /** Rebuild per-session per-model buckets by replaying the usage logs. */
    private rebuildSessionModelUsage;
    /** Accumulate a delta into the per-session per-model bucket map. */
    private addModelUsage;
    /** Accumulate one delta's historical-rate cost into the session total. */
    private addSessionCost;
    /**
     * Append not-yet-applied auxiliary usage entries to a fold. Auxiliary
     * entries live outside the session log (negative synthetic seq) and are
     * appended after folded raw entries, leaving existing indices intact.
     */
    private addAuxToFold;
    /** Aux seqs live in [-N, -1]; search entries use a disjoint range. */
    private nextAuxSeq;
    /** Summarize a fold into the ledger view, freezing first-seen prices. */
    private summarizeLedger;
    /** Build one session's billing ledger from its raw Session events. */
    private buildLedger;
    /** Advance a live session's ledger by folding only newly appended events. */
    private syncLedgerFromEvents;
    /**
     * Cold-start the event ledger: live agents come straight from memory; other
     * known sessions are loaded once through `sessionQuery.readSession`.
     * Robust when the optional service is unavailable (log fallback remains).
     */
    ensureLedgerLoaded(): Promise<void>;
    /**
     * Explicitly reprice all history with the CURRENT config. Frozen amounts are
     * cleared only after a timestamped backup of the price ledger is written.
     * Exposed through POST /plugins/dsh-token-panel/reprice?confirm=1.
     */
    repriceHistory(): Promise<{
        cleared: number;
        backup?: string;
    }>;
    /**
     * Capture purpose-tagged auxiliary `llm/stream` calls (session title,
     * auto-review, timeline report, ...). Their usage is kept in a plugin-owned
     * `aux-usage.jsonl` file, not appended to the session log: DSH 0.3 refuses
     * unknown session events unless they are ignorable plugin records.
     * Compaction is skipped here because `compaction/summary` carries its usage.
     */
    installAuxiliaryUsageCapture(): void;
    private recordAuxiliaryUsage;
    /**
     * Observe the official deepseek web search provider's direct Messages API
     * response. Exact usage is kept in `search-usage.jsonl`; a search whose
     * usage could not be read is counted in `search-coverage.json` instead.
     * Both files are plugin-owned — session logs stay untouched.
     */
    installSearchUsageCapture(): void;
    /** Persist one exact search-usage sample; false means the wrapper must record a gap. */
    private recordSearchUsage;
    /** Count one search call whose exact usage could not be captured (90-day cap). */
    private recordSearchGap;
    /** Restore previously-seen session snapshots from known-sessions.json. */
    private loadKnownSessions;
    /** Persist the known-session registry atomically (tmp + rename). */
    private saveKnownSessions;
    /** Resolve the current headline price (shown in the footer badge). */
    resolvePrices(now: number): PriceEstimate;
    /** Resolve the per-model price table in effect right now (flat/peak/offpeak). */
    resolveModelPrices(now: number): Record<string, PriceTier>;
    /** Restore the last-seen usage baselines from state.json (crash-safe). */
    private loadState;
    /** Persist last-seen baselines atomically (tmp + rename). */
    private saveState;
    private sample;
    /** Persist a usage delta for one session to today's JSONL file. */
    private persistDelta;
    collect(): TokenPanelSnapshot;
    /** Persist one browser-pasted image and return its absolute path plus a
     *  modlens vision description (when the skill is installed and readable).
     *  The client sends the image block for display plus the description as
     *  text — the deepseek adapter drops image blocks and the attachment gate
     *  rejects images for text-only models, so the text description is what the
     *  model actually receives. */
    savePastedImage(req: IncomingMessage): Promise<{
        path: string;
        description?: string;
    }>;
    /** Run the modlens skill on a saved image; undefined when unavailable or failed. */
    private describeImage;
    /** Append one line to <dataDir>/image-paste.log for diagnostics. */
    private logPaste;
    /** Price one usage delta at the rate in effect at its observation time.
     *  Legacy fallback for the durable log path (the event ledger is primary). */
    private deltaCost;
    /**
     * Aggregate day/month statistics.
     *
     * Primary source: the event ledger (per-request timestamps, routed model,
     * official historical price schedule). Legacy usage-*.jsonl deltas are only
     * the fallback when no session ledger could be read. The old log path is
     * also priced correctly at each delta's timestamp.
     */
    collectStats(): TokenStats;
    /** Fetch the DeepSeek account balance (cached 5 min, single-flight). */
    fetchBalance(force?: boolean): Promise<{
        value: number;
        currency: string;
        at: number;
    } | null>;
    /** Check GitHub Releases (with package.json fallback); cached for ten minutes. */
    checkForUpdate(force?: boolean): Promise<UpdateCheckResult>;
}
