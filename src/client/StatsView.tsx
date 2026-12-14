import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import css from './TokenHud.module.css'
import { Scrubber, Sparkline } from './Sparkline.tsx'
import { estimateRowCost, estimateStatCost, estimateTierCost, fill, formatCost, formatCostWithUnpriced, unpricedHint, type PriceEstimate, type PriceTier, type PriceUsageBucket } from './cost.ts'
import { formatNumber, formatAxisNumber, formatAxisTick, formatTime, formatDateShort, dateLabel, monthLabel, occupancy, filterRange, formatDateTick, formatMonthTick, toConsumption } from './format.ts'
import type { BalanceInfo, DayStat, HistoryPoint, MonthStat, TokenStats, Translate } from './types.ts'

/** One horizontal usage bar (day or month). */
export function StatBar({ label, value, max, input, output, cacheRead, cacheWrite, cost, unpricedModels, t }: {
  readonly label: string
  readonly value: number
  readonly max: number
  readonly input: number
  readonly output: number
  readonly cacheRead: number
  readonly cacheWrite: number
  readonly cost: number
  readonly unpricedModels?: readonly string[]
  readonly t: Translate
}) {
  const width = max > 0 ? Math.max(2, (value / max) * 100) : 0
  const costText = formatCostWithUnpriced(cost, unpricedModels, t)
  return (
    <div className={css.statRow}>
      <span className={css.statLabel}>{label}</span>
      <span className={css.statBarTrack}>
        <span className={css.statBarFill} style={{ width: `${width}%` }} />
      </span>
      <span className={css.statValue}>{formatNumber(value)}</span>
      <span className={css.statCost}>{costText}</span>
    </div>
  )
}

