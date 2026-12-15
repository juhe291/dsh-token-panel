# Changelog

This file records user-visible changes to dsh-token-panel. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

[中文版](CHANGELOG.md) ｜ **English**

## [0.5.0] - 2026-12-15

### Added

- **Update check**: DSH Settings now has a "Check for updates" button calling `/plugins/dsh-token-panel/update?force=1`, checking the latest GitHub Releases tag (prerelease-aware version comparison) and showing "Up to date" or "New version vX.Y.Z + Release page". Results are cached for ten minutes; when the Releases API is rate-limited/unavailable it falls back to raw `package.json` on master. Network work happens only on click (never polled) and no local data is sent upstream. New `update-check.test.mjs` covers version ordering, available/up-to-date states and the API-failure fallback.
- **Liquid glass UI upgrade**: the panel, pill, hint bubbles, long-press menu and toast now share layered glass — near-clear glass — 4% tint + 1.2px blur, with a rounded-rect SDF displacement map at the edge (up to 38px on the panel, 16px on the pill) while the centre stays clear; hovering adds a small low-alpha pointer halo and an 88px local distortion lens (up to 18px), both disappearing when the pointer leaves; separate dark-theme tuning. Panel radius is now 24px and the new API/local balance rows inherit the same glass edge. DSH Settings has a **Glass effect** switch: **Liquid glass / Frosted** — saved in browser localStorage and broadcast to the HUD instantly; Frosted restores the original quieter frosted look in both light and dark themes.
- **Balance fixed**: the stats view now has a read-only **API balance** row (from `/balance`, refresh button; `?refresh=1` bypasses the 5-minute cache) and a separate editable **local balance**. When no manual baseline is set it falls back to the API value; setting a baseline no longer hides the API value, and a "Use API balance" button clears it. A baseline from the old cost basis is discarded and the API balance is shown again. Verified `fetchBalance` against the real API key, including DSH 0.3's async `credentials.resolve()` returning `{ value }`.
- **DSH 0.3 loading fix**: `peerDependencies` now accept `^0.3.0-rc.2` (while keeping the 0.1.x range); `sessionQuery` / `sessionPersistence` were added to `inject`, and ledger preload checks whether the services are ready instead of permanently falling back to the legacy `usage-*.jsonl` view. Verified on the packaged DSH 0.3 web host: the snapshot recovered 3020 settlements and ¥60.94 total, and the balance route returned `available:true`.
- **Native DeepSeek search billing**: inside the `web.search` AsyncLocalStorage scope the plugin observes the `usage` of only `POST https://api.deepseek.com/anthropic/v1/messages` responses, prices it with the search's actual model and request start time through the frozen ledger (`search-usage.jsonl`). When usage cannot be read it records a daily coverage gap (`search-coverage.json`, 90 days) instead of inventing tokens. New `searchEstimateCny` (default 0): only gaps are estimated per call and included in day/month costs; the stats view shows exact calls/cost, estimated calls/cost and uncovered calls separately. Capture uses a `web.search` wrapper plus a narrow `fetch` `response.json()` wrapper; it changes neither requests nor return values, reads no search text or credentials, and restores both hooks on unload.
- **Event-sourced billing at the official schedule's effective time**: costs now come from each provider-reported usage on the DSH session event log, priced with the request's actual routed model (`message.source.model`) and its own timestamp — model switches, retries/replacements and historical rate changes are no longer flattened to "today's rate". Based on the DSH community billing plugins we also bill **`compaction/summary` calls** (not part of the host `tokenUsage` projection), use **`step/start` as the request-time pricing anchor** (falling back to usage time for old logs), and exclude fork-inherited seed usage. The built-in official table now includes the 2026-08-17 peak/off-peak revision, the **2026-09-10 12:00 Flash price cut** (peak `0.04 / 2 / 8`, off-peak `0.02 / 1 / 4` CNY per 1M tokens; Pro unchanged), and aliases such as `deepseek-flash` and `deepseek-v4.1-flash-expires-on-0910`. Peak is now correctly limited to **Beijing Mon–Fri excluding Chinese statutory holidays 9-12 / 14-18** (weekends and holidays are off-peak all day). `modelPrices` defaults to `{}` and is now only an optional custom override. Also fixed the official balance endpoint: DSH 0.3's `credentials.resolve()` is async and returns `{ value }`, not a sync `{ secret }`. **Unpriced models follow the community convention**: the global fallback rates are removed (the legacy `pricePerM*`/`pricePeak*`/`priceOffpeak*` fields are accepted but ignored); a model without an official or custom price is counted but never billed as Flash — its cost shows "unpriced" (mixed totals show `¥x.xx+`), and snapshots/stats carry `unpricedModels`.
- **Provider-aware pricing**: official rates apply only to `deepseek-official` / `deepseek-account`; the same model id through a third-party relay is unpriced. Custom `modelPrices` supports a higher-priority `provider:model` key.
- **Auxiliary LLM calls billed**: an `llm/stream` listener captures purpose-tagged calls (`session-title` / `auto-review` / `timeline-report`) and stores them in the plugin-owned `aux-usage.jsonl` (never appending a non-ignorable custom event to the session log, which DSH 0.3 cold readers reject); `compaction` is skipped (covered by `compaction/summary`).
- **Frozen history**: the first price for each settlement is frozen in `price-ledger.json`; later `modelPrices` edits affect new calls only. Explicit reprice: `POST /plugins/dsh-token-panel/reprice?confirm=1` (backs up `price-ledger.before-reprice-*.json` first).
- **Consistent session view**: session rows now use ledger usage (including `compaction/summary` and auxiliary calls), so historic sessions show usage and cost too. The saved balance baseline carries a cost-basis version; an old baseline is discarded and the API balance is shown again.
- **Performance**: the ledger folds only newly appended events (streaming no longer rescans the full ~17k-event log on every poll); cold-session preload uses 4 concurrent readers plus a `ledger-cache.json` cold-ledger cache validated against the session-persistence revision (a cache hit skips `readSession`; a changed revision re-reads the log). The host is split into `types.ts` / `service.ts` / `http.ts` and the client into `types.ts` / `format.ts` / `Sparkline.tsx` / `StatsView.tsx` / `SessionRow.tsx` (`TokenHud.tsx` ≈ 1000 lines).
- **Paste-to-send images**: Ctrl+V an image anywhere in the page — it is saved locally and sent to the current conversation as a text message carrying the file path, so text-only models can "see" images (paired with a vision skill such as modlens to read them); bypasses the attachment gate and the adapter's image-block dropping

