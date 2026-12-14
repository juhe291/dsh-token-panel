/**
 * Lightweight update check against the plugin's public GitHub repository.
 * Network work is initiated only by a user click (or an explicit route call),
 * never by polling. Results are cached by the service for ten minutes.
 */

import { readFileSync } from 'node:fs'

const RELEASE_URL = 'https://api.github.com/repos/juhe291/dsh-token-panel/releases/latest'
const PACKAGE_URL = 'https://raw.githubusercontent.com/juhe291/dsh-token-panel/master/package.json'
const RELEASES_URL = 'https://github.com/juhe291/dsh-token-panel/releases'
const VERSION = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/

export interface UpdateCheckResult {
  readonly currentVersion: string
  readonly latestVersion: string
  readonly updateAvailable: boolean
  readonly releaseUrl: string
  readonly publishedAt?: string
  readonly source: 'github-release' | 'package-json'
  readonly checkedAt: number
}

interface ParsedVersion {
  readonly numbers: readonly [number, number, number]
  readonly prerelease: readonly string[]
}

function parseVersion(value: string): ParsedVersion | null {
  const match = VERSION.exec(value.trim())
  if (match === null) return null
  return {
    numbers: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4]?.split('.') ?? [],
  }
}

/** Strip an optional leading `v`; invalid input is returned trimmed. */
export function normalizeVersion(value: string): string {
  return value.trim().replace(/^v/i, '')
}

/** Semver-ish ordering: numeric core first, then prerelease identifiers. */
export function compareVersions(left: string, right: string): number | null {
  const a = parseVersion(left)
  const b = parseVersion(right)
  if (a === null || b === null) return null
  for (let i = 0; i < 3; i++) {
    const d = (a.numbers[i] ?? 0) - (b.numbers[i] ?? 0)
    if (d !== 0) return d > 0 ? 1 : -1
  }
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0
  if (a.prerelease.length === 0) return 1
  if (b.prerelease.length === 0) return -1
  const count = Math.max(a.prerelease.length, b.prerelease.length)
  for (let i = 0; i < count; i++) {
    const x = a.prerelease[i]
    const y = b.prerelease[i]
    if (x === undefined) return -1
    if (y === undefined) return 1
    if (x === y) continue
    const nx = /^\d+$/.test(x) ? Number(x) : null
    const ny = /^\d+$/.test(y) ? Number(y) : null
    if (nx !== null && ny !== null) return nx > ny ? 1 : -1
    if (nx !== null) return -1
    if (ny !== null) return 1
    return x > y ? 1 : -1
  }
  return 0
}

export function isNewerVersion(latest: string, current: string): boolean {
  const compared = compareVersions(latest, current)
  return compared !== null && compared > 0
}

/** Read the installed plugin's version without a JSON-import build step. */
export function currentPluginVersion(): string {
  try {
    const raw = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version?: unknown }
    if (typeof raw.version === 'string' && raw.version !== '') return normalizeVersion(raw.version)
  } catch {
    // Fall through to the explicit unknown marker.
  }
  return 'unknown'
}

async function fetchJson(fetcher: Fetcher, url: string, accept: string, timeoutMs: number): Promise<unknown> {
  const response = await fetcher(url, {
    headers: { 'user-agent': 'dsh-token-panel-update-check', accept },
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

type Fetcher = (input: string, init?: RequestInit) => Promise<Response>

/**
 * GitHub Releases is the primary source; raw package.json on master is a
 * fallback for API rate limits or an API outage. No data is sent upstream.
 */
export async function fetchLatestUpdateInfo(fetcher: Fetcher = fetch as Fetcher): Promise<{
  readonly latestVersion: string
  readonly releaseUrl: string
  readonly publishedAt?: string
  readonly source: UpdateCheckResult['source']
}> {
  let firstError: unknown
  try {
    const raw = await fetchJson(fetcher, RELEASE_URL, 'application/vnd.github+json', 8000)
    if (raw === null || typeof raw !== 'object') throw new Error('invalid release response')
    const release = raw as { tag_name?: unknown; html_url?: unknown; published_at?: unknown; draft?: unknown; prerelease?: unknown }
    if (release.draft === true || release.prerelease === true) throw new Error('invalid latest release')
    if (typeof release.tag_name !== 'string' || parseVersion(release.tag_name) === null) throw new Error('release tag missing')
    return {
      latestVersion: normalizeVersion(release.tag_name),
      releaseUrl: typeof release.html_url === 'string' && release.html_url !== '' ? release.html_url : RELEASES_URL,
      ...(typeof release.published_at === 'string' ? { publishedAt: release.published_at } : {}),
      source: 'github-release',
    }
  } catch (error) {
    firstError = error
  }
  try {
    const raw = await fetchJson(fetcher, PACKAGE_URL, 'application/json', 8000)
    if (raw === null || typeof raw !== 'object') throw new Error('invalid package.json response')
    const version = (raw as { version?: unknown }).version
    if (typeof version !== 'string' || parseVersion(version) === null) throw new Error('package version missing')
    return { latestVersion: normalizeVersion(version), releaseUrl: RELEASES_URL, source: 'package-json' }
  } catch {
    throw firstError instanceof Error ? firstError : new Error('update check failed')
  }
}

/** Compare the running package version with the latest public version. */
export async function checkForUpdate(currentVersion: string, fetcher?: Fetcher): Promise<UpdateCheckResult> {
  const latest = await fetchLatestUpdateInfo(fetcher)
  return {
    currentVersion: normalizeVersion(currentVersion),
    latestVersion: latest.latestVersion,
    updateAvailable: isNewerVersion(latest.latestVersion, currentVersion),
    releaseUrl: latest.releaseUrl,
    ...(latest.publishedAt !== undefined ? { publishedAt: latest.publishedAt } : {}),
    source: latest.source,
    checkedAt: Date.now(),
  }
}
