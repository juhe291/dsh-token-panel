import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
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
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import css from './TokenHud.module.css';
import { SessionRow } from "./SessionRow.js";
import { Sparkline, Scrubber } from "./Sparkline.js";
import { StatsView } from "./StatsView.js";
import { estimateStatCost, fill, formatCostWithUnpriced, } from "./cost.js";
import { formatNumber, formatDateShort, filterRange, toConsumption } from "./format.js";
/** Host routes. */
const SNAPSHOT_URL = '/plugins/dsh-token-panel/snapshot';
const STATS_URL = '/plugins/dsh-token-panel/stats';
const BALANCE_URL = '/plugins/dsh-token-panel/balance';
/** Poll cadence (ms); keep in sync with the host default. */
const POLL_MS = 1500;
/** Stats poll cadence (ms) — daily totals move slowly. */
const STATS_POLL_MS = 10_000;
/** Balance poll cadence (ms) — the host caches its own 5-min fetch. */
const BALANCE_POLL_MS = 60_000;
/** Version of the local cost basis a saved balance baseline belongs to.
 *  Bump when the pricing/ledger semantics change enough to invalidate old
 *  baselines (e.g. adding compaction calls or unpriced-model handling). */
const BALANCE_BASIS_VERSION = 2;
/** User-selectable HUD surface treatment; stored only in this browser. */
const GLASS_STORAGE_KEY = 'dsh-token-panel-glass';
const GLASS_CHANGE_EVENT = 'dsh-token-panel-glass-change';
function readGlassStyle() {
    try {
        return window.localStorage.getItem(GLASS_STORAGE_KEY) === 'frosted' ? 'frosted' : 'liquid';
    }
    catch {
        return 'liquid';
    }
}
/** Shared SVG lenses. The maps encode a rounded-rect SDF as R/G offsets so
 *  backdrop-filter bends the view mostly at the curved edge (like a thick
 *  glass bevel), leaving the centre clearer. Foreground text stays crisp. */
const GLASS_PANEL_LENS_ID = 'dsh-token-panel-liquid-lens';
const GLASS_CHIP_LENS_ID = 'dsh-token-panel-liquid-chip-lens';
const GLASS_POINTER_LENS_ID = 'dsh-token-panel-liquid-pointer-lens';
const PANEL_LENS = { width: 360, height: 280, radius: 24, edge: 44, shift: 38 };
const CHIP_LENS = { width: 200, height: 34, radius: 17, edge: 16, shift: 16 };
/** A tiny circular lens that follows the pointer inside the hover halo. */
const POINTER_LENS = { width: 64, height: 64, radius: 32, edge: 32, shift: 18 };
const lensMapCache = new Map();
function buildLensMap(spec) {
    const key = `${spec.width}x${spec.height}:${spec.radius}:${spec.edge}:${spec.shift}`;
    const cached = lensMapCache.get(key);
    if (cached !== undefined)
        return cached;
    try {
        const canvas = document.createElement('canvas');
        canvas.width = spec.width;
        canvas.height = spec.height;
        const ctx = canvas.getContext('2d');
        if (ctx === null)
            return null;
        const image = ctx.createImageData(spec.width, spec.height);
        const data = image.data;
        const halfW = spec.width / 2;
        const halfH = spec.height / 2;
        const radius = Math.min(spec.radius, halfW, halfH);
        const bx = halfW - radius;
        const by = halfH - radius;
        for (let y = 0; y < spec.height; y++) {
            for (let x = 0; x < spec.width; x++) {
                const px = x + 0.5 - halfW;
                const py = y + 0.5 - halfH;
                const qx = Math.abs(px) - bx;
                const qy = Math.abs(py) - by;
                const ox = Math.max(qx, 0);
                const oy = Math.max(qy, 0);
                const sd = Math.min(Math.max(qx, qy), 0) + Math.hypot(ox, oy) - radius;
                const depth = -sd;
                let dx = 0;
                let dy = 0;
                if (depth > 0 && depth < spec.edge) {
                    const t = 1 - depth / spec.edge;
                    const amount = Math.pow(t, 1.8) * spec.shift;
                    let gx = 0;
                    let gy = 0;
                    if (qx > 0 && qy > 0) {
                        const length = Math.hypot(qx, qy) || 1;
                        gx = Math.sign(px) * qx / length;
                        gy = Math.sign(py) * qy / length;
                    }
                    else if (qx > qy) {
                        gx = Math.sign(px);
                    }
                    else {
                        gy = Math.sign(py);
                    }
                    // Pull samples from closer to the centre at the edge: this is the
                    // lens/bevel bend; the centre of the surface stays undistorted.
                    dx = -gx * amount;
                    dy = -gy * amount;
                }
                const i = (y * spec.width + x) * 4;
                data[i] = Math.round(127.5 + (dx / spec.shift) * 127.5);
                data[i + 1] = Math.round(127.5 + (dy / spec.shift) * 127.5);
                data[i + 2] = 128;
                data[i + 3] = 255;
            }
        }
        ctx.putImageData(image, 0, 0);
        const url = canvas.toDataURL('image/png');
        lensMapCache.set(key, url);
        return url;
    }
    catch {
        return null;
    }
}
function GlassLensDefs() {
    const maps = useMemo(() => ({
        panel: buildLensMap(PANEL_LENS),
        chip: buildLensMap(CHIP_LENS),
        pointer: buildLensMap(POINTER_LENS),
    }), []);
    return (_jsx("svg", { className: css.glassDefs, width: "0", height: "0", "aria-hidden": "true", focusable: "false", children: _jsxs("defs", { children: [_jsxs("filter", { id: GLASS_PANEL_LENS_ID, x: "0", y: "0", width: "100%", height: "100%", colorInterpolationFilters: "sRGB", children: [maps.panel !== null && _jsx("feImage", { href: maps.panel, x: "0", y: "0", width: "100%", height: "100%", preserveAspectRatio: "none", result: "lens" }), _jsx("feDisplacementMap", { in: "SourceGraphic", in2: "lens", scale: PANEL_LENS.shift * 2, xChannelSelector: "R", yChannelSelector: "G" })] }), _jsxs("filter", { id: GLASS_CHIP_LENS_ID, x: "0", y: "0", width: "100%", height: "100%", colorInterpolationFilters: "sRGB", children: [maps.chip !== null && _jsx("feImage", { href: maps.chip, x: "0", y: "0", width: "100%", height: "100%", preserveAspectRatio: "none", result: "lens" }), _jsx("feDisplacementMap", { in: "SourceGraphic", in2: "lens", scale: CHIP_LENS.shift * 2, xChannelSelector: "R", yChannelSelector: "G" })] }), _jsxs("filter", { id: GLASS_POINTER_LENS_ID, x: "0", y: "0", width: "100%", height: "100%", colorInterpolationFilters: "sRGB", children: [maps.pointer !== null && _jsx("feImage", { href: maps.pointer, x: "0", y: "0", width: "100%", height: "100%", preserveAspectRatio: "none", result: "pointerLens" }), _jsx("feDisplacementMap", { in: "SourceGraphic", in2: "pointerLens", scale: POINTER_LENS.shift * 2, xChannelSelector: "R", yChannelSelector: "G" })] })] }) }));
}
/** Time-range options for the history curve. */
const RANGES = [
    { label: '2m', ms: 2 * 60_000 },
    { label: '5m', ms: 5 * 60_000 },
    { label: '15m', ms: 15 * 60_000 },
];
/** Preset corner → screen coordinates. Accepts the actual HUD size so the
 *  bottom corners land on the true bottom edge (not offset by a guess). */
