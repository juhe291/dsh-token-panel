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

import { AsyncLocalStorage } from 'node:async_hooks'

/** Prefix for synthetic ledger entry seq values used by exact search usage. */
export const SEARCH_SEQ_BASE = 1_000_000_000

export function isSearchEntrySeq(seq: number): boolean {
  return seq <= -SEARCH_SEQ_BASE
}

export interface SearchUsageSample {
  readonly sessionId?: string
  /** Request start time (epoch ms) — the time that selects the price tier. */
  readonly startedAt: number
  readonly model: string
  readonly provider: string
  readonly usage: {
    readonly inputTokens: number
    readonly outputTokens: number
    readonly cacheReadTokens: number
    readonly cacheWriteTokens: number
    readonly reasoningTokens?: number
  }
}

export interface SearchGapSample {
  readonly sessionId?: string
  readonly startedAt: number
  readonly reason: string
}

export interface SearchCaptureCallbacks {
  getSessionId(): string | undefined
  /** Return false when the sample could not be persisted. */
  onUsage(sample: SearchUsageSample): boolean | void
  onGap(sample: SearchGapSample): void
}

interface SearchAttempt {
  readonly startedAt: number
  readonly sessionId?: string
  captured: boolean
  reason: string
}

interface CaptureHost {
  get(name: string): unknown
  effect?: (callback: () => void | (() => void), message?: string) => unknown
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

/**
 * Read the usage shape returned by the official Anthropic-compatible Messages
 * API. Both snake_case (raw API) and camelCase (normalized) buckets are
 * accepted defensively.
 */
export function searchUsageFromResponse(value: unknown): {
  readonly model: string
  readonly usage: SearchUsageSample['usage']
} | null {
  if (value === null || typeof value !== 'object') return null
  const response = value as Record<string, unknown>
  const source = response.usage
  if (source === null || typeof source !== 'object') return null
  const usage = source as Record<string, unknown>
  const input = usage.input_tokens ?? usage.inputTokens
  const output = usage.output_tokens ?? usage.outputTokens
  if (!isCount(input) || !isCount(output)) return null
  const read = usage.cache_read_input_tokens ?? usage.cacheReadTokens
  const write = usage.cache_creation_input_tokens ?? usage.cacheWriteTokens
  if (read !== undefined && !isCount(read)) return null
  if (write !== undefined && !isCount(write)) return null
  const model = response.model
  if (typeof model !== 'string' || model === '') return null
  return {
    model,
    usage: {
      inputTokens: input,
      outputTokens: output,
      cacheReadTokens: read ?? 0,
      cacheWriteTokens: write ?? 0,
      reasoningTokens: 0,
    },
  }
}

function requestMethod(input: unknown, init: unknown): string {
  try {
    const fromInit = (init as { method?: unknown } | null | undefined)?.method
    if (typeof fromInit === 'string') return fromInit.toUpperCase()
    const fromRequest = (input as { method?: unknown } | null | undefined)?.method
    if (typeof fromRequest === 'string') return fromRequest.toUpperCase()
  } catch {
    // Malformed init is passed through to the original fetch untouched.
  }
  return 'GET'
}

function requestUrl(input: unknown): URL | null {
  try {
    if (typeof input === 'string') return new URL(input)
    if (input instanceof URL) return input
    if (input !== null && typeof input === 'object') {
      const url = (input as { url?: unknown }).url
      if (typeof url === 'string') return new URL(url)
    }
  } catch {
    // Not a normal fetch URL: leave it to the original fetch.
  }
  return null
}

function isOfficialSearchRequest(input: unknown, init: unknown): boolean {
  if (requestMethod(input, init) !== 'POST') return false
  const url = requestUrl(input)
  return url !== null && url.origin === 'https://api.deepseek.com' && url.pathname === '/anthropic/v1/messages'
}

/**
 * Install the observer. It patches only `web.search` (for the request scope)
 * and `globalThis.fetch` (narrowly, while that scope is active), restoring
 * both from the owning Cordis effect on unload. All observer errors are
 * swallowed so search behavior, results, cancellation and errors stay intact.
 */
export function installSearchUsageCapture(host: CaptureHost, callbacks: SearchCaptureCallbacks): () => void {
  const noop = (): void => {}
  const scope = new AsyncLocalStorage<SearchAttempt>()
  let active = true

  const service = host.get('web') as Record<string | symbol, unknown> | undefined
  if (service === undefined || service === null) return noop
  const originalService = (service[Symbol.for('cordis.original')] ?? service) as Record<string | symbol, unknown>
  let descriptor: PropertyDescriptor | undefined
  let cursor: object | null = originalService
  while (cursor !== null && descriptor === undefined) {
    descriptor = Object.getOwnPropertyDescriptor(cursor, 'search')
    cursor = Object.getPrototypeOf(cursor) as object | null
  }
  const originalSearch = descriptor?.value
  if (typeof originalSearch !== 'function' || Object.getOwnPropertyDescriptor(originalService, 'search')?.configurable === false) return noop

  let ourFetch: typeof globalThis.fetch | null = null
  let baseFetch: typeof globalThis.fetch | null = null

  const makeFetchWrapper = (base: typeof globalThis.fetch): typeof globalThis.fetch => {
    const wrapped = async function wrappedSearchFetch(input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]): Promise<Response> {
      const attempt = active ? scope.getStore() : undefined
      if (attempt === undefined || attempt.captured || !isOfficialSearchRequest(input, init)) {
        return base(input, init)
      }
      const response = await base(input, init)
      if (response.status < 200 || response.status >= 300 || typeof response.json !== 'function') return response
      const originalJson = response.json
      try {
        // The provider itself calls response.json(). Read from the parsed
        // object after that call and return the very same value to it.
        const observedJson = function observedJson(this: Response, ...args: unknown[]): Promise<unknown> {
          return Promise.resolve(originalJson.apply(this, args as [])).then((parsed) => {
            try {
              if (active && !attempt.captured) {
                const found = searchUsageFromResponse(parsed)
                if (found !== null) {
                  let accepted = false
                  try {
                    accepted = callbacks.onUsage({
                      ...(attempt.sessionId !== undefined ? { sessionId: attempt.sessionId } : {}),
                      startedAt: attempt.startedAt,
                      model: found.model,
                      provider: 'deepseek-official',
                      usage: found.usage,
                    }) !== false
                  } catch {
                    accepted = false
                  }
                  if (accepted) attempt.captured = true
                  else attempt.reason = 'record-failed'
                }
              }
            } catch {
              // Observing usage must never break response.json().
            }
            return parsed
          })
        }
        Object.defineProperty(response, 'json', { configurable: true, writable: true, value: observedJson })
      } catch {
        // Non-extensible response: fall through to the gap path.
      }
      return response
    } as typeof globalThis.fetch
    return wrapped
  }

