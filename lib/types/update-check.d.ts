/**
 * Lightweight update check against the plugin's public GitHub repository.
 * Network work is initiated only by a user click (or an explicit route call),
 * never by polling. Results are cached by the service for ten minutes.
 */
export interface UpdateCheckResult {
    readonly currentVersion: string;
    readonly latestVersion: string;
    readonly updateAvailable: boolean;
    readonly releaseUrl: string;
    readonly publishedAt?: string;
    readonly source: 'github-release' | 'package-json';
    readonly checkedAt: number;
}
/** Strip an optional leading `v`; invalid input is returned trimmed. */
export declare function normalizeVersion(value: string): string;
/** Semver-ish ordering: numeric core first, then prerelease identifiers. */
export declare function compareVersions(left: string, right: string): number | null;
export declare function isNewerVersion(latest: string, current: string): boolean;
/** Read the installed plugin's version without a JSON-import build step. */
export declare function currentPluginVersion(): string;
type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;
/**
 * GitHub Releases is the primary source; raw package.json on master is a
 * fallback for API rate limits or an API outage. No data is sent upstream.
 */
export declare function fetchLatestUpdateInfo(fetcher?: Fetcher): Promise<{
    readonly latestVersion: string;
    readonly releaseUrl: string;
    readonly publishedAt?: string;
    readonly source: UpdateCheckResult['source'];
}>;
/** Compare the running package version with the latest public version. */
export declare function checkForUpdate(currentVersion: string, fetcher?: Fetcher): Promise<UpdateCheckResult>;
export {};
