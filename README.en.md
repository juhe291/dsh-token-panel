<div align="center">

# dsh-token-panel

[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.5.0-blue?style=flat-square)](https://github.com/juhe291/dsh-token-panel/releases)
[![Platform](https://img.shields.io/badge/platform-web-cyan?style=flat-square)](https://github.com/juhe291/dsh-token-panel)
[![Topic: dsh-plugin](https://img.shields.io/badge/topic-dsh--plugin-8A2BE2?style=flat-square)](https://github.com/topics/dsh-plugin)

**Real-time token consumption HUD for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — live session pressure, per-session cost, history curves, and per-day/per-month statistics, in a draggable corner dashboard that follows your current conversation.**

🌐 [**中文**](README.md) ｜ **English**

</div>

## ✨ Highlights

| 💰 **Per-model pricing** | flash / pro each billed at official rates — sessions that switch models stay accurate |
|---|---|
| 🧾 **Event-ledger billing** | reads each provider usage's model, provider and request time; includes `compaction/summary` and auxiliary LLM calls; historical amounts are frozen so price edits only affect new usage |
| 🔍 **Native search billing** | captures real usage from the official DeepSeek search response; unobserved calls become daily coverage gaps, with optional per-call `searchEstimateCny` estimates shown separately |
| ⏱️ **Auto official schedule** | prices each usage settlement at its own instant with the official DeepSeek table (8/17 peak/off-peak revision, 9/10 Flash price cut, weekday/weekend/holiday rules) — no config change |
| 🫧 **Hover to inspect values** | Steam-style follow bubble on live curves, per-point hover bubble on stats curves |
| 🧊 **Liquid glass panel** | near-clear (4% tint, 1.2px blur) with a rounded-rect SDF displacement lens at the edge (up to 38px); hovering shows a smaller pointer halo and an 88px local distortion lens, both fading out on leave; unified light/dark treatment, pill included. Switch back to ordinary frosted glass in DSH Settings |
| 🔄 **Update check** | one-click check for the latest GitHub release from DSH Settings, with a link to the release page (10-minute cache; falls back to raw package.json when the API is unavailable) |
| 🎛️ **Time scrubber** | look back through live history, pan stats to earlier periods |
| ✏️ **Click-to-edit budget / balance** | inline editing in the stats view; balance decreases locally with token consumption |
| 🖱️ **Drag + long-press menu** | four corner presets + custom default position, remembered across reloads |
| 📊 **Durable daily / monthly stats** | JSONL logs on disk, survive restarts, get richer over time |

<p align="center">
  <img src="assets/hero.png" alt="dsh-token-panel cover" width="100%">
</p>

> 📷 The two panels in the cover are **real UI screenshots** (left: live view; right: stats view).

---

## Installation

### From npm

```sh
dsh plugin --profile web add dsh-token-panel@0.5.0
```

The npm package ships the built `lib/` artifacts — **no local build needed**. Use the **current latest version** in the command (bump it on each new release, see [Publishing a release](#publishing-a-release)).

> ⚠️ **Why an exact version?** A freshly published release (under the ~24h supply-chain minimum release age) can make pnpm's `@latest` resolution fall back to an older version; an explicit version always installs the newest fixed release. Once the package is older than the policy cutoff, `@latest` becomes reliable.

> ⚠️ **Got an old version?** Reinstall with the exact version above and confirm `npm view dsh-token-panel dist-tags.latest` reports the newest release.

### From GitHub

```sh
dsh plugin --profile web add github:juhe291/dsh-token-panel
```

### From a local path

```sh
dsh plugin --profile web add C:\path\to\dsh-token-panel
```

**Restart the profile**, then refresh the browser — the TOKEN pill appears bottom-right.

> ⚠️ **pnpm ≥ 10 blocks Git build scripts**: if the first install fails with `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`, add the `allowBuilds` entry printed in the error to the `pnpm-workspace.yaml` in your profile directory, then re-run the install command. This package ships a `prepare` build script **and** committed `lib/` artifacts, so it works with or without allowlisted builds.

> ⚠️ **Git / local installs need Node ≥ 22.5**: source installs run the `prepare` build (pnpm 11.7 is pinned via the `packageManager` field and uses `node:sqlite`), so Node 20 fails to build. Prefer the npm install — no build required.

> ⚠️ **`dsh` not recognized**: `dsh` is the DSH CLI. If your shell says the command is not found, install it globally first (`npm install -g @deepseek-ai/dsh`), then open a new terminal and re-run the commands above.

### Uninstall

```sh
dsh plugin --profile web remove dsh-token-panel
```

> 💡 **One-command fallback**: a freshly published plugin (under the ~24h supply-chain minimum release age) can make `dsh plugin remove` fail its lockfile verification. The package ships a one-command uninstaller that calls pnpm directly (bypassing that check) and cleans the bundle registration:
> ```sh
> node ~/.dsh/profiles/web/node_modules/dsh-token-panel/scripts/uninstall.mjs
> ```
> Restart the profile afterwards. Once the package is older than the policy cutoff (~24h), `dsh plugin remove` works normally again.

---

## Usage

### Panel interactions (three gestures, zero conflicts)

1. **Click the pill** to open the panel (pill shows pressure + ≈cumulative + TPS)
2. **Drag** the pill or the panel header to move — you may drag the panel **past the screen edges** (any side), but a grabbable header strip always stays visible; the position is remembered across reloads
3. **Long-press 0.6s** (pill or panel header) opens the position menu:

```
┌──────────────────────┐
│ ⌟ Bottom-right        │ ← icon/text follow the saved default
│ ✛ Position ▸          │
│ Cancel                │
└──────────────────────┘
   Position submenu:
   ├ ⌜ Top-left / ⌝ Top-right / ⌞ Bottom-left / ⌟ Bottom-right  ← presets
   └ ✛ Custom position…                                         ← drag & release to save
```

- **Back to default**: the first item's icon and label follow the saved default ("Back to default · Top-right", "Back to custom position")
- **Corner presets**: click to move there AND save as the default (uses the actual panel size, so bottom corners truly touch the edge)
- **Custom position**: choose it, then drag the panel anywhere and release — saved as the new default, used on every page load
- **✕** closes the panel without moving it (use the long-press menu to reset)

### Live view

- Session rows: **bold number = current context pressure** (k scale); grey `≈` = cumulative usage (M scale, incl. cache reads); **green `¥` = that session's estimated cost** (priced by the model the session actually used)
- Click a row for details (input / output / cache read / cache write, pressure / projected / capacity, cost, context-usage bar) and its consumption curve
- Curves: **auto-scaling Y axis** (1/2/2.5/5×10ⁿ rounding with hysteresis, zero when idle, unit label always visible) + gridlines + a dashed leader with a floating value pill at the latest point + time ticks on X; hover anywhere over the curve and a **follow bubble** shows the token value at that spot (Steam-download style)
- A **time scrubber** under the curve: drag left to look back through the history buffer at earlier windows (size follows 2m / 5m / 15m); peak rate and the latest value follow the panned window
- Peak consumption rate (t/s) above the curve; 2m / 5m / 15m window switching
- The panel follows the conversation you are viewing; "Show all" reveals historic sessions (survive restarts)

### Stats view

- **Cumulative consumption** headline in one line (total tokens + ≈¥ cost)
- **Read-only API balance + editable local balance**: the stats view has an **API balance** row from `/balance` (DSH 0.3 async credentials + `{ value }`) with a refresh button. The **local balance** is click-to-edit (Enter saves / Esc cancels), decreases locally by estimated token cost, and can be cleared with "Use API balance". A saved baseline from the old basis is discarded and the API balance is shown again
- **Daily / Monthly** switch: trend curve + detail list (collapsed by default, "Expand all" to see everything); hovering a plotted point pops a bubble with that day's / month's token value (the current day / month is skipped — its label is already shown); a **time scrubber** under the curve pans to earlier periods (defaults to the most recent 14 days / 6 months)
- Usage is persisted as an event ledger (daily JSONL deltas + frozen `price-ledger.json` + cold-session `ledger-cache.json`) and survives restarts

### DSH Settings

- **Hide HUD**: hides the entire panel (pill included)
- **Glass effect**: `Liquid glass` (default — near-clear with an SDF edge lens and pointer local distortion) / `Frosted` (quieter, cheaper to render) — switches immediately and is saved in this browser
- **Check for updates**: compares the installed version with the latest GitHub Releases tag (semver, prerelease-aware), shows the release page link when newer, cached for 10 minutes

---

## Overview

A compact pill in the bottom-right corner shows the total token pressure in real time. Click it to expand a dashboard with two switchable views — **Live** and **Stats** — styled with DSH design tokens (auto light/dark adaptation). The panel **follows your current conversation**: when you open a different chat, the panel shows that session; empty and historic sessions stay hidden behind a "Show all" toggle.

### 🟢 Live View

| Feature | Description |
|---|---|
| Session list | One row per session: **title + current context pressure + cumulative usage + session cost**; titles come from the DSH session-title service |
| Session details | Click a row: input / output / cache-read / cache-write, pressure / projected / capacity, estimated cost, context-usage progress bar (turns red above 85%) |
| Live curves | Per-session SVG area chart with auto-scaling Y axis (1/2/2.5/5×10ⁿ rounding + hysteresis, zero when idle, unit label always visible), gridlines, dashed leader with floating value pill, and **2m / 5m / 15m** range switching; hovering anywhere over the curve shows a follow bubble with the token value (Steam style); a **time scrubber** below looks back through the history buffer |
| Peak rate | Peak consumption rate (t/s) shown above the curve |
| Follows current session | Only the open conversation is shown by default; historic sessions collapse behind "Show all" (survive restarts) |
| Empty-session filter | Fresh conversations with 0 tokens are hidden entirely |
| TPS | Generation speed (t/s) shown on the pill and the footer |

### 📊 Stats View

| Feature | Description |
|---|---|
| Daily / Monthly | Independent switch: trend curve + detail list (collapsed by default, "Expand all" to see every day / month) |
| Trend curves | SVG curves over days / months with M/D date ticks and Y-axis labels; hovering a plotted point pops a bubble with that day's / month's token value; a **time scrubber** below pans to earlier periods (defaults to the most recent 14 days / 6 months) |
| Cumulative total | One-line headline: total tokens consumed plus the ≈¥ estimated cost |
| Budget & balance | Budget / local balance are **click-to-edit** (Enter saves / Esc cancels); budget shows used-this-month / total with a progress bar (red over budget). The API balance is shown separately (read-only, refreshable); the local balance decreases by estimated token cost and can be reset to use the API balance |
| Durable | Event ledger + frozen amounts + cold-session cache on disk — **survives restarts** |

> ⚠️ **Number scale note**: the stats view's "Daily / Monthly" figures are **cumulative historical consumption** (input + output + **cache reads** summed); cache reads usually dominate, so a single day can reach hundreds of millions of tokens (displayed with the M suffix). The live view, by contrast, shows **current context pressure** (tokens in context right now, typically tens of thousands — k suffix). **These are two different quantities**; seeing "live 400k / stats 100M" is expected, not a bug. The `≈` number on a session row is that session's cumulative consumption, and the `¥` figure is its estimated cost — both matching the stats-view scale.

### 💰 Cost Estimation

- **Per-request pricing**: the host reads every provider-reported `usage` from the DSH session events — `assistant/message`, usage in `assistant/attempt`, and **`compaction/summary` calls** (which are not part of the `tokenUsage` projection) — and prices it with the request's **routed model** (`message.source.model`) at its **`step/start` request time**; sessions that switch models, peak/off-peak boundaries, price cuts and fork-seed deduplication are all handled at the time each request happened (history is never re-priced at today's rate)
- **Built-in official DeepSeek tables (CNY / 1M tokens)**: `deepseek-flash` / `deepseek-v4-flash` (including vision/beta aliases) and `deepseek-v4-pro`, with cache hit / cache miss / output billed separately; the 2026-08-17 peak/off-peak revision, the 2026-09-10 12:00 Flash price cut and retired-model aliases are built in
- **Provider + model matching**: official prices apply only to `deepseek-official` / `deepseek-account`; the same model through a third-party relay is unpriced. Custom `modelPrices` may use a `provider:model` key (higher priority than a bare `model` key)
- **Auxiliary calls included**: an `llm/stream` listener captures purpose-tagged non-conversation calls (`session-title` / `auto-review` / `timeline-report`, ...) and stores their usage in the plugin-owned `aux-usage.jsonl` (never mutating the session log). `compaction` is skipped (already covered by `compaction/summary`)
- **Frozen historical amounts**: each settlement's amount is stored in `price-ledger.json` when first priced; later `modelPrices` edits affect only new calls. Explicit reprice: `POST /plugins/dsh-token-panel/reprice?confirm=1` (backs up `price-ledger.before-reprice-<timestamp>.json` first)
- **Peak windows**: Beijing time Monday–Friday (excluding Chinese statutory holidays) 09:00–12:00 and 14:00–18:00; everything else — including all of weekends and statutory holidays — is off-peak. Calculations use fixed UTC boundaries, independent of the display timezone
- **auto price mode** (default): no manual switching — each usage settlement is priced with the official schedule effective at its own instant; the footer badge still shows "flat rate / peak rate / off-peak rate"
- `modelPrices` is now an **optional custom override** (an explicit entry overrides the official table); **models with no matching price are never billed as Flash** — their tokens are still counted and their cost shows as "unpriced" (or a `+` for a mixed total). There is no global fallback price anymore
- Display-only estimates — the provider dashboard is authoritative.

---

## Configuration

In your profile's `cordis.patch.yml` (or the plugin section of `settings.yaml`):

```yaml
- id: token-panel
  name: dsh-token-panel
  config:
    pollInterval: 1500          # live poll interval (ms)
    priceMode: auto             # auto = official schedule at each usage instant (historical revisions included); flat / peak-offpeak pin the legacy manual tables
    # Optional custom per-model overrides (CNY / 1M tokens, three tiers). Omit
    # to use the built-in official schedule; do NOT repeat the official table
    # here or it will shadow the time-aware official rates.
    # Models with neither an official nor a custom rate show as "unpriced"
    # (tokens still counted, cost excluded).
    # modelPrices:
    #   some-model:
    #     flat:    { hit: 0, miss: 0, output: 0 }
    #     peak:    { hit: 0, miss: 0, output: 0 }
    #     offpeak: { hit: 0, miss: 0, output: 0 }
    budgetMonthly: 0            # monthly budget (CNY); 0 disables (or click the value in the stats view to set it)
    # searchEstimateCny: 0.02    # optional per-call estimate for search usage we could not observe; 0 = gaps only
    # dataDir: ~/.dsh/cache/dsh-token-panel   # durable log directory (optional)
```

| Key | Default | Description |
|---|---|---|
| `pollInterval` | `1500` | Browser live-poll interval (ms) |
| `priceMode` | `auto` | Pricing mode: `auto` prices each usage at the official schedule effective at that instant (8/17 and 9/10 revisions, holidays included); `flat` / `peak-offpeak` pin the manual mode |
| `pricePerM*` / `pricePeak*` / `priceOffpeak*` | deprecated | Kept only for config compatibility; ignored. Unknown models have no fallback price |
| `modelPrices` | `{}` | Optional custom overrides (flat / peak / off-peak tiers); keys may be `model` or a higher-priority `provider:model` (e.g. `openrouter:deepseek-v4-flash`) |
| `budgetMonthly` | `0` | Monthly budget (CNY); >0 shows a budget bar, or click the value in the stats view to set it directly |
| `searchEstimateCny` | `0` | Fallback estimate per native DeepSeek search whose real usage was not observed (CNY/call). Captured searches always use their exact usage and are never double-counted; 0 = no estimate, only report the coverage gap |
| `hidden` | `false` | `true` hides the entire HUD (pill + panel); also reachable via the long-press menu "Hide HUD" and a visual switch in DSH settings — no config editing needed |
| `dataDir` | `~/.dsh/cache/dsh-token-panel` | Durable usage-log directory |

> Built-in official table: flat rates before 2026-08-17, peak/off-peak from 8/17, and the Flash price cut at 2026-09-10 12:00 Beijing (Pro rates unchanged since 8/17). Peak is Monday–Friday (excluding Chinese statutory holidays) 09:00–12:00 and 14:00–18:00 Beijing. Use `modelPrices` for other models/providers.
> **Unpriced models**: a model with neither an official rate nor a `modelPrices` entry is never estimated at the Flash rate; its tokens still count and its cost shows "unpriced" (or `¥x.xx+` when the total mixes priced and unpriced usage).
> **Native DeepSeek search**: the plugin observes the official `/anthropic/v1/messages` response inside `web.search`; real usage is billed at that model's rate and the request time (`search-usage.jsonl`). If usage cannot be read it only records a coverage gap (`search-coverage.json`); setting `searchEstimateCny > 0` estimates those calls per call. The stats view shows exact / estimated / uncovered separately.

---

## Data Storage

Primary billing comes from per-request usage in DSH session events; the plugin data directory holds these files (plus the legacy `usage-*.jsonl` fallback):

```
~/.dsh/cache/dsh-token-panel/
├── usage-2026-08-14.jsonl   # daily usage logs (deltas: input/output/cache read/cache write/model)
├── state.json               # last-seen baselines (resume across restarts)
├── known-sessions.json      # session registry ("Show all" survives restarts)
├── price-ledger.json        # frozen amounts for priced settlements
├── ledger-cache.json        # cold-session ledger fold cache (validated by persistence revision)
├── aux-usage.jsonl          # auxiliary LLM usage (titles/reviews/etc.; outside session logs)
├── search-usage.jsonl       # exact native DeepSeek search usage
└── search-coverage.json     # daily count of searches with no observed usage (90 days)
```

Tracked buckets: uncached input, output, cache read, cache write, **model** (deltas). The first observation of a session writes a full baseline, then deltas follow. Stats now primarily price the DSH session events (provider usage, routed model and timestamp on each `assistant/message`); the `usage-*.jsonl` files remain as the fallback when `sessionQuery` is unavailable.

---

## How It Works

- **Host side** (`src/index.ts` entry / `types.ts` Config + shared types / `service.ts` core service / `http.ts` routes):
  - Aggregates `ctx.tokenMeter.measure()` (pressure/surface), `ctx.sessionProjections.snapshot()` (provider usage/capacity/breakdown), `ctx.sessionTitle.get()` (titles) and `ctx.credentials.resolve('DEEPSEEK_API_KEY')` (official balance)
  - Event ledger (`billing.ts`) folds provider usage from session events per request, priced by actual provider+model and the official schedule; `price-ledger.json` freezes historical amounts, `ledger-cache.json` accelerates cold sessions, and `aux-usage.jsonl` / `search-usage.jsonl` hold usage that never appears in the session log
  - Observes `llm/stream` (`auxiliary-usage.ts`) and `fetch` responses inside the `web.search` scope (`search-usage.ts`); never mutates session logs, never reads search text or credentials, and degrades to coverage gaps when capture fails
  - Serves HTTP routes: `/plugins/dsh-token-panel/snapshot` (live), `/stats` (event-ledger stats), `/balance` (official balance, 5-min cache), `/reprice` (explicit reprice, POST + confirm=1), `/update` (GitHub version check, 10-min cache) and `/image-paste`
  - Filters out empty sessions (0 tokens); legacy `usage-*.jsonl` is fallback only when `sessionQuery` is unavailable
- **Client side** (`src/client/`): `TokenHud.tsx` + `StatsView.tsx` / `Sparkline.tsx` / `SessionRow.tsx` + `cost.ts` / `format.ts`; body-portal corner panel, 1.5s live poll + 10s stats poll + 60s balance poll, SVG curves, DSH design-token theming, **en/zh locale** following the DSH language setting, current-session tracking via `ctx.sessions.list`; budget/balance/glass style stored in localStorage (click values to edit inline; glass style also switchable from DSH Settings)

---

## Development

```sh
pnpm install
pnpm build            # tsc host + tsc client + tsdown
pnpm verify           # artifact consistency (exports/patch/client bundle)
pnpm test             # 36 regression tests: pricing / ledger / auxiliary / search / update check
```

### Publishing a release

```sh
pnpm build && pnpm verify
git add -A
git commit -m "feat: ..."
git push
```

---

## FAQ

**Q: Why do the live and stats numbers differ?**
A: Live shows **current context pressure** (tens of thousands — k units); stats show **cumulative historical usage** including cache reads (hundreds of millions — M units). Two different metrics; the panel shows both (pressure + ≈cumulative).

**Q: How accurate is the cost estimate?**
A: It applies official DeepSeek rates by bucket (cache hit / uncached input / output billed separately, with per-model tables for v4-flash and v4-pro). Display-only — always verify against the [DeepSeek platform](https://platform.deepseek.com).

**Q: How is native DeepSeek search billed?**
A: Inside the `web.search` scope the plugin observes the real response `usage` from the official search request and prices it with the actual model and request time. When usage cannot be captured it records an "uncovered" call instead of inventing tokens; setting `searchEstimateCny > 0` enables per-call estimates, and the stats view shows exact / estimated / uncovered separately.

**Q: How do I know a new version is available?**
A: Open DSH Settings → Token Panel → Check for updates. It compares the installed version with the latest GitHub Releases tag and links to the release page when newer (cached for 10 minutes).

**Q: Do I need to change the config after a DeepSeek price revision or model rename?**
A: No. The default `priceMode: auto` applies the built-in official schedule at each usage's own timestamp (2026-08-17 peak/off-peak, the 2026-09-10 Flash price cut and model aliases are all covered). If DeepSeek announces another price, a plugin update can add it; `modelPrices` works as a temporary override meanwhile.

**Q: Why doesn't the balance match the official one?**
A: The stats view shows both: **API balance** is the read-only official figure fetched by `/balance` (the refresh button bypasses the 5-minute cache); **local balance** is the value you calibrated, decreasing locally by **estimated** cost (estimates may drift slightly from the official bill and exclude discounts/grants). Click "Use API balance" to clear the local baseline and fall back to the API balance.

**Q: Why is the curve only the last few minutes?**
A: Live curves are an in-memory rolling window (600 points ≈ 15 min) and reset on restart; the stats view's daily/monthly curves are backed by durable disk logs and persist.

**Q: Some sessions are missing from the panel.**
A: The panel follows your current conversation and hides empty (0-token) sessions. Historic sessions appear after clicking "Show all".

---

## License

[MIT](LICENSE) · Changelog: [CHANGELOG.en.md](CHANGELOG.en.md)

---

*Made with 🐋 for the DeepSeek Harness plugin ecosystem.*