  const ensureFetch = (): void => {
    if (active && ourFetch !== null && globalThis.fetch === ourFetch) return
    const base = globalThis.fetch
    baseFetch = base
    ourFetch = makeFetchWrapper(base)
    globalThis.fetch = ourFetch
  }

  ensureFetch()

  const wrappedSearch = function observedWebSearch(this: unknown, ...args: unknown[]): unknown {
    ensureFetch()
    let sessionId: string | undefined
    try {
      sessionId = callbacks.getSessionId()
    } catch {
      sessionId = undefined
    }
    const attempt: SearchAttempt = {
      startedAt: Date.now(),
      ...(sessionId !== undefined && sessionId !== '' ? { sessionId } : {}),
      captured: false,
      reason: 'usage-unavailable',
    }
    return scope.run(attempt, async () => {
      try {
        return await (Reflect.apply(originalSearch, this, args) as Promise<unknown>)
      } catch (error: unknown) {
        attempt.reason = 'search-error'
        throw error
      } finally {
        if (!attempt.captured) {
          try {
            callbacks.onGap({ ...(attempt.sessionId !== undefined ? { sessionId: attempt.sessionId } : {}), startedAt: attempt.startedAt, reason: attempt.reason })
          } catch {
            // Coverage reporting must never turn a search failure into a new failure.
          }
        }
      }
    })
  }

  try {
    Object.defineProperty(originalService, 'search', { configurable: true, writable: true, value: wrappedSearch })
  } catch {
    // If the service method cannot be redefined, leave the host untouched.
    return noop
  }

  const cleanup = (): void => {
    if (!active) return
    active = false
    try {
      if (Object.getOwnPropertyDescriptor(originalService, 'search')?.value === wrappedSearch) {
        Object.defineProperty(originalService, 'search', descriptor!)
      }
    } catch {
      // Best-effort restore.
    }
    try {
      if (ourFetch !== null && globalThis.fetch === ourFetch && baseFetch !== null) globalThis.fetch = baseFetch
    } catch {
      // Best-effort restore.
    }
  }

  if (typeof host.effect === 'function') {
    try {
      host.effect(() => cleanup, 'token-panel: search usage capture')
    } catch {
      // If the lifecycle hook is unavailable, the observer still works; the
      // wrapper is replaced on the next plugin load.
    }
  } else {
    process.once('beforeExit', cleanup)
  }
  return cleanup
}
