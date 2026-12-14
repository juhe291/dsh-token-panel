/**
 * TokenHud: the real-time token consumption dashboard.
 *
 * A compact panel pinned to the bottom-right of the viewport. Two views:
 *
 * - **实时 (live)**: polls the host snapshot route and renders per-session
 *   token usage with a live SVG history curve carrying real time ticks and
 *   a range switch (2m / 5m / 15m).
 * - **统计 (stats)**: polls the host stats route and renders per-day and
 *   per-month usage bars from durable JSONL logs.
 *
 * Colors follow the DSH design tokens, so the HUD matches the host theme
 * (light and dark) automatically.
 *
 * @module dsh-token-panel/client/hud
 */
import type { ObservableSnapshot, SessionListState } from '@deepseek-ai/dsh-client-runtime/client';
import type { Translate } from './types.ts';
/** DSH settings page section: a visual "hide the HUD" switch. It reads and
 *  writes the same localStorage flag as the long-press menu item, so both
 *  stay in sync and the HUD picks the change up within a poll tick. */
export declare function TokenPanelSettingsSection({ t }: {
    readonly t: Translate;
}): JSX.Element;
/** The top-level HUD: polling, view switching and layout. */
export declare function TokenHud({ t, sessionsList }: {
    readonly t: Translate;
    readonly sessionsList: ObservableSnapshot<SessionListState>;
}): JSX.Element | null;