function presetCornerPosition(preset, size) {
    const margin = 12;
    const w = size?.width ?? 360;
    const h = size?.height ?? 520;
    const maxX = Math.max(margin, window.innerWidth - w - margin);
    const maxY = Math.max(margin, window.innerHeight - h - margin);
    switch (preset) {
        case 'tl': return { x: margin, y: margin };
        case 'tr': return { x: maxX, y: margin };
        case 'bl': return { x: margin, y: maxY };
        case 'br': return { x: maxX, y: maxY };
    }
}
/** Localized label for a preset corner id. */
function cornerLabel(preset, t) {
    switch (preset) {
        case 'tl': return t('cornerTL');
        case 'tr': return t('cornerTR');
        case 'bl': return t('cornerBL');
        case 'br': return t('cornerBR');
    }
}
/** Small stroke icons for the long-press menu (match the DSH icon style). */
function MenuIcon({ d }) {
    return (_jsx("svg", { viewBox: "0 0 16 16", width: "13", height: "13", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: d }) }));
}
/** Icon paths: back-arrow, crosshair (custom), corner brackets (presets),
 *  eye-off (hide HUD). */
const ICON_BACK = 'M3 8h8M8.5 4.5 12 8l-3.5 3.5M13 3v10';
const ICON_CROSSHAIR = 'M8 1.5v3m0 7v3M1.5 8h3m7 0h3M8 8l.01 0M8 5.8A2.2 2.2 0 1 0 8 10.2 2.2 2.2 0 0 0 8 5.8Z';
const ICON_EYE_OFF = 'M1.5 8s2.4-3.7 6.5-3.7S14.5 8 14.5 8s-2.4 3.7-6.5 3.7S1.5 8 1.5 8ZM3.5 3.5l9 9';
const ICON_CORNER = {
    // Pure L-brackets (no stray diagonals): the bracket points INTO the corner.
    tl: 'M1.5 6V1.5H6',
    tr: 'M10 1.5h4.5V6',
    bl: 'M1.5 10v4.5H6',
    br: 'M14.5 10v4.5H10',
};
/** DSH settings page section: a visual "hide the HUD" switch. It reads and
 *  writes the same localStorage flag as the long-press menu item, so both
 *  stay in sync and the HUD picks the change up within a poll tick. */