/** The stats view: summary, trend and daily/monthly bars (collapsible). */
export function StatsView({ stats, t, budgetMonthly, totalCost, effectiveBalance,
  officialBalance, balanceLoading, hasManualBalance, onRefreshBalance, onResetBalance,
  editing, setEditing, editDraft, setEditDraft, editInputRef, onSave, onHint, onHintEnd }: {
  readonly stats: TokenStats | null
  readonly t: Translate
  readonly budgetMonthly: number
  readonly totalCost: number
  readonly effectiveBalance: number | null
  /** Last read-only balance returned by the host's /balance route. */
  readonly officialBalance: BalanceInfo | null
  readonly balanceLoading: boolean
  readonly hasManualBalance: boolean
  readonly onRefreshBalance: () => void
  readonly onResetBalance: () => void
  readonly editing: 'budget' | 'balance' | null
  readonly setEditing: (kind: 'budget' | 'balance' | null) => void
  readonly editDraft: string
  readonly setEditDraft: (value: string) => void
  readonly editInputRef: React.MutableRefObject<HTMLInputElement | null>
  readonly onSave: (kind: 'budget' | 'balance', raw: string) => void
  readonly onHint: (text: string, el: HTMLElement, above?: boolean) => void
  readonly onHintEnd: () => void
}) {
  const [subView, setSubView] = useState<'days' | 'months'>('days')
  /** Daily/monthly list collapsed by default; expand reveals everything. */
  const [listExpanded, setListExpanded] = useState(false)
  /** Time scrubber: how many days/months back from the newest the curve shows. */
  const [statOffset, setStatOffset] = useState(0)

  // Hooks must run before any conditional return (React rules).
  // Sparkline expects ascending time order; the stats API returns days/months
  // newest-first, so sort each series before building points.
  const dayPoints = useMemo<readonly HistoryPoint[]>(() => stats === null ? [] : [...stats.days]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({
      t: Date.parse(`${day.date}T12:00:00`),
      total: day.total,
    })), [stats])
  const monthPoints = useMemo<readonly HistoryPoint[]>(() => stats === null ? [] : [...stats.months]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((month) => ({
      t: Date.parse(`${month.month}-15T12:00:00`),
      total: month.total,
    })), [stats])

  if (stats === null) {
    return <span className={css.empty}>{t('loading')}</span>
  }
  // Curve windows: show the most recent N days / M months; the scrubber pans
  // the window backward through the full history (offset = how far back).
  const DAY_WINDOW = 14
  const MONTH_WINDOW = 6
  const maxDayOffset = Math.max(0, dayPoints.length - DAY_WINDOW)
  const maxMonthOffset = Math.max(0, monthPoints.length - MONTH_WINDOW)
  const daySliceStart = maxDayOffset - Math.min(statOffset, maxDayOffset)
  const monthSliceStart = maxMonthOffset - Math.min(statOffset, maxMonthOffset)
  const windowDayPoints = dayPoints.slice(daySliceStart, daySliceStart + DAY_WINDOW)
  const windowMonthPoints = monthPoints.slice(monthSliceStart, monthSliceStart + MONTH_WINDOW)
  const prices = stats.prices ?? { input: 1, cacheRead: 0.02, output: 2 }
  const modelPrices = stats.modelPrices
  const maxMonth = Math.max(...stats.months.map((month) => month.total), 1)
  const maxDay = Math.max(...stats.days.map((day) => day.total), 1)
  const totalAll = stats.months.reduce((sum, month) => sum + month.total, 0)
  const hasData = stats.months.length > 0 || stats.days.length > 0
  // This month's cost for the budget meter.
  const nowDate = new Date()
  const thisMonthKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`
  const thisMonthStat = stats.months.find((month) => month.month === thisMonthKey)
  const monthCost = thisMonthStat === undefined ? 0 : estimateStatCost(thisMonthStat, prices, modelPrices)
  const monthCostText = formatCostWithUnpriced(monthCost, thisMonthStat?.unpricedModels, t)
  const unpricedModels = stats.unpricedModels ?? []
  const search = stats.search
  const official = officialBalance?.available === true && typeof officialBalance.value === 'number'
    ? officialBalance.value
    : null

  /** Render the editable value: compact box with hover hint, or input when editing. */
  const renderEditor = (kind: 'budget' | 'balance', value: number | null, display: string): React.ReactNode => {
    if (editing === kind) {
      return (
        <input
          ref={editInputRef}
          className={css.editInput}
          type="number"
          min="0"
          step="0.01"
          value={editDraft}
          aria-label={kind === 'budget' ? t('budgetInput') : t('balanceInput')}
          onChange={(event) => { setEditDraft(event.target.value) }}
          onBlur={() => { onSave(kind, editDraft) }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') { event.currentTarget.blur() }
            else if (event.key === 'Escape') { setEditing(null) }
          }}
        />
      )
    }
    return (
      <span
        className={css.editValue}
        data-placeholder={value === null || undefined}
        onClick={() => { setEditDraft(value !== null ? String(value) : ''); setEditing(kind) }}
        onPointerEnter={(event) => { onHint(t('editHint'), event.currentTarget, true) }}
        onPointerLeave={onHintEnd}
      >
        {display}
      </span>
    )
  }

  const listCount = subView === 'months' ? stats.months.length : stats.days.length
  const listItems = subView === 'months'
    ? stats.months.map((month) => (
      <StatBar key={month.month} label={monthLabel(month.month, t)} value={month.total} max={maxMonth}
        input={month.input} output={month.output} cacheRead={month.cacheRead} cacheWrite={month.cacheWrite}
        cost={estimateStatCost(month, prices, modelPrices)} unpricedModels={month.unpricedModels} t={t} />
    ))
    : stats.days.map((day) => (
      <StatBar key={day.date} label={dateLabel(day.date, t)} value={day.total} max={maxDay}
        input={day.input} output={day.output} cacheRead={day.cacheRead} cacheWrite={day.cacheWrite}
        cost={estimateStatCost(day, prices, modelPrices)} unpricedModels={day.unpricedModels} t={t} />
    ))

  return (
    <div className={css.statsBody}>
      <section className={css.section}>
        {/* Cumulative total doubles as the section opener — no extra heading. */}
        <div className={css.statsTotal}>
          <div className={css.statsTotalRow}>
            <span className={css.statsTotalLabel}>{t('totalLabel')}</span>
            <span className={css.mono}>{formatNumber(totalAll)}</span>
            <span className={css.statsTotalSub}>{t('totalSub')} · {t('approx')}{formatCostWithUnpriced(totalCost, unpricedModels, t)}</span>
          </div>
          {unpricedModels.length > 0 && (
            <span className={css.statsTotalSub}>{fill(t('unpricedNote'), { models: unpricedModels.join(', ') })}</span>
          )}
          {search !== undefined && (search.exactCalls > 0 || search.estimatedCalls > 0 || search.uncoveredCalls > 0) && (
            <span className={css.statsTotalSub}>
              {fill(t('searchUsageNote'), {
                exact: search.exactCalls,
                exactCost: formatCost(search.exactCost, t),
                estimated: search.estimatedCalls,
                estimatedCost: formatCost(search.estimatedCost, t),
                uncovered: search.uncoveredCalls,
              })}
            </span>
          )}
        </div>
        <div className={css.budgetWrap}>
          <div className={css.editRow}>
            <span className={css.editLabel}>{t('budgetLabel')}</span>
            {/* "used this month / budget" — the used amount resets each month. */}
            {renderEditor('budget', budgetMonthly > 0 ? budgetMonthly : null,
              budgetMonthly > 0 ? `${monthCostText} / ${formatCost(budgetMonthly, t)}` : t('notSet'))}
          </div>
          {budgetMonthly > 0 && (
            <span className={css.budgetTrack}>
              <span
                className={css.budgetFill}
                style={{ width: `${Math.min(100, (monthCost / budgetMonthly) * 100)}%` }}
                data-over={monthCost > budgetMonthly}
              />
            </span>
          )}
        </div>
        <div className={`${css.editRow} ${css.balanceApiRow}`}>
          <span className={css.editLabel} title={t('balanceTitle')}>{t('balanceApiLabel')}</span>
          <span className={css.balanceApiValue} data-placeholder={official === null || undefined}>
            {official === null ? t('balanceUnavailable') : `¥${official.toFixed(2)}`}
          </span>
          <button type="button" className={css.balanceRefresh} onClick={onRefreshBalance}
            disabled={balanceLoading} aria-label={t('balanceRefresh')} title={t('balanceRefresh')}>
            {balanceLoading ? '…' : '↻'}
          </button>
        </div>
        <div className={`${css.editRow} ${css.balanceEditRow}`}>
          <span className={css.editLabel} title={t('balanceLocalNote')}>{t('balanceLocalLabel')}</span>
          {renderEditor('balance', effectiveBalance, effectiveBalance !== null ? `¥${effectiveBalance.toFixed(2)}` : t('notSet'))}
          {hasManualBalance && (
            <button type="button" className={css.balanceReset} onClick={onResetBalance}>
              {t('balanceUseOfficial')}
            </button>
          )}
        </div>
      </section>

      {hasData && (
        <section className={css.section}>
          <div className={css.sectionLabel}>
            <div className={css.viewBar} role="group" aria-label={t('granularity')}>
              <button type="button" className={css.viewButton} data-active={subView === 'days'} onClick={() => { setListExpanded(false); setStatOffset(0); setSubView('days') }}>{t('byDay')}</button>
              <button type="button" className={css.viewButton} data-active={subView === 'months'} onClick={() => { setListExpanded(false); setStatOffset(0); setSubView('months') }}>{t('byMonth')}</button>
            </div>
          </div>
          <div className={css.statsSparkWrap}>
            {subView === 'months'
              ? (windowMonthPoints.length >= 1 && (
                <Sparkline points={windowMonthPoints} now={Date.now()} height={80.5} hover
                  tickFormat={(value) => formatMonthTick(value, t)} t={t} />
              ))
              : (windowDayPoints.length >= 1 && (
                <Sparkline points={windowDayPoints} now={Date.now()} height={80.5} hover tickFormat={formatDateTick} t={t} />
              ))}
          </div>
          <Scrubber
            offset={subView === 'months' ? Math.min(statOffset, maxMonthOffset) : Math.min(statOffset, maxDayOffset)}
            max={subView === 'months' ? maxMonthOffset : maxDayOffset}
            onChange={setStatOffset}
            t={t}
          />
          {listCount > 0 && (
            <>
              {listExpanded && listItems}
              <button
                type="button"
                className={css.moreButton}
                onClick={() => { setListExpanded((current) => !current) }}
              >
                <span className={css.moreCaret}>{listExpanded ? '▴' : '▾'}</span>
                {listExpanded
                  ? t('collapseList')
                  : subView === 'months'
                    ? fill(t('expandMonths'), { count: listCount })
                    : fill(t('expandDays'), { count: listCount })}
              </button>
            </>
          )}
        </section>
      )}

      {!hasData && (
        <span className={css.empty}>{t('noStats')}</span>
      )}
    </div>
  )
}