## [0.4.7] - 2026-08-15

### Fixed

- **Misleading live footer "TOTAL · OUT"**: TOTAL showed current context pressure (k scale) next to cumulative output (M scale), so OUT > TOTAL looked like a bug; it now shows the **cumulative total** (same definition as the stats view's cumulative), so TOTAL ≥ OUT always, relabeled "Cumulative · Output"
- **Price badge color**: the peak badge switched from amber to **red** (expensive = red); off-peak stays **green** (cheap = green); flat stays neutral grey — readable at a glance

### Added

- **One-command uninstall script**: the package ships `scripts/uninstall.mjs` — a freshly published plugin (under the ~24h supply-chain minimum release age) can make `dsh plugin remove` fail its lockfile verification; this script calls pnpm directly (bypassing that check) and removes the `dsh.profile.bundles` entry, uninstalling in one command

### Docs

- Install docs now use an **exact version** (`dsh-token-panel@0.4.7`, bumped on each new release) — `@latest` can be derailed by the supply-chain age gate while a release is under ~24h old and resolve to an older version; plus troubleshooting for "installed an old version", a missing `dsh` command, and the full one-command uninstall flow (install/uninstall steps verified by hand)

## [0.4.6] - 2026-08-15

### Added

- **"Hide HUD" in the long-press menu**: the position menu (long-press the pill or panel header) gains a "Hide HUD" item — click it and the whole panel (pill included) disappears immediately and stays hidden; restore by turning the `hidden` switch off in DSH settings (or setting it back to `false`)
- **DSH settings toggle**: a visual "hidden" switch on the settings page (Plugins → token-panel), no config file editing needed

## [0.4.5] - 2026-08-15

### Added

- **Hide-the-HUD setting**: new `hidden` config option (DSH settings / `cordis.patch.yml`) — set to `true` and the whole HUD (including the bottom-right pill) stops rendering; flip back to `false` to restore. No need to uninstall when you just don't want to see the panel

## [0.4.4] - 2026-08-15

### Fixed

- **Tool-call crash** (`Cannot read properties of undefined (reading 'prepare')`): DSH-internal packages (`@deepseek-ai/*`, `cordis`, `schemastery`, `react`, …) moved from `dependencies` to `peerDependencies`, so pnpm no longer installs a second copy of DSH internals — the duplicate copy broke the `TOOL_RUNTIME_SCHEDULER` Symbol identity and crashed every tool call in the host agent loop

## [0.4.3] - 2026-08-15

### Added

- **Time scrubber (live)**: a slim bar under the live trend curve — drag left to look back through the history buffer at how the curve looked earlier (window size follows 2m / 5m / 15m); peak rate, latest-value pill and hover bubbles follow the panned window
- **Time scrubber (stats)**: the same bar under the daily / monthly curves — shows the most recent 14 days / 6 months by default, drag to pan to earlier periods

### Fixed

- **Overlapping live time ticks** (2m / 5m / 15m): idle gaps made the last two time labels squeeze together; live ticks now sit at even time positions

## [0.4.2] - 2026-08-15

### Changed

- The cost display fixes recorded under 0.4.1 (sub-cent `¥0.001` display, thousands separators) are **actually shipped to npm in this release** — the npm 0.4.1 tarball predates them
- README install notes: npm install needs no build; Git / local installs require Node ≥ 22.5

## [0.4.1] - 2026-08-15

### Changed

- Publishing now uses **Trusted Publisher (OpenID Connect)**: triggered from `v*` tags, publishes with **provenance signatures**, no local token needed

### Fixed

- **Broken `¥0.1分` display for sub-cent costs**: amounts below ¥0.01 now render as `¥0.001` in both languages instead of mixing the ¥ symbol with the fen unit
- **Large-amount readability**: costs ≥ ¥1 now show thousands separators (e.g. `¥12,345.67`) while keeping cent precision; `¥0` renders as `¥0.00`

## [0.4.0] - 2026-08-15

### Added

- **Hover bubble on stats curves**: each plotted point on the daily / monthly curves has a small hit disc — hovering pops a bubble with that point's token value; the current day / month is skipped (its floating value pill already labels it)
- **Steam-style follow tooltip (live)**: move the pointer anywhere over a live trend curve and a bubble snaps to the nearest sample and follows the pointer, showing the token value at that spot, with a faint vertical guide line

### Changed

- **Frosted glass surfaces**: the panel and the collapsed pill are now translucent frosted glass (pill most transparent, panel one step less), consistent across light / dark themes; dark mode uses black drop shadows, dimmed borders and subdued glows instead of light halos
- Sparkline area fill dimmed in dark mode (32% → 13%) so the curve reads as ink, not neon

### Fixed

- **Invisible white bubble text**: the bubble value color now uses `label-secondary` (the previous `label-primary-foreground` is the white foreground meant for the blue pill and vanished on the light bubble)
- **Dark mode bright edges / washed-out gray**: panel shadow switched from light tokens to black, borders dimmed, status-dot glow toned down, panel surface darkened

## [0.3.0] - 2026-08-14

### Added

- **Per-model pricing**: session rows and daily/monthly stats bill each session at the price table of the model it actually used (v4-flash / v4-pro, etc.), so sessions that switched models are no longer billed entirely at one rate
- **auto price mode**: uses the flat legacy rates until 2026-08-17 00:00 Beijing time, then automatically switches to DeepSeek's official peak/off-peak schedule (peak 9-12 / 14-18); the footer badge shows "flat / peak / off-peak rate" accordingly — no config change needed

### Changed

- Footer redesigned into three columns: status + price mode ｜ current cost ｜ date + time (rearranges the "current cost" introduced in 0.2.2)
- Stats view simplified: dropped the "Summary" and "Trend" headings, cumulative total label enlarged into a single line (follow-up to the 0.2.2 layout rework)
- Curve Y axis reworked: unit label always visible, compact ticks (1B/500M), current-value pill floats next to the latest point — large values no longer overlap
- Stats and live views aligned to identical heights; footer current cost unified with stats figures

### Fixed

- **Invisible budget progress bar** (regression from 0.2.2): referenced nonexistent theme tokens (`state-success` etc.); replaced with the theme's real suffixed variables — green progress/cost/badges all render again
- **Stats view crash** (regression from 0.2.2): React Hooks order violation made the panel disappear when switching to stats
- **Overestimated session cost**: sessions mixing models were billed entirely at the current model's rate (fixed by per-model pricing)
- Extra whitespace and grey scrollbar strip from the stats view's double container (leftover from the 0.2.2 layout rework)

## [0.2.2] - 2026-08-14

### Added

- **Editable budget & balance**: click values in the stats view to edit inline (Enter saves / Esc cancels) with a hover hint; the balance decreases locally with estimated token consumption (baseline method, persists across reloads), falling back to the API balance when unset
- **Current cost in the footer**: cumulative estimated cost shown bottom-right of the panel
- **Peak rate readout**: peak consumption rate (t/s) shown above the live trend curve

### Changed

- **UI layout rework**: enlarged section captions (13px) separating 实时趋势 / 会话 / 汇总 / 趋势 / 按日, big-number hierarchy + segmented controls, keeping the tech feel (mono font / glow accents)
- Session list shows only the current session by default; "Show all" reveals the rest
- Daily / monthly detail lists collapsed by default (0 rows), expand on demand

### Fixed

- Removed the stats view's old flat layout and border lines (whitespace sections instead)

## [0.2.1] - 2026-08-14

### Fixed

- Session-row and account-balance hover hints now auto-fade (fade in ~1.5s then fade out on their own, never lingering while hovered); native browser tooltips removed

## [0.2.0] - 2026-08-14

### Added

- **Per-session cost (¥)**: every live row shows a green estimated cost — see what the current conversation costs at a glance
- **Panel drag system**:
  - Drag the pill or the panel header to move; position remembered across reloads
  - May drag past screen edges (any side), but a grabbable header strip always stays visible
  - Pointer capture + 4px threshold: fast drags never drop, single clicks never misfire
- **Long-press position menu** (hold 0.6s):
  - Back to default (icon and label follow the saved default)
  - "Position" submenu: top-left / top-right / bottom-left / bottom-right presets (snapped with the panel's real size)
  - **Custom position**: pick it, drag anywhere, release to save as the new default
  - SVG stroke icons matching the DSH design language
- **Y-axis ticks**: every curve gets value labels and faint gridlines
- **Auto-scaling Y axis**: 1/2/2.5/5×10ⁿ rounding with hysteresis (rises immediately, falls lazily), zero when idle
- **Current-value indicator**: dashed leader with a live value pill at the latest point
- **Peak/off-peak pricing mode**: `priceMode: peak-offpeak` switches prices by Beijing time
- **TPS readout**: generation speed (t/s) on the pill and the footer
- **Account balance**: the stats view auto-fetches the DeepSeek balance (5-min cache)
- **Monthly budget**: a `budgetMonthly` config shows a progress bar that turns red over budget
- **Historic-session persistence**: the session registry is saved to disk — "Show all" survives restarts

### Changed

- Closing with ✕ no longer resets the position (use the long-press menu to go back)
- Stats view "Daily / Monthly" lists every date and month

### Fixed

- Curves drop to zero when idle (consumption deltas instead of a held pressure line)
- Time ticks no longer clipped by the SVG edge (adaptive anchors + bottom band)
- Fractional ticks keep one decimal (0.5 no longer shows as 1)
- Stats view refreshes immediately on switch
- Drag vs click vs long-press gesture conflicts (click not opening, needing two clicks after a drag, etc.)
- Preset corners sat too high (now computed from the real panel size)
- Panel could not be grabbed back after dragging off-screen (handle stays visible)
- Single click opens the panel (pointer-capture timing fix)

## [0.1.0] - 2026-08-14

### Added

- First release: live view (session pressure / cumulative / details / curves), stats view (daily / monthly / durable logs), DeepSeek official-rate cost estimates, bilingual zh/en UI
