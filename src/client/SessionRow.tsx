import { useState } from 'react'
import css from './TokenHud.module.css'
import { Sparkline } from './Sparkline.tsx'
import { estimateRowCost, fill, formatCost, formatCostWithUnpriced, unpricedHint, type PriceEstimate, type PriceTier } from './cost.ts'
import { formatNumber, occupancy, filterRange, toConsumption } from './format.ts'
import type { SessionTokenRow, Translate } from './types.ts'

/** One session row inside the live view. */
export function SessionRow({ row, prices, modelPrices, rangeMs, now, t, onHint, onHintEnd }: {
  readonly row: SessionTokenRow
  readonly prices: PriceEstimate
  readonly modelPrices?: Record<string, PriceTier>
  readonly rangeMs: number
  readonly now: number
  readonly t: Translate
  readonly onHint: (text: string, el: HTMLElement) => void
  readonly onHintEnd: () => void
}) {
  const [open, setOpen] = useState(false)
  const usage = row.usage
  const cost = estimateRowCost(row, prices, modelPrices)
  const unpriced = row.unpricedModels ?? []
  const costText = formatCostWithUnpriced(cost, unpriced, t)
  const costHint = unpriced.length > 0 ? unpricedHint(unpriced, t) : t('costTitle')
  const used = occupancy(row)
  const label = row.label !== '' ? row.label : row.sessionId.slice(-8)
  // Per-tick consumption deltas: idle ticks drop to zero.
  const history = toConsumption(filterRange(row.history ?? [], now, rangeMs))
  // Cumulative consumption across all buckets (the "usage total").
  const cumulative = usage === undefined
    ? undefined
    : usage.uncachedInputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens

  return (
    <div className={css.row} data-open={open}>
      <button
        type="button"
        className={css.rowHead}
        onClick={() => { setOpen((current) => !current) }}
        aria-expanded={open}
      >
        <span
          className={css.rowName}
          onPointerEnter={(event) => { onHint(`${row.title ?? ''} ${row.sessionId}`, event.currentTarget) }}
          onPointerLeave={onHintEnd}
        >
          <span className={css.rowTitle}>{label}</span>
          {row.title !== undefined && row.title !== '' && (
            <span className={css.rowSub}>{row.sessionId.slice(-8)}</span>
          )}
        </span>
        <span className={css.rowTokensWrap}>
          <span
            className={css.rowTokens}
            onPointerEnter={(event) => { onHint(t('currentPressure'), event.currentTarget) }}
            onPointerLeave={onHintEnd}
          >{formatNumber(row.totalTokens)}</span>
          {cumulative !== undefined && (
            <span
              className={css.rowCumulative}
              onPointerEnter={(event) => { onHint(t('cumulativeUsage'), event.currentTarget) }}
              onPointerLeave={onHintEnd}
            >{t('approx')}{formatNumber(cumulative)}</span>
          )}
          {usage !== undefined && (
            <span
              className={css.rowCost}
              onPointerEnter={(event) => { onHint(costHint, event.currentTarget) }}
              onPointerLeave={onHintEnd}
            >{costText}</span>
          )}
        </span>
        <span className={css.rowPulse} data-live={row.live} aria-hidden />
      </button>
      {open && (
        <div className={css.rowDetail}>
          {history.length >= 2 && <Sparkline points={history} now={now} follow t={t} />}
          <div className={css.detailLine}>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('input')}</span><span className={css.mono}>{usage === undefined ? '—' : formatNumber(usage.uncachedInputTokens)}</span></span>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('output')}</span><span className={css.mono}>{usage === undefined ? '—' : formatNumber(usage.outputTokens)}</span></span>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('cacheRead')}</span><span className={css.mono}>{usage === undefined ? '—' : formatNumber(usage.cacheReadTokens)}</span></span>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('cacheWrite')}</span><span className={css.mono}>{usage === undefined ? '—' : formatNumber(usage.cacheWriteTokens)}</span></span>
          </div>
          <div className={css.detailLine}>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('pressure')}</span><span className={css.mono}>{row.pressureTokens === undefined ? '—' : formatNumber(row.pressureTokens)}</span></span>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('projected')}</span><span className={css.mono}>{row.projectedTokens === undefined ? '—' : formatNumber(row.projectedTokens)}</span></span>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('capacity')}</span><span className={css.mono}>{row.contextWindow === undefined ? '—' : formatNumber(row.contextWindow)}</span></span>
            <span className={css.detailItem}><span className={css.detailLabel}>{t('cost')}</span><span className={css.mono}>{costText}</span></span>
          </div>
          {used !== undefined && (
            <div className={css.barTrack} aria-label={fill(t('contextBar'), { pct: used.toFixed(0) })}>
              <span className={css.barFill} style={{ width: `${used}%` }} data-hot={used > 85} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
