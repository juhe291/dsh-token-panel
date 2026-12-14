import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useRef, useState } from 'react';
import css from './TokenHud.module.css';
import { formatAxisTick, estimateTextW, formatTime } from "./format.js";
/** Round a value up to a "nice" axis number (1/2/2.5/5 × 10^n). */
export function niceCeil(value) {
    if (value <= 0)
        return 1;
    const exponent = Math.floor(Math.log10(value));
    const magnitude = Math.pow(10, exponent);
    const normalized = value / magnitude;
    const nice = normalized <= 1 ? 1
        : normalized <= 2 ? 2
            : normalized <= 2.5 ? 2.5
                : normalized <= 5 ? 5
                    : 10;
    return nice * magnitude;
}
export function Sparkline({ points, now, width = 336, height = 80, tickFormat = formatTime, hover = false, follow = false, t }) {
    /** Left gutter reserved for the Y-axis value labels. */
    const AXIS_W = 46;
    /** Vertical layout constants (kept in sync with the label positions below):
     *  unit label at y=2, yMax gridline at TOP, yMin gridline at BOT, time ticks
     *  at height-6 — each label gets an even ~25px band so nothing collides. */
    const TOP = 14;
    const BOT = height - 24;
    const plotW = width - AXIS_W;
    // Hysteresis state: the axis rises immediately but only steps down when
    // the data drops below half the current scale (Steam-like stability).
    const yMaxRef = useRef(1);
    /** Index of the plotted point currently hovered (hover bubble). */
    const [hovered, setHovered] = useState(null);
    /** The svg element, for mapping pointer coords back into viewBox space. */
    const svgRef = useRef(null);
    const path = useMemo(() => {
        if (points.length === 0)
            return null;
        // Defensive: the curve math assumes ascending timestamps. If a caller
        // passes newest-first data (e.g. stats days), sort before plotting.
        const ordered = points.length > 1 && points[0].t > points[points.length - 1].t
            ? [...points].sort((a, b) => a.t - b.t)
            : points;
        // Single point: render a centered dot with its tick (curve needs 2+).
        if (ordered.length === 1) {
            const only = ordered[0];
            if (only === undefined)
                return null;
            const yTop = TOP;
            const yBot = BOT;
            const axisMax = niceCeil(only.total);
            return {
                kind: 'dot',
                x: AXIS_W + plotW / 2,
                y: yTop + (yBot - yTop) / 2,
                t: only.t,
                ticks: [{ t: only.t, x: AXIS_W + plotW / 2 }],
                yMax: axisMax,
                yMid: axisMax / 2,
                yMin: 0,
                latest: only.total,
                coords: [{ x: AXIS_W + plotW / 2, y: yTop + (yBot - yTop) / 2, value: only.total, t: only.t }],
            };
        }
        const rawMax = Math.max(...ordered.map((point) => point.total), 0);
        // Rise immediately; only descend below half the current scale.
        const current = yMaxRef.current;
        if (rawMax > current || rawMax < current * 0.5) {
            yMaxRef.current = niceCeil(rawMax);
        }
        const max = yMaxRef.current;
        const min = 0;
        const span = Math.max(max - min, 1);
        const t0 = ordered[0]?.t ?? now;
        const t1 = ordered[ordered.length - 1]?.t ?? now;
        const tSpan = Math.max(t1 - t0, 1);
        // Plot area sits between TOP and BOT (gridlines at both ends).
        const y = (value) => BOT - ((value - min) / span) * (BOT - TOP);
        // Right edge keeps 4px clearance so the last dot never clips the panel.
        const x = (t) => AXIS_W + ((t - t0) / tSpan) * (plotW - 4);
        const coords = ordered.map((point) => [x(point.t), y(point.total)]);
        const line = coords.map(([xValue, yValue], index) => `${index === 0 ? 'M' : 'L'}${xValue.toFixed(1)},${yValue.toFixed(1)}`).join(' ');
        const area = `${line} L${width},${BOT} L${AXIS_W},${BOT} Z`;
        const last = coords[coords.length - 1];
        if (last === undefined)
            return null;
        // X-axis ticks. Live (`follow`): three evenly-spaced TIME positions so
        // the labels stay spread even when samples cluster (idle gaps make the
        // middle data point sit far from the time midpoint, squeezing the last
        // two labels together). Stats (`hover`): label each data point itself
        // when there are few, so no two ticks collapse onto the same date (a 50%
        // midpoint between two day-noons lands on the next midnight and
        // duplicates it).
        const ticks = follow
            ? [0, 0.5, 1].map((fraction) => {
                const tickTime = t0 + (t1 - t0) * fraction;
                return { t: tickTime, x: x(tickTime) };
            })
            : (() => {
                const tickCount = ordered.length <= 3 ? ordered.length : 3;
                const tickIndexes = Array.from({ length: tickCount }, (_, i) => Math.round(((ordered.length - 1) * i) / (tickCount - 1)));
                return tickIndexes.map((index) => {
                    const point = ordered[Math.max(0, Math.min(ordered.length - 1, index))];
                    return { t: point.t, x: x(point.t) };
                });
            })();
        return {
            kind: 'line', line, area, last, ticks,
            yMax: max,
            yMid: max / 2,
            yMin: min,
            // Newest value for the floating pill (ordered is ascending, so last).
            latest: ordered[ordered.length - 1]?.total ?? 0,
            // All plotted points (x, y, value, t) for hover bubbles.
            coords: coords.map(([xValue, yValue], index) => ({
                x: xValue, y: yValue, value: ordered[index]?.total ?? 0,
                t: ordered[index]?.t ?? now,
            })),
        };
    }, [points, width, height, now, plotW, TOP, BOT]);
    if (path === null) {
        return _jsx("div", { className: css.sparkEmpty, style: { width, height }, children: t('waiting') });
    }
    // Y-axis value labels (top/middle/bottom) + faint gridlines.
    // Even spacing: unit at y=2, ticks at TOP / mid / BOT, time at height-6.
    const yLabels = [
        { value: path.yMax, y: TOP },
        { value: path.yMid, y: (TOP + BOT) / 2 },
        { value: path.yMin, y: BOT },
    ];
    return (_jsxs("svg", { ref: svgRef, className: css.spark, viewBox: `0 0 ${width} ${height}`, width: "100%", height: height, preserveAspectRatio: "none", role: "img", "aria-label": t('token'), children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "tokenSparkFill", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "var(--dsw-alias-state-business-primary)", stopOpacity: "0.32" }), _jsx("stop", { offset: "100%", stopColor: "var(--dsw-alias-state-business-primary)", stopOpacity: "0.02" })] }) }), path.kind === 'line' && yLabels.map((label) => (_jsx("line", { x1: AXIS_W, y1: label.y, x2: width, y2: label.y, stroke: "var(--dsw-alias-border-l2)", strokeWidth: "1", vectorEffect: "non-scaling-stroke", opacity: "0.5" }, label.y))), path.kind === 'line' && _jsx("path", { d: path.area, fill: "url(#tokenSparkFill)" }), path.kind === 'line' && _jsx("path", { d: path.line, fill: "none", stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1.6", vectorEffect: "non-scaling-stroke", strokeLinejoin: "round", strokeLinecap: "round" }), _jsx("circle", { cx: path.kind === 'line' ? path.last[0] : path.x, cy: path.kind === 'line' ? path.last[1] : path.y, r: "3", fill: "var(--dsw-alias-bg-module-platform)", stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1.6" }), (path.kind === 'line' || path.kind === 'dot') && (() => {
                const cx = path.kind === 'line' ? path.last[0] : path.x;
                const cy = path.kind === 'line' ? path.last[1] : path.y;
                const text = formatAxisTick(path.latest ?? 0);
                const labelW = text.length * 5 + 8;
                // Pill floats above the point; flip below when near the top edge.
                const pillY = cy - 20 < 6 ? cy + 12 : cy - 20;
                const pillX = Math.min(Math.max(cx, AXIS_W + labelW / 2 + 4), width - labelW / 2 - 4);
                return (_jsxs(_Fragment, { children: [_jsx("line", { x1: AXIS_W, y1: cy, x2: cx, y2: cy, stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1", vectorEffect: "non-scaling-stroke", strokeDasharray: "3 3", opacity: "0.55" }), _jsx("line", { x1: cx, y1: cy, x2: cx, y2: pillY + (pillY < cy ? 10 : -4), stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1", vectorEffect: "non-scaling-stroke", strokeDasharray: "2 2", opacity: "0.4" }), _jsx("rect", { x: pillX - labelW / 2, y: pillY, width: labelW, height: 13, rx: 6.5, fill: "var(--dsw-alias-state-business-primary)", opacity: "0.9" }), _jsx("text", { x: pillX, y: pillY + 10, textAnchor: "middle", className: css.sparkCurrent, children: text })] }));
            })(), yLabels.map((label) => (_jsx("text", { x: AXIS_W - 5, y: label.y + 3, textAnchor: "end", className: css.sparkYTick, children: formatAxisTick(label.value) }, label.y))), hover && path.coords.slice(0, -1).map((point, index) => (_jsx("circle", { cx: point.x, cy: point.y, r: 8, fill: "transparent", pointerEvents: "all", onPointerEnter: () => { setHovered(index); }, onPointerLeave: () => { setHovered((current) => (current === index ? null : current)); } }, `hit-${index}`))), follow && path.kind === 'line' && (_jsx("path", { d: path.line, fill: "none", stroke: "transparent", strokeWidth: 14, strokeLinecap: "round", strokeLinejoin: "round", pointerEvents: "all", onPointerMove: (event) => {
                    const svgEl = svgRef.current;
                    if (svgEl === null || path.coords.length === 0)
                        return;
                    const rect = svgEl.getBoundingClientRect();
                    if (rect.width <= 0)
                        return;
                    // The svg stretches horizontally (preserveAspectRatio="none"),
                    // so map the pointer back with the rendered-to-viewBox scale.
                    const x = (event.clientX - rect.left) * (width / rect.width);
                    let nearest = 0;
                    let best = Infinity;
                    for (let index = 0; index < path.coords.length; index++) {
                        const distance = Math.abs(path.coords[index].x - x);
                        if (distance < best) {
                            best = distance;
                            nearest = index;
                        }
                    }
                    setHovered(nearest);
                }, onPointerLeave: () => { setHovered(null); } })), (hover || follow) && hovered !== null && (follow || hovered < path.coords.length - 1)
                && path.coords[hovered] !== undefined && (() => {
                const point = path.coords[hovered];
                const valueText = formatAxisTick(point.value);
                const labelW = Math.max(30, estimateTextW(valueText) + 14);
                const BUBBLE_H = 18;
                // Bubble sits above the point; flips below when the point is near the
                // top edge. Clamped horizontally so it never clips the panel.
                const fitsAbove = point.y - BUBBLE_H - 9 >= 6;
                const by = fitsAbove
                    ? point.y - BUBBLE_H - 9
                    : Math.min(point.y + 9, height - BUBBLE_H - 2);
                const bx = Math.min(Math.max(point.x, AXIS_W + labelW / 2 + 2), width - labelW / 2 - 2);
                return (_jsxs("g", { pointerEvents: "none", children: [follow && (_jsx("line", { x1: point.x, y1: TOP, x2: point.x, y2: BOT, stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1", vectorEffect: "non-scaling-stroke", strokeDasharray: "2 3", opacity: "0.18" })), _jsx("line", { x1: point.x, y1: point.y, x2: point.x, y2: fitsAbove ? by + BUBBLE_H : by, stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1", vectorEffect: "non-scaling-stroke", strokeDasharray: "2 2", opacity: "0.45" }), _jsx("circle", { cx: point.x, cy: point.y, r: "3.5", fill: "var(--dsw-alias-bg-module-platform)", stroke: "var(--dsw-alias-state-business-primary)", strokeWidth: "1.6" }), _jsx("rect", { x: bx - labelW / 2, y: by, width: labelW, height: BUBBLE_H, rx: 6, fill: "var(--dsw-alias-bg-module-platform)", stroke: "var(--dsw-alias-border-l2)", strokeWidth: "1" }), _jsx("text", { x: bx, y: by + 13, textAnchor: "middle", style: {
                                fill: 'var(--dsw-alias-label-secondary)',
                                fontSize: 10,
                                fontWeight: 700,
                                fontFamily: 'var(--token-panel-mono)',
                            }, children: valueText })] }));
            })(), _jsx("text", { x: AXIS_W - 5, y: 2, textAnchor: "end", className: css.sparkUnit, children: "tok" }), path.ticks.map((tick) => (_jsx("text", { x: tick.x, y: height - 5, textAnchor: tick.x < 60 ? 'start' : tick.x > width - 60 ? 'end' : 'middle', className: css.sparkTick, children: tickFormat(tick.t) }, tick.t)))] }));
}
/** A slim time scrubber under the live trend / stats curves. `offset` is how
 *  far back from the newest data (0 = live/latest, max = oldest available);
 *  the thumb sits on the right at 0, media-player style. */
export function Scrubber({ offset, max, onChange, t }) {
    if (max <= 0)
        return null;
    const clamped = Math.min(offset, max);
    return (_jsx("div", { className: css.scrubberWrap, children: _jsx("input", { type: "range", className: css.scrubber, min: 0, max: max, step: max >= 60_000 ? 1000 : 1, value: max - clamped, "aria-label": t('scrubLabel'), onChange: (event) => { onChange(max - Number(event.currentTarget.value)); } }) }));
}
