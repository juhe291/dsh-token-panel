import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import css from './TokenHud.module.css';
import { Scrubber, Sparkline } from "./Sparkline.js";
import { estimateStatCost, fill, formatCost, formatCostWithUnpriced } from "./cost.js";
import { formatNumber, dateLabel, monthLabel, formatDateTick, formatMonthTick } from "./format.js";
/** One horizontal usage bar (day or month). */
export function StatBar({ label, value, max, input, output, cacheRead, cacheWrite, cost, unpricedModels, t }) {
    const width = max > 0 ? Math.max(2, (value / max) * 100) : 0;
    const costText = formatCostWithUnpriced(cost, unpricedModels, t);
    return (_jsxs("div", { className: css.statRow, children: [_jsx("span", { className: css.statLabel, children: label }), _jsx("span", { className: css.statBarTrack, children: _jsx("span", { className: css.statBarFill, style: { width: `${width}%` } }) }), _jsx("span", { className: css.statValue, children: formatNumber(value) }), _jsx("span", { className: css.statCost, children: costText })] }));
}
/** The stats view: summary, trend and daily/monthly bars (collapsible). */
export function StatsView({ stats, t, budgetMonthly, totalCost, effectiveBalance, officialBalance, balanceLoading, hasManualBalance, onRefreshBalance, onResetBalance, editing, setEditing, editDraft, setEditDraft, editInputRef, onSave, onHint, onHintEnd }) {
    const [subView, setSubView] = useState('days');
    /** Daily/monthly list collapsed by default; expand reveals everything. */
    const [listExpanded, setListExpanded] = useState(false);
    /** Time scrubber: how many days/months back from the newest the curve shows. */
    const [statOffset, setStatOffset] = useState(0);
    // Hooks must run before any conditional return (React rules).
    // Sparkline expects ascending time order; the stats API returns days/months
    // newest-first, so sort each series before building points.
    const dayPoints = useMemo(() => stats === null ? [] : [...stats.days]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((day) => ({
        t: Date.parse(`${day.date}T12:00:00`),
        total: day.total,
    })), [stats]);
    const monthPoints = useMemo(() => stats === null ? [] : [...stats.months]
        .sort((a, b) => a.month.localeCompare(b.month))
        .map((month) => ({
        t: Date.parse(`${month.month}-15T12:00:00`),
        total: month.total,
    })), [stats]);
    if (stats === null) {
        return _jsx("span", { className: css.empty, children: t('loading') });
    }
    // Curve windows: show the most recent N days / M months; the scrubber pans
    // the window backward through the full history (offset = how far back).
    const DAY_WINDOW = 14;
    const MONTH_WINDOW = 6;
    const maxDayOffset = Math.max(0, dayPoints.length - DAY_WINDOW);
    const maxMonthOffset = Math.max(0, monthPoints.length - MONTH_WINDOW);
    const daySliceStart = maxDayOffset - Math.min(statOffset, maxDayOffset);
    const monthSliceStart = maxMonthOffset - Math.min(statOffset, maxMonthOffset);
    const windowDayPoints = dayPoints.slice(daySliceStart, daySliceStart + DAY_WINDOW);
    const windowMonthPoints = monthPoints.slice(monthSliceStart, monthSliceStart + MONTH_WINDOW);
    const prices = stats.prices ?? { input: 1, cacheRead: 0.02, output: 2 };
    const modelPrices = stats.modelPrices;
    const maxMonth = Math.max(...stats.months.map((month) => month.total), 1);
    const maxDay = Math.max(...stats.days.map((day) => day.total), 1);
    const totalAll = stats.months.reduce((sum, month) => sum + month.total, 0);
    const hasData = stats.months.length > 0 || stats.days.length > 0;
    // This month's cost for the budget meter.
    const nowDate = new Date();
    const thisMonthKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`;
    const thisMonthStat = stats.months.find((month) => month.month === thisMonthKey);
    const monthCost = thisMonthStat === undefined ? 0 : estimateStatCost(thisMonthStat, prices, modelPrices);
    const monthCostText = formatCostWithUnpriced(monthCost, thisMonthStat?.unpricedModels, t);
    const unpricedModels = stats.unpricedModels ?? [];
    const search = stats.search;
    const official = officialBalance?.available === true && typeof officialBalance.value === 'number'
        ? officialBalance.value
        : null;
    /** Render the editable value: compact box with hover hint, or input when editing. */
    const renderEditor = (kind, value, display) => {
        if (editing === kind) {
            return (_jsx("input", { ref: editInputRef, className: css.editInput, type: "number", min: "0", step: "0.01", value: editDraft, "aria-label": kind === 'budget' ? t('budgetInput') : t('balanceInput'), onChange: (event) => { setEditDraft(event.target.value); }, onBlur: () => { onSave(kind, editDraft); }, onKeyDown: (event) => {
                    if (event.key === 'Enter') {
                        event.currentTarget.blur();
                    }
                    else if (event.key === 'Escape') {
                        setEditing(null);
                    }
                } }));
        }
        return (_jsx("span", { className: css.editValue, "data-placeholder": value === null || undefined, onClick: () => { setEditDraft(value !== null ? String(value) : ''); setEditing(kind); }, onPointerEnter: (event) => { onHint(t('editHint'), event.currentTarget, true); }, onPointerLeave: onHintEnd, children: display }));
    };
    const listCount = subView === 'months' ? stats.months.length : stats.days.length;
    const listItems = subView === 'months'
        ? stats.months.map((month) => (_jsx(StatBar, { label: monthLabel(month.month, t), value: month.total, max: maxMonth, input: month.input, output: month.output, cacheRead: month.cacheRead, cacheWrite: month.cacheWrite, cost: estimateStatCost(month, prices, modelPrices), unpricedModels: month.unpricedModels, t: t }, month.month)))
        : stats.days.map((day) => (_jsx(StatBar, { label: dateLabel(day.date, t), value: day.total, max: maxDay, input: day.input, output: day.output, cacheRead: day.cacheRead, cacheWrite: day.cacheWrite, cost: estimateStatCost(day, prices, modelPrices), unpricedModels: day.unpricedModels, t: t }, day.date)));
    return (_jsxs("div", { className: css.statsBody, children: [_jsxs("section", { className: css.section, children: [_jsxs("div", { className: css.statsTotal, children: [_jsxs("div", { className: css.statsTotalRow, children: [_jsx("span", { className: css.statsTotalLabel, children: t('totalLabel') }), _jsx("span", { className: css.mono, children: formatNumber(totalAll) }), _jsxs("span", { className: css.statsTotalSub, children: [t('totalSub'), " \u00B7 ", t('approx'), formatCostWithUnpriced(totalCost, unpricedModels, t)] })] }), unpricedModels.length > 0 && (_jsx("span", { className: css.statsTotalSub, children: fill(t('unpricedNote'), { models: unpricedModels.join(', ') }) })), search !== undefined && (search.exactCalls > 0 || search.estimatedCalls > 0 || search.uncoveredCalls > 0) && (_jsx("span", { className: css.statsTotalSub, children: fill(t('searchUsageNote'), {
                                    exact: search.exactCalls,
                                    exactCost: formatCost(search.exactCost, t),
                                    estimated: search.estimatedCalls,
                                    estimatedCost: formatCost(search.estimatedCost, t),
                                    uncovered: search.uncoveredCalls,
                                }) }))] }), _jsxs("div", { className: css.budgetWrap, children: [_jsxs("div", { className: css.editRow, children: [_jsx("span", { className: css.editLabel, children: t('budgetLabel') }), renderEditor('budget', budgetMonthly > 0 ? budgetMonthly : null, budgetMonthly > 0 ? `${monthCostText} / ${formatCost(budgetMonthly, t)}` : t('notSet'))] }), budgetMonthly > 0 && (_jsx("span", { className: css.budgetTrack, children: _jsx("span", { className: css.budgetFill, style: { width: `${Math.min(100, (monthCost / budgetMonthly) * 100)}%` }, "data-over": monthCost > budgetMonthly }) }))] }), _jsxs("div", { className: `${css.editRow} ${css.balanceApiRow}`, children: [_jsx("span", { className: css.editLabel, title: t('balanceTitle'), children: t('balanceApiLabel') }), _jsx("span", { className: css.balanceApiValue, "data-placeholder": official === null || undefined, children: official === null ? t('balanceUnavailable') : `¥${official.toFixed(2)}` }), _jsx("button", { type: "button", className: css.balanceRefresh, onClick: onRefreshBalance, disabled: balanceLoading, "aria-label": t('balanceRefresh'), title: t('balanceRefresh'), children: balanceLoading ? '…' : '↻' })] }), _jsxs("div", { className: `${css.editRow} ${css.balanceEditRow}`, children: [_jsx("span", { className: css.editLabel, title: t('balanceLocalNote'), children: t('balanceLocalLabel') }), renderEditor('balance', effectiveBalance, effectiveBalance !== null ? `¥${effectiveBalance.toFixed(2)}` : t('notSet')), hasManualBalance && (_jsx("button", { type: "button", className: css.balanceReset, onClick: onResetBalance, children: t('balanceUseOfficial') }))] })] }), hasData && (_jsxs("section", { className: css.section, children: [_jsx("div", { className: css.sectionLabel, children: _jsxs("div", { className: css.viewBar, role: "group", "aria-label": t('granularity'), children: [_jsx("button", { type: "button", className: css.viewButton, "data-active": subView === 'days', onClick: () => { setListExpanded(false); setStatOffset(0); setSubView('days'); }, children: t('byDay') }), _jsx("button", { type: "button", className: css.viewButton, "data-active": subView === 'months', onClick: () => { setListExpanded(false); setStatOffset(0); setSubView('months'); }, children: t('byMonth') })] }) }), _jsx("div", { className: css.statsSparkWrap, children: subView === 'months'
                            ? (windowMonthPoints.length >= 1 && (_jsx(Sparkline, { points: windowMonthPoints, now: Date.now(), height: 80.5, hover: true, tickFormat: (value) => formatMonthTick(value, t), t: t })))
                            : (windowDayPoints.length >= 1 && (_jsx(Sparkline, { points: windowDayPoints, now: Date.now(), height: 80.5, hover: true, tickFormat: formatDateTick, t: t }))) }), _jsx(Scrubber, { offset: subView === 'months' ? Math.min(statOffset, maxMonthOffset) : Math.min(statOffset, maxDayOffset), max: subView === 'months' ? maxMonthOffset : maxDayOffset, onChange: setStatOffset, t: t }), listCount > 0 && (_jsxs(_Fragment, { children: [listExpanded && listItems, _jsxs("button", { type: "button", className: css.moreButton, onClick: () => { setListExpanded((current) => !current); }, children: [_jsx("span", { className: css.moreCaret, children: listExpanded ? '▴' : '▾' }), listExpanded
                                        ? t('collapseList')
                                        : subView === 'months'
                                            ? fill(t('expandMonths'), { count: listCount })
                                            : fill(t('expandDays'), { count: listCount })] })] }))] })), !hasData && (_jsx("span", { className: css.empty, children: t('noStats') }))] }));
}