export function TokenPanelSettingsSection({ t }) {
    const [hidden, setHidden] = useState(() => {
        try {
            return window.localStorage.getItem('dsh-token-panel-hidden') === '1';
        }
        catch {
            return false;
        }
    });
    const [glassStyle, setGlassStyle] = useState(readGlassStyle);
    const toggle = () => {
        const next = !hidden;
        try {
            window.localStorage.setItem('dsh-token-panel-hidden', next ? '1' : '0');
        }
        catch { /* ignore */ }
        setHidden(next);
    };
    const chooseGlassStyle = (next) => {
        setGlassStyle(next);
        try {
            window.localStorage.setItem(GLASS_STORAGE_KEY, next);
        }
        catch { /* ignore */ }
        try {
            window.dispatchEvent(new CustomEvent(GLASS_CHANGE_EVENT, { detail: next }));
        }
        catch { /* ignore */ }
    };
    const [updateInfo, setUpdateInfo] = useState(null);
    const [updateState, setUpdateState] = useState('idle');
    const checkForUpdate = async () => {
        if (updateState === 'checking')
            return;
        setUpdateState('checking');
        try {
            const response = await fetch('/plugins/dsh-token-panel/update?force=1', { cache: 'no-store' });
            if (!response.ok)
                throw new Error(`HTTP ${response.status}`);
            const body = (await response.json());
            if (typeof body.latestVersion !== 'string')
                throw new Error('invalid update response');
            setUpdateInfo(body);
            setUpdateState('done');
        }
        catch {
            setUpdateInfo(null);
            setUpdateState('error');
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: css.settingsRow, children: [_jsxs("div", { className: css.settingsText, children: [_jsx("span", { className: css.settingsTitle, children: t('showHud') }), _jsx("span", { className: css.settingsDesc, children: t('showHudDesc') })] }), _jsx("button", { type: "button", role: "switch", "aria-checked": hidden, className: css.settingsSwitch, "data-on": hidden, onClick: toggle, children: _jsx("span", { className: css.settingsThumb, "aria-hidden": true }) })] }), _jsxs("div", { className: css.settingsRow, children: [_jsxs("div", { className: css.settingsText, children: [_jsx("span", { className: css.settingsTitle, children: t('glassStyle') }), _jsx("span", { className: css.settingsDesc, children: t('glassStyleDesc') })] }), _jsxs("div", { className: css.glassChoice, role: "group", "aria-label": t('glassStyle'), children: [_jsx("button", { type: "button", className: css.glassChoiceButton, "data-active": glassStyle === 'liquid', "aria-pressed": glassStyle === 'liquid', onClick: () => { chooseGlassStyle('liquid'); }, children: t('glassLiquid') }), _jsx("button", { type: "button", className: css.glassChoiceButton, "data-active": glassStyle === 'frosted', "aria-pressed": glassStyle === 'frosted', onClick: () => { chooseGlassStyle('frosted'); }, children: t('glassFrosted') })] })] }), _jsxs("div", { className: css.settingsRow, children: [_jsxs("div", { className: css.settingsText, children: [_jsx("span", { className: css.settingsTitle, children: t('updateCheckTitle') }), _jsx("span", { className: css.settingsDesc, children: t('updateCheckDesc') })] }), _jsx("button", { type: "button", className: css.updateButton, disabled: updateState === 'checking', onClick: () => { void checkForUpdate(); }, children: updateState === 'checking' ? t('updateChecking') : t('updateCheckButton') })] }), updateState === 'error' && (_jsx("div", { className: css.updateStatus, children: t('updateCheckFailed') })), updateState === 'done' && updateInfo !== null && (updateInfo.updateAvailable
                ? (_jsxs("div", { className: css.updateStatus, "data-available": "true", children: [fill(t('updateAvailable'), { latest: updateInfo.latestVersion, current: updateInfo.currentVersion }), updateInfo.releaseUrl !== undefined && (_jsxs(_Fragment, { children: [' · ', _jsx("a", { className: css.updateLink, href: updateInfo.releaseUrl, target: "_blank", rel: "noreferrer noopener", children: t('updateViewRelease') })] }))] }))
                : (_jsx("div", { className: css.updateStatus, children: fill(t('updateUpToDate'), { version: updateInfo.latestVersion }) })))] }));
}
/** Collapsed pill shown when the panel is closed. */
function CollapsedChip({ total, cumulative, tps, t }) {
    return (_jsxs("button", { type: "button", className: css.chip, "aria-label": t('openPanel'), children: [_jsx("span", { className: css.glassGlint, "aria-hidden": "true" }), _jsx("span", { className: css.chipDot, "aria-hidden": true }), _jsx("span", { className: css.chipLabel, children: "TOKEN" }), _jsx("span", { className: css.chipValue, children: formatNumber(total) }), cumulative !== undefined && (_jsxs("span", { className: css.chipCumulative, children: [t('approx'), formatNumber(cumulative)] })), tps !== undefined && tps > 0 && (_jsxs("span", { className: css.chipTps, children: [tps >= 10 ? Math.round(tps) : tps.toFixed(1), " t/s"] }))] }));
}
/** The top-level HUD: polling, view switching and layout. */
export function TokenHud({ t, sessionsList }) {
    const [snapshot, setSnapshot] = useState(null);
    const [stats, setStats] = useState(null);
    const [balance, setBalance] = useState(null);
    const [balanceLoading, setBalanceLoading] = useState(false);
    const [glassStyle, setGlassStyle] = useState(readGlassStyle);
    useEffect(() => {
        const onChange = () => { setGlassStyle(readGlassStyle()); };
        window.addEventListener(GLASS_CHANGE_EVENT, onChange);
        return () => { window.removeEventListener(GLASS_CHANGE_EVENT, onChange); };
    }, []);
    const [view, setView] = useState('live');
    const [open, setOpen] = useState(false);
    const [error, setError] = useState(null);
    const [rangeMs, setRangeMs] = useState(RANGES[1]?.ms ?? 5 * 60_000);
    /** Time scrubber: how far back (ms) from `now` the live trend window ends. */
    const [liveOffset, setLiveOffset] = useState(0);
    const [now, setNow] = useState(Date.now());
    const [showAll, setShowAll] = useState(false);
    const inFlight = useRef(false);
    /** User-defined monthly budget in CNY (overrides the host setting). */
    const [userBudget, setUserBudget] = useState(() => {
        try {
            const raw = window.localStorage.getItem('dsh-token-panel-budget');
            const parsed = raw === null ? null : Number(raw);
            return parsed !== null && Number.isFinite(parsed) && parsed > 0 ? parsed : null;
        }
        catch {
            return null;
        }
    });
    /** User-defined account balance: value + cumulative cost at save time.
     *  Effective balance = value − (current cumulative cost − baseline). */
    const [userBalance, setUserBalance] = useState(() => {
        try {
            const raw = window.localStorage.getItem('dsh-token-panel-balance');
            if (raw === null)
                return null;
            const parsed = JSON.parse(raw);
            if (parsed !== null && typeof parsed === 'object'
                && typeof parsed.value === 'number' && Number.isFinite(parsed.value)
                && typeof parsed.baseline === 'number' && Number.isFinite(parsed.baseline)
                && parsed.basis === BALANCE_BASIS_VERSION) {
                return { value: parsed.value, baseline: parsed.baseline, basis: BALANCE_BASIS_VERSION };
            }
            return null;
        }
        catch {
            return null;
        }
    });
    /** A balance baseline saved under the old cost basis (no `basis` field). */
    const [balanceBasisReset] = useState(() => {
        try {
            const raw = window.localStorage.getItem('dsh-token-panel-balance');
            if (raw === null)
                return false;
            const parsed = JSON.parse(raw);
            return parsed !== null && typeof parsed === 'object' && parsed.basis !== BALANCE_BASIS_VERSION;
        }
        catch {
            return false;
        }
    });
    /** User hid the HUD from the long-press menu (persists across reloads). */
    const [userHidden, setUserHidden] = useState(() => {
        try {
            return window.localStorage.getItem('dsh-token-panel-hidden') === '1';
        }
        catch {
            return false;
        }
    });
    /** Host-config hidden transitions true→false mean the user re-enabled the
     *  HUD from DSH settings — clear any menu-based hide so it reappears. Also
     *  re-read the localStorage flag each poll so the DSH settings-page switch
     *  (same flag) takes effect within a poll tick. */
    const prevHiddenRef = useRef(null);
    useEffect(() => {
        let lsHidden = false;
        try {
            lsHidden = window.localStorage.getItem('dsh-token-panel-hidden') === '1';
        }
        catch { /* ignore */ }
        const hostHidden = snapshot?.hidden === true;
        if (prevHiddenRef.current === true && !hostHidden) {
            try {
                window.localStorage.removeItem('dsh-token-panel-hidden');
            }
            catch { /* ignore */ }
            lsHidden = false;
        }
        prevHiddenRef.current = hostHidden;
        setUserHidden(lsHidden);
    }, [snapshot]);
    /** Which editable value is being edited: 'budget' | 'balance' | null. */
    const [editing, setEditing] = useState(null);
    const [editDraft, setEditDraft] = useState('');
    const editInputRef = useRef(null);
    const saveEdit = (kind, raw) => {
        const value = Number(raw.trim());
        if (!Number.isFinite(value) || value < 0) {
            setEditing(null);
            return;
        }
        if (kind === 'budget') {
            if (value <= 0) {
                setEditing(null);
                return;
            }
            setUserBudget(value);
            window.localStorage.setItem('dsh-token-panel-budget', String(value));
        }
        else {
            setUserBalance({ value, baseline: totalCostNow, basis: BALANCE_BASIS_VERSION });
            window.localStorage.setItem('dsh-token-panel-balance', JSON.stringify({ value, baseline: totalCostNow, basis: BALANCE_BASIS_VERSION }));
        }
        setEditing(null);
        showToast(t('editSaved'));
    };
    /** Force one fresh official-balance read through the host (bypasses its 5-min cache). */
    const refreshBalance = async () => {
        if (balanceLoading)
            return;
        setBalanceLoading(true);
        try {
            const response = await fetch(`${BALANCE_URL}?refresh=1`, { cache: 'no-store' });
            if (!response.ok)
                return;
            const body = (await response.json());
            setBalance(body);
        }
        catch {
            // Keep the last balance snapshot.
        }
        finally {
            setBalanceLoading(false);
        }
    };
    /** Drop the manual local baseline and fall back to the API-fetched balance. */
    const resetBalance = () => {
        setUserBalance(null);
        try {
            window.localStorage.removeItem('dsh-token-panel-balance');
        }
        catch { /* ignore */ }
    };
    /** Focus the inline editor as soon as it mounts. */
    useEffect(() => {
        if (editing !== null)
            editInputRef.current?.focus();
    }, [editing, editInputRef]);
    /** User-defined initial position with its display label.
     *  `corner` = system bottom-right; `preset:<id>` = a preset corner;
     *  otherwise a custom dragged position. */
    const [defaultPos, setDefaultPos] = useState(() => {
        try {
            const raw = window.localStorage.getItem('dsh-token-panel-default-pos');
            if (raw === null)
                return null;
            const parsed = JSON.parse(raw);
            if (parsed !== null && typeof parsed === 'object'
                && ((parsed.kind === 'corner')
                    || (parsed.kind === 'preset' && typeof parsed.preset === 'string')
                    || (parsed.kind === 'custom' && typeof parsed.x === 'number' && typeof parsed.y === 'number'))) {
                return parsed;
            }
            return null;
        }
        catch {
            return null;
        }
    });
    // Draggable position: the user-defined default wins on load; otherwise the
    // last dragged position; otherwise the CSS bottom-right corner.
    const [position, setPosition] = useState(() => {
        try {
            const raw = window.localStorage.getItem('dsh-token-panel-default-pos')
                ?? window.localStorage.getItem('dsh-token-panel-pos');
            if (raw === null)
                return null;
            const parsed = JSON.parse(raw);
            if (typeof parsed.x === 'number' && typeof parsed.y === 'number')
                return parsed;
            return null;
        }
        catch {
            return null;
        }
    });
    const dragState = useRef(null);
    /** Timestamp until which pill clicks are swallowed (drag/hold releases).
     *  Timestamp-based so a missed click can never wedge it permanently. */
    const suppressClickUntilRef = useRef(0);
    /** Set when the long-press timer fired (reliable across render closures). */
    const longPressTriggeredRef = useRef(false);
    /** Latest default position, mirrored from state for stale-closure-free reads. */
    const defaultPosRef = useRef(null);
    useEffect(() => { defaultPosRef.current = defaultPos; }, [defaultPos]);
    /** Long-press menu state (opened by holding the pill 600ms without moving). */
    const [pressMenu, setPressMenu] = useState(false);
    /** Position submenu expanded inside the long-press menu. */
    const [pressSubMenu, setPressSubMenu] = useState(false);
    /** "Set default position" capture mode: the next drag saves the position. */
    const [settingDefault, setSettingDefault] = useState(false);
    const settingDefaultRef = useRef(false);
    const setSettingDefaultBoth = (value) => {
        settingDefaultRef.current = value;
        setSettingDefault(value);
    };
    /** Transient confirmation toast text. */
    const [toast, setToast] = useState(null);
    const toastTimerRef = useRef(null);
    const showToast = (text) => {
        setToast(text);
        if (toastTimerRef.current !== null)
            clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => { setToast(null); }, 2200);
    };
    // A balance baseline saved under the old cost basis would make the
    // effective balance jump after the ledger/cost changes. Discard it and
    // ask the user to re-enter the official balance.
    useEffect(() => {
        if (!balanceBasisReset)
            return;
        try {
            window.localStorage.removeItem('dsh-token-panel-balance');
        }
        catch { /* ignore */ }
        showToast(t('balanceBasisReset'));
    }, []);
    const pressTimerRef = useRef(null);
    const panelRef = useRef(null);
    const hostRef = useRef(null);
    /** Hover hint bubble (JS-driven so it can float over the scrolling rows). */
    const [hint, setHint] = useState(null);
    const hintSeqRef = useRef(0);
    /** Bottom-right corner to preserve while toggling panel/pill size. */
    const positionAnchorRef = useRef(null);
    const setPanelOpen = (next) => {
        const host = hostRef.current;
        if (host !== null && position !== null) {
            const rect = host.getBoundingClientRect();
            positionAnchorRef.current = { right: rect.right, bottom: rect.bottom };
        }
        else {
            positionAnchorRef.current = null;
        }
        setOpen(next);
    };
    /** Show the auto-fading hint bubble under/above an element. */
    const showHint = (text, el, above = false) => {
        const host = hostRef.current;
        if (host === null)
            return;
        const hostRect = host.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        const cx = Math.min(Math.max(rect.left + rect.width / 2, 130), window.innerWidth - 130);
        hintSeqRef.current += 1;
        setHint({
            key: hintSeqRef.current,
            text,
            x: cx - hostRect.left,
            y: (above ? rect.top - hostRect.top - 8 : rect.bottom - hostRect.top + 8),
            above,
        });
    };
    /** Dismiss the hint bubble (pointer left, or the 2s animation ended). */
    const hideHint = () => { setHint(null); };
    // When the HUD toggles between the wide panel and the compact pill at a
    // dragged/preset position, keep its bottom-right corner anchored. Without
    // this, left/top stays put and the pill jumps to the panel's old top-left.
    // The default (CSS bottom-right) position needs no state adjustment.
    useLayoutEffect(() => {
        const host = hostRef.current;
        if (host === null)
            return;
        const anchor = positionAnchorRef.current;
        if (anchor !== null) {
            positionAnchorRef.current = null;
            const rect = host.getBoundingClientRect();
            let x = anchor.right - rect.width;
            let y = anchor.bottom - rect.height;
            if (open && panelRef.current !== null) {
                const panelRect = panelRef.current.getBoundingClientRect();
                const maxX = Math.max(8, window.innerWidth - panelRect.width - 8);
                const maxY = Math.max(8, window.innerHeight - panelRect.height - 8);
                x = Math.min(Math.max(x, 8), maxX);
                y = Math.min(Math.max(y, 8), maxY);
            }
            setPosition({ x, y });
            return;
        }
        if (!open || panelRef.current === null)
            return;
        const rect = panelRef.current.getBoundingClientRect();
        const maxX = Math.max(8, window.innerWidth - rect.width - 8);
        const maxY = Math.max(8, window.innerHeight - rect.height - 8);
        setPosition((current) => {
            if (current === null)
                return current;
            const x = Math.min(Math.max(current.x, 8), maxX);
            const y = Math.min(Math.max(current.y, 8), maxY);
            return x === current.x && y === current.y ? current : { x, y };
        });
    }, [open]);
    // A saved left/top position can fall outside the viewport after the window
    // shrinks (the HUD then looks like it disappeared). Pull it back in whenever
    // the viewport changes, and once on mount.
    useEffect(() => {
        const clampToViewport = () => {
            const host = hostRef.current;
            if (host === null)
                return;
            const rect = host.getBoundingClientRect();
            if (rect.width <= 0)
                return;
            const maxX = Math.max(8, window.innerWidth - rect.width - 8);
            const maxY = Math.max(8, window.innerHeight - rect.height - 8);
            setPosition((current) => {
                if (current === null)
                    return current;
                const x = Math.min(Math.max(current.x, 8), maxX);
                const y = Math.min(Math.max(current.y, 8), maxY);
                return x === current.x && y === current.y ? current : { x, y };
            });
        };
        clampToViewport();
        window.addEventListener('resize', clampToViewport);
        return () => { window.removeEventListener('resize', clampToViewport); };
    }, []);
    // Close the long-press menu on any outside pointerdown.
    useEffect(() => {
        if (!pressMenu)
            return;
        const onOutside = (event) => {
            const target = event.target;
            if (target !== null && target.closest('[data-press-menu]') !== null)
                return;
            setPressMenu(false);
        };
        document.addEventListener('pointerdown', onOutside);
        return () => { document.removeEventListener('pointerdown', onOutside); };
    }, [pressMenu]);
    const onDragStart = (event) => {
        // Anchor on the element's current on-screen position, not (0,0) —
        // the default state is CSS right/bottom (bottom-right corner).
        const rect = event.currentTarget.getBoundingClientRect();
        const baseX = position?.x ?? rect.left;
        const baseY = position?.y ?? rect.top;
        // Measure the whole HUD once at drag start (stable while dragging).
        const hostEl = event.currentTarget.closest('[data-token-hud]');
        const hostRect = hostEl !== null ? hostEl.getBoundingClientRect() : rect;
        dragState.current = {
            startX: event.clientX,
            startY: event.clientY,
            pointerId: event.pointerId,
            baseX,
            baseY,
            width: hostRect.width,
            height: hostRect.height,
            moved: false,
            last: { x: baseX, y: baseY },
        };
        // Long-press detection: holding still for 600ms opens the corner menu.
        if (pressTimerRef.current !== null)
            clearTimeout(pressTimerRef.current);
        longPressTriggeredRef.current = false;
        pressTimerRef.current = setTimeout(() => {
            const drag = dragState.current;
            if (drag === null || drag.moved)
                return;
            // Fired from a still hold: show the menu and swallow the release click.
            longPressTriggeredRef.current = true;
            setPressMenu(true);
            suppressClickUntilRef.current = Date.now() + 600;
        }, 600);
    };
    /** Pill release: open the panel unless this was a drag or a long-press.
     *  Driven by pointerup (not click), which pointer capture cannot steal. */
    const onPillPointerUp = () => {
        const drag = dragState.current;
        const moved = drag?.moved ?? false;
        const menuShown = longPressTriggeredRef.current;
        onDragEnd();
        if (!moved && !menuShown)
            setPanelOpen(true);
    };
    /** Feed the pointer position into the glass rim-light sheen. */
    const trackGlassPointer = (event) => {
        const host = hostRef.current;
        if (host !== null) {
            const rect = host.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                host.style.setProperty('--tp-glass-pointer-x', `${((event.clientX - rect.left) / rect.width * 100).toFixed(2)}%`);
                host.style.setProperty('--tp-glass-pointer-y', `${((event.clientY - rect.top) / rect.height * 100).toFixed(2)}%`);
            }
        }
    };
    const onDragMove = (event) => {
        trackGlassPointer(event);
        const drag = dragState.current;
        if (drag === null)
            return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        // Ignore jitter: only move after a 4px threshold, so plain clicks on
        // the title never nudge the panel.
        if (!drag.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4)
            return;
        if (!drag.moved) {
            // Only capture the pointer once a genuine drag starts. Capturing on
            // pointerdown would retarget the release click away from inner
            // buttons (making the pill impossible to open with a single click).
            drag.moved = true;
            try {
                event.currentTarget.setPointerCapture(drag.pointerId);
            }
            catch {
                // Capture unavailable; the drag still works while over the element.
            }
        }
        // Movement cancels the long-press timer (this is a drag, not a hold).
        if (pressTimerRef.current !== null) {
            clearTimeout(pressTimerRef.current);
            pressTimerRef.current = null;
        }
        const rawX = drag.baseX + dx;
        const rawY = drag.baseY + dy;
        // Clamp with a visible sliver: the HUD may hang off-screen but must keep
        // a grabbable strip reachable. The whole HEADER is the panel's drag
        // handle (header height ~46px), so the panel may go negative until only
        // ~24px of the header stays visible — far enough to "cover" the screen
        // top, near enough to always grab back. The pill never leaves the screen.
        const HEADER_VISIBLE = 24;
        const handleW = open ? drag.width : drag.width;
        const minX = open ? -(drag.width - HEADER_VISIBLE) : 0;
        const maxX = window.innerWidth - (open ? HEADER_VISIBLE : drag.width + 8);
        const handleH = open ? 46 : drag.height;
        const minY = open ? -(handleH - HEADER_VISIBLE) : 0;
        const maxY = window.innerHeight - (open ? HEADER_VISIBLE : drag.height + 8);
        drag.last = {
            x: Math.min(Math.max(rawX, minX), Math.max(maxX, minX)),
            y: Math.min(Math.max(rawY, minY), Math.max(maxY, minY)),
        };
        setPosition(drag.last);
    };
    const onDragEnd = () => {
        if (pressTimerRef.current !== null) {
            clearTimeout(pressTimerRef.current);
            pressTimerRef.current = null;
        }
        const drag = dragState.current;
        if (drag === null)
            return;
        const moved = drag.moved;
        const final = drag.last;
        dragState.current = null;
        if (moved) {
            if (settingDefaultRef.current) {
                // Capture mode: this drag defines the new custom default position.
                const next = { kind: 'custom', x: final.x, y: final.y };
                setDefaultPos(next);
                setSettingDefaultBoth(false);
                showToast(t('defaultSaved'));
                try {
                    window.localStorage.setItem('dsh-token-panel-default-pos', JSON.stringify(next));
                }
                catch {
                    // Storage unavailable; the default simply resets next load.
                }
            }
            // Suppress the click that fires after a genuine drag, so dragging the
            // collapsed pill moves it without opening the panel.
            suppressClickUntilRef.current = Date.now() + 600;
            try {
                // Persist the ref-tracked final position (never a stale closure value).
                window.localStorage.setItem('dsh-token-panel-pos', JSON.stringify(final));
            }
            catch {
                // Storage unavailable; position simply resets next load.
            }
        }
    };
    /** Back to the user-defined default position (preset or custom).
     *  When the panel is open, the target is clamped so it lands fully
     *  visible — otherwise an off-screen target looks like "nothing moved". */
    const goToDefault = () => {
        const def = defaultPosRef.current;
        let target;
        if (def === null || def.kind === 'corner') {
            target = null;
        }
        else if (def.kind === 'preset') {
            target = presetCornerPosition(def.preset, hudSize());
        }
        else {
            target = { x: def.x, y: def.y };
        }
        if (target !== null && open && panelRef.current !== null) {
            const rect = panelRef.current.getBoundingClientRect();
            const maxX = Math.max(8, window.innerWidth - rect.width - 8);
            const maxY = Math.max(8, window.innerHeight - rect.height - 8);
            target = {
                x: Math.min(Math.max(target.x, 8), maxX),
                y: Math.min(Math.max(target.y, 8), maxY),
            };
        }
        setPosition(target);
        setPressMenu(false);
        setSettingDefaultBoth(false);
        showToast(def === null || def.kind === 'corner'
            ? t('backToCornerDone')
            : def.kind === 'preset'
                ? fill(t('defaultSetTo'), { pos: cornerLabel(def.preset, t) })
                : t('backToCustomDone'));
        try {
            window.localStorage.removeItem('dsh-token-panel-pos');
        }
        catch {
            // Storage unavailable; position simply resets next load.
        }
    };
    /** Current HUD dimensions for preset math (panel when open, pill fallback). */
    const hudSize = () => {
        if (open && panelRef.current !== null) {
            const rect = panelRef.current.getBoundingClientRect();
            return { width: rect.width, height: rect.height };
        }
        const hostEl = document.querySelector('[data-token-hud]');
        if (hostEl !== null) {
            const rect = hostEl.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0)
                return { width: rect.width, height: rect.height };
        }
        return { width: 360, height: 520 };
    };
    /** Apply a preset corner as the default position (and move there now). */
    const applyPreset = (preset) => {
        const next = { kind: 'preset', preset };
        setDefaultPos(next);
        let target = presetCornerPosition(preset, hudSize());
        if (open && panelRef.current !== null) {
            const rect = panelRef.current.getBoundingClientRect();
            const maxX = Math.max(8, window.innerWidth - rect.width - 8);
            const maxY = Math.max(8, window.innerHeight - rect.height - 8);
            target = {
                x: Math.min(Math.max(target.x, 8), maxX),
                y: Math.min(Math.max(target.y, 8), maxY),
            };
        }
        setPosition(target);
        setPressMenu(false);
        setSettingDefaultBoth(false);
        showToast(fill(t('defaultSetTo'), { pos: cornerLabel(preset, t) }));
        try {
            window.localStorage.setItem('dsh-token-panel-default-pos', JSON.stringify(next));
            window.localStorage.removeItem('dsh-token-panel-pos');
        }
        catch {
            // Storage unavailable; the default simply resets next load.
        }
    };
    /** Enter capture mode: the next drag saves the position as the default. */
    const startSetDefault = () => {
        setPressMenu(false);
        setSettingDefaultBoth(true);
        showToast(t('setDefaultHint'));
    };
    // Current session id from the session list (follows the open conversation).
    const currentSessionId = useSyncExternalStore(sessionsList.subscribe, sessionsList.getSnapshot).current;
    useEffect(() => {
        let cancelled = false;
        const tick = async () => {
            if (inFlight.current || cancelled)
                return;
            inFlight.current = true;
            try {
                const response = await fetch(SNAPSHOT_URL, { cache: 'no-store' });
                if (!response.ok)
                    throw new Error(`HTTP ${response.status}`);
                const body = (await response.json());
                if (!cancelled && Array.isArray(body.sessions)) {
                    setSnapshot(body);
                    setNow(Date.now());
                    setError(null);
                }
            }
            catch (cause) {
                if (!cancelled)
                    setError(cause instanceof Error ? cause.message : String(cause));
            }
            finally {
                inFlight.current = false;
            }
        };
        void tick();
        const timer = setInterval(() => { void tick(); }, POLL_MS);
        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, []);
    // Stats poll at a slower cadence; switching to the stats view refreshes immediately.
    const statsInFlight = useRef(false);
    const fetchStats = async () => {
        if (statsInFlight.current)
            return;
        statsInFlight.current = true;
        try {
            const response = await fetch(STATS_URL, { cache: 'no-store' });
            if (!response.ok)
                return;
            const body = (await response.json());
            if (Array.isArray(body.days))
                setStats(body);
        }
        catch {
            // Keep the last stats snapshot.
        }
        finally {
            statsInFlight.current = false;
        }
    };
    useEffect(() => {
        let cancelled = false;
        // Fetch on mount regardless of the view so the footer's "current cost"
        // readout is identical in both live and stats views (no ¥0.00 flash).
        void fetchStats();
        const timer = setInterval(() => { if (!cancelled)
            void fetchStats(); }, STATS_POLL_MS);
        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, []);
    // Balance poll (5 min cadence; the host caches its own fetch).
    useEffect(() => {
        let cancelled = false;
        const tick = async () => {
            try {
                const response = await fetch(BALANCE_URL, { cache: 'no-store' });
                if (!response.ok)
                    return;
                const body = (await response.json());
                if (!cancelled)
                    setBalance(body);
            }
            catch {
                // Keep the last balance snapshot.
            }
        };
        void tick();
        const timer = setInterval(() => { void tick(); }, BALANCE_POLL_MS);
        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, []);
    const totals = useMemo(() => {
        if (snapshot === null)
            return { total: 0, output: 0, cumulative: 0 };
        let total = 0;
        let output = 0;
        let cumulative = 0;
        for (const row of snapshot.sessions) {
            total += row.totalTokens;
            output += row.usage?.outputTokens ?? 0;
            cumulative += (row.usage?.uncachedInputTokens ?? 0)
                + (row.usage?.outputTokens ?? 0)
                + (row.usage?.cacheReadTokens ?? 0)
                + (row.usage?.cacheWriteTokens ?? 0);
        }
        return { total, output, cumulative };
    }, [snapshot]);
    const prices = snapshot?.prices ?? { input: 1, cacheRead: 0.02, output: 2 };
    const modelPrices = snapshot?.modelPrices;
    const tps = snapshot?.tps ?? 0;
    const budgetMonthly = userBudget ?? snapshot?.budgetMonthly ?? 0;
    /** Cumulative estimated cost across all recorded months (local balance basis). */
    const totalCostNow = useMemo(() => {
        if (stats === null)
            return 0;
        const sp = stats.prices ?? { input: 1, cacheRead: 0.02, output: 2 };
        return stats.months.reduce((sum, month) => sum + estimateStatCost(month, sp, stats.modelPrices), 0);
    }, [stats]);
    /** Footer cost: partial totals get `+`, all-unpriced shows "unpriced". */
    const totalCostText = formatCostWithUnpriced(totalCostNow, stats?.unpricedModels, t);
    /** Effective balance: user-defined value minus locally estimated spending. */
    const effectiveBalance = userBalance !== null
        ? Math.max(0, userBalance.value - Math.max(0, totalCostNow - userBalance.baseline))
        : (balance?.available === true && balance.value !== undefined ? balance.value : null);
    /** Raw (unfiltered) history of the session the top trend follows. */
    const rawHistory = useMemo(() => {
        if (snapshot === null || snapshot.sessions.length === 0)
            return [];
        const current = currentSessionId !== undefined
            ? snapshot.sessions.find((row) => row.sessionId === currentSessionId)
            : undefined;
        const source = current ?? snapshot.sessions[0];
        return source?.history ?? [];
    }, [snapshot, currentSessionId]);
    /** Furthest the live scrubber can go back while the window still has data. */
    const liveMaxOffset = useMemo(() => {
        if (rawHistory.length < 2)
            return 0;
        let minT = Infinity;
        let maxT = -Infinity;
        for (const point of rawHistory) {
            if (point.t < minT)
                minT = point.t;
            if (point.t > maxT)
                maxT = point.t;
        }
        return Math.max(0, (maxT - minT) - rangeMs);
    }, [rawHistory, rangeMs]);
    const liveOffsetClamped = Math.min(liveOffset, liveMaxOffset);
    const topHistory = useMemo(() => {
        if (snapshot === null || snapshot.sessions.length === 0)
            return [];
        // Scrub: show the window ending `liveOffsetClamped` ms before `now`,
        // so dragging the bar reveals how the curve looked earlier.
        const end = now - liveOffsetClamped;
        return toConsumption(filterRange(rawHistory, end, rangeMs, end));
    }, [rawHistory, now, liveOffsetClamped, rangeMs]);
    /** Peak consumption rate (tokens/second) inside the selected window. */
    const peakRate = useMemo(() => {
        if (topHistory.length < 2)
            return 0;
        let peak = 0;
        for (let i = 1; i < topHistory.length; i++) {
            const prev = topHistory[i - 1];
            const point = topHistory[i];
            if (prev === undefined || point === undefined)
                continue;
            const dt = (point.t - prev.t) / 1000;
            if (dt <= 0)
                continue;
            const rate = point.total / dt;
            if (rate > peak)
                peak = rate;
        }
        return peak;
    }, [topHistory]);
    const dragHandlers = {
        onPointerDown: onDragStart,
        onPointerMove: onDragMove,
        onPointerUp: onDragEnd,
        onPointerLeave: onDragEnd,
    };
    const hostStyle = position !== null
        ? { right: 'auto', bottom: 'auto', left: position.x, top: position.y }
        : {};
    if (snapshot?.hidden === true || userHidden) {
        // Host config `hidden` or the long-press "Hide HUD" action: render
        // nothing — no pill, no panel.
        return null;
    }
    if (snapshot === null) {
        return (_jsxs("div", { ref: hostRef, className: css.host, style: { ...hostStyle, cursor: 'grab' }, "data-token-hud": true, "data-glass": glassStyle, ...dragHandlers, onPointerUp: onPillPointerUp, children: [_jsx(GlassLensDefs, {}), _jsx(CollapsedChip, { total: 0, t: t })] }));
    }
    return (_jsxs("div", { ref: hostRef, className: css.host, style: hostStyle, onPointerMove: trackGlassPointer, "data-token-hud": true, "data-glass": glassStyle, children: [_jsx(GlassLensDefs, {}), pressMenu && (_jsxs("div", { className: css.pressMenu, "data-press-menu": true, children: [_jsx("button", { type: "button", className: css.pressMenuItem, onClick: () => { goToDefault(); suppressClickUntilRef.current = 0; }, children: _jsxs("span", { className: css.pressMenuLabel, children: [_jsx(MenuIcon, { d: defaultPos === null || defaultPos.kind === 'corner'
                                        ? ICON_CORNER.br
                                        : defaultPos.kind === 'preset'
                                            ? ICON_CORNER[defaultPos.preset]
                                            : ICON_CROSSHAIR }), defaultPos === null || defaultPos.kind === 'corner'
                                    ? t('backToCorner')
                                    : defaultPos.kind === 'preset'
                                        ? `${t('backToDefault')} · ${cornerLabel(defaultPos.preset, t)}`
                                        : t('backToCustom')] }) }), _jsxs("button", { type: "button", className: css.pressMenuItem, onClick: () => { setPressSubMenu((current) => !current); }, "aria-expanded": pressSubMenu, children: [_jsxs("span", { className: css.pressMenuLabel, children: [_jsx(MenuIcon, { d: ICON_CROSSHAIR }), t('positionMenu')] }), _jsx("span", { className: css.pressMenuCaret, children: "\u25B8" })] }), pressSubMenu && (_jsxs("div", { className: css.pressSubMenu, "data-press-menu": true, children: [['tr', 'tl', 'bl', 'br'].map((preset) => (_jsx("button", { type: "button", className: css.pressMenuItem, onClick: () => { applyPreset(preset); suppressClickUntilRef.current = 0; }, children: _jsxs("span", { className: css.pressMenuLabel, children: [_jsx(MenuIcon, { d: ICON_CORNER[preset] }), cornerLabel(preset, t)] }) }, preset))), _jsx("button", { type: "button", className: css.pressMenuItem, onClick: () => { startSetDefault(); suppressClickUntilRef.current = 0; }, children: _jsxs("span", { className: css.pressMenuLabel, children: [_jsx(MenuIcon, { d: ICON_CROSSHAIR }), t('customPos')] }) })] })), _jsx("button", { type: "button", className: css.pressMenuItem, title: t('hideHudRestore'), onClick: () => {
                            try {
                                window.localStorage.setItem('dsh-token-panel-hidden', '1');
                            }
                            catch { /* ignore */ }
                            setUserHidden(true);
                            setPressMenu(false);
                            setPressSubMenu(false);
                        }, children: _jsxs("span", { className: css.pressMenuLabel, children: [_jsx(MenuIcon, { d: ICON_EYE_OFF }), t('hideHud')] }) }), _jsx("button", { type: "button", className: css.pressMenuItem, onClick: () => { setPressMenu(false); setPressSubMenu(false); }, children: _jsx("span", { className: css.pressMenuLabel, children: t('cancelMenu') }) })] })), toast !== null && (_jsx("div", { className: css.toast, "data-toast": true, children: toast })), hint !== null && (_jsx("div", { className: css.rowHint, "data-above": hint.above || undefined, style: { left: hint.x, top: hint.y }, onAnimationEnd: hideHint, children: hint.text }, hint.key)), !open && (_jsx("div", { ...dragHandlers, style: { cursor: 'grab' }, onPointerUp: onPillPointerUp, "data-hud-handle": true, "data-hud-hint": t('hoverHint'), children: _jsx(CollapsedChip, { total: totals.total, cumulative: totals.cumulative, tps: tps, t: t }) })), open && (_jsxs("aside", { className: css.panel, "data-token-panel": true, ref: panelRef, children: [_jsx("span", { className: css.glassGlint, "aria-hidden": "true" }), _jsxs("header", { className: css.head, ...dragHandlers, "data-hud-handle": true, "data-hud-hint": t('hoverHint'), children: [_jsxs("span", { className: css.title, children: [_jsx("span", { className: css.titleMark, "aria-hidden": true }), t('token')] }), _jsxs("div", { className: css.viewBar, role: "group", "aria-label": t('viewSwitch'), onPointerDown: (event) => { event.stopPropagation(); }, children: [_jsx("button", { type: "button", className: css.viewButton, "data-active": view === 'live', onClick: () => { setView('live'); }, children: t('live') }), _jsx("button", { type: "button", className: css.viewButton, "data-active": view === 'stats', onClick: () => { setView('stats'); }, children: t('stats') })] }), _jsx("button", { type: "button", className: css.closeButton, onClick: () => { setPanelOpen(false); }, onPointerDown: (event) => { event.stopPropagation(); }, "aria-label": t('close'), children: "\u2715" })] }), view === 'live' ? (_jsxs("div", { className: css.body, children: [topHistory.length >= 2 && (_jsxs("section", { className: css.section, children: [_jsxs("div", { className: css.sectionLabel, children: [_jsx("span", { children: t('trendTitle') }), _jsx("div", { className: css.rangeBar, role: "group", "aria-label": t('timeRange'), children: RANGES.map((range) => (_jsx("button", { type: "button", className: css.rangeButton, "data-active": range.ms === rangeMs, onClick: () => { setRangeMs(range.ms); }, children: range.label }, range.label))) })] }), peakRate > 0 && (_jsxs("div", { className: css.peakRow, children: [_jsx("span", { className: css.peakDot, "aria-hidden": true }), _jsx("span", { children: t('peakLabel') }), _jsx("span", { className: css.peakValue, children: peakRate >= 10 ? Math.round(peakRate) : peakRate.toFixed(1) }), _jsx("span", { className: css.peakUnit, children: "t/s" })] })), _jsx("div", { className: css.sparkWrap, children: _jsx(Sparkline, { points: topHistory, now: now - liveOffsetClamped, follow: true, t: t }) }), _jsx(Scrubber, { offset: liveOffsetClamped, max: liveMaxOffset, onChange: setLiveOffset, t: t })] })), _jsxs("section", { className: css.section, children: [_jsxs("div", { className: css.sectionLabel, children: [_jsx("span", { children: t('sessionTitle') }), _jsx("span", { className: css.sectionCount, children: fill(t('sessionsActive'), { count: snapshot.sessions.length }) })] }), (() => {
                                        // Only the current (open) conversation is shown by default;
                                        // other sessions appear after "expand all" is toggled.
                                        const current = currentSessionId !== undefined
                                            ? snapshot.sessions.find((row) => row.sessionId === currentSessionId)
                                            : undefined;
                                        const others = snapshot.sessions.filter((row) => row.sessionId !== current?.sessionId);
                                        const rows = current !== undefined
                                            ? [current, ...(showAll ? others : [])]
                                            : (showAll ? snapshot.sessions : snapshot.sessions.slice(0, 1));
                                        if (rows.length === 0 && others.length === 0) {
                                            return _jsx("span", { className: css.empty, children: t('noSessions') });
                                        }
                                        return (_jsxs(_Fragment, { children: [rows.map((row) => (_jsx(SessionRow, { row: row, prices: prices, modelPrices: modelPrices, rangeMs: rangeMs, now: now, t: t, onHint: showHint, onHintEnd: hideHint }, row.sessionId))), !showAll && others.length > 0 && (_jsxs("button", { type: "button", className: css.moreButton, onClick: () => { setShowAll(true); }, children: [_jsx("span", { className: css.moreCaret, children: "\u25BE" }), fill(t('expandAll'), { count: others.length })] })), showAll && others.length > 0 && (_jsxs("button", { type: "button", className: css.moreButton, onClick: () => { setShowAll(false); }, children: [_jsx("span", { className: css.moreCaret, children: "\u25B4" }), t('collapseAll')] }))] }));
                                    })()] })] })) : (_jsx(StatsView, { stats: stats, t: t, budgetMonthly: budgetMonthly, totalCost: totalCostNow, effectiveBalance: effectiveBalance, officialBalance: balance, balanceLoading: balanceLoading, hasManualBalance: userBalance !== null, onRefreshBalance: () => { void refreshBalance(); }, onResetBalance: resetBalance, editing: editing, setEditing: setEditing, editDraft: editDraft, setEditDraft: setEditDraft, editInputRef: editInputRef, onSave: saveEdit, onHint: showHint, onHintEnd: hideHint })), _jsxs("footer", { className: css.foot, children: [_jsxs("div", { className: css.footCol, children: [_jsx("span", { className: css.footHint, children: error !== null
                                            ? fill(t('disconnected'), { error })
                                            : view === 'live'
                                                ? fill(t('pollLive'), { total: formatNumber(totals.cumulative), out: formatNumber(totals.output) })
                                                : t('pollStats') }), _jsxs("span", { className: css.footSecond, children: [prices.mode !== undefined && (_jsx("span", { className: css.footPrice, "data-mode": prices.mode, children: prices.mode === 'peak' ? t('pricePeak') : prices.mode === 'offpeak' ? t('priceOffpeak') : t('priceFlat') })), tps > 0 && (_jsxs("span", { className: css.footTps, children: [tps >= 10 ? Math.round(tps) : tps.toFixed(1), " t/s"] }))] })] }), _jsxs("div", { className: `${css.footCol} ${css.footRightCol}`, children: [_jsx("span", { className: css.footCost, children: t('costNow') }), _jsx("span", { className: css.footCost, children: _jsx("b", { children: totalCostText }) })] }), _jsxs("div", { className: `${css.footCol} ${css.footRightCol}`, children: [_jsx("span", { className: css.footDate, children: formatDateShort(snapshot.generatedAt) }), _jsx("span", { className: css.mono, children: new Date(snapshot.generatedAt).toLocaleTimeString() })] })] })] }))] }));
}
