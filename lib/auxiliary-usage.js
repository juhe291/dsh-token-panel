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
import { AsyncLocalStorage } from 'node:async_hooks';
const streamDepth = new AsyncLocalStorage();
const INTEGER = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0;
function normalizeUsage(usage) {
    return {
        inputTokens: INTEGER(usage.inputTokens),
        outputTokens: INTEGER(usage.outputTokens),
        cacheReadTokens: INTEGER(usage.cacheReadTokens),
        cacheWriteTokens: INTEGER(usage.cacheWriteTokens),
    };
}
/**
 * Install the waterfall listener. It never consumes the stream itself; every
 * chunk is passed through untouched and listener failures are swallowed.
 */
export function installAuxiliaryUsageCapture(host, onUsage) {
    host.on('llm/stream', (options, next) => {
        const purpose = options.purpose;
        if (typeof purpose !== 'string' || purpose === '' || purpose === 'compaction')
            return next();
        // Nested wrapper-route re-entry: the outermost listener owns the sample.
        if (streamDepth.getStore() === true)
            return next();
        const downstream = next();
        const startedAt = Date.now();
        return (async function* auxiliaryUsageStream() {
            let usage;
            const iterator = downstream[Symbol.asyncIterator]();
            let completed = false;
            try {
                for (;;) {
                    const result = await streamDepth.run(true, () => iterator.next());
                    if (result.done === true) {
                        completed = true;
                        break;
                    }
                    const chunk = result.value;
                    if (chunk?.type === 'usage' && chunk.usage !== undefined)
                        usage = normalizeUsage(chunk.usage);
                    yield result.value;
                }
            }
            finally {
                if (!completed) {
                    try {
                        await iterator.return?.();
                    }
                    catch {
                        // Preserve the original interruption.
                    }
                }
                if (usage !== undefined) {
                    try {
                        onUsage({
                            ...(typeof options.sessionId === 'string' && options.sessionId !== '' ? { sessionId: options.sessionId } : {}),
                            provider: typeof options.provider === 'string' ? options.provider : 'unknown',
                            model: typeof options.model === 'string' ? options.model : 'unknown',
                            purpose,
                            startedAt,
                            usage,
                        });
                    }
                    catch {
                        // Observing usage must never break the caller's stream.
                    }
                }
            }
        })();
    }, { global: true, prepend: true });
}
