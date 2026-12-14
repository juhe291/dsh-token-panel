/**
 * Cost math and formatting shared by every HUD view.
 *
 * Host-computed `cost`/`unpricedModels` values are authoritative. The
 * fallbacks here only exist for an older host and never invent a Flash price
 * for a model without an explicit current tier.
 */
/** Replace {name} placeholders in a localized template. */
export function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, (match, name) => name in values ? String(values[name]) : match);
}
/** Estimate cost from usage buckets against one per-model tier. */
export function estimateTierCost(input, cacheRead, cacheWrite, output, tier) {
    return (((input + cacheWrite) / 1_000_000) * tier.miss
        + (cacheRead / 1_000_000) * tier.hit
        + (output / 1_000_000) * tier.output);
}
/** Session cost: host-computed historical cost wins. When an old host did not
 *  send `cost`, price only models that have an explicit current tier. Models
 *  without one stay unpriced (never billed as Flash). */
export function estimateRowCost(row, _prices, modelPrices) {
    if (typeof row.cost === 'number')
        return row.cost;
    const modelUsage = row.modelUsage;
    if (modelUsage !== undefined && Object.keys(modelUsage).length > 0) {
        let total = 0;
        for (const [model, bucket] of Object.entries(modelUsage)) {
            const tier = modelPrices?.[model];
            if (tier === undefined)
                continue;
            total += estimateTierCost(bucket.i, bucket.cr, bucket.cw, bucket.o, tier);
        }
        return total;
    }
    const usage = row.usage;
    if (usage === undefined)
        return 0;
    const tier = row.model !== undefined ? modelPrices?.[row.model] : undefined;
    if (tier === undefined)
        return 0;
    return estimateTierCost(usage.uncachedInputTokens, usage.cacheReadTokens, usage.cacheWriteTokens, usage.outputTokens, tier);
}
/** Aggregate cost of one day/month stat, pricing each model bucket separately. */
export function estimateStatCost(stat, _prices, modelPrices) {
    // Host-computed historical cost (rates in effect per delta) wins over
    // re-pricing the whole day at today's rates.
    if (typeof stat.cost === 'number')
        return stat.cost;
    const models = stat.models;
    if (models === undefined || Object.keys(models).length === 0) {
        // Legacy logs without per-model attribution cannot be priced reliably.
        return 0;
    }
    let total = 0;
    for (const [model, bucket] of Object.entries(models)) {
        const tier = modelPrices?.[model];
        if (tier === undefined)
            continue;
        total += estimateTierCost(bucket.i, bucket.cr, bucket.cw, bucket.o, tier);
    }
    return total;
}
/** Format a CNY cost for display. Sub-cent amounts show trimmed ¥ decimals
 *  (e.g. ¥0.001); ¥1+ keeps cent precision with thousands separators. */
export function formatCost(cost, t) {
    if (cost <= 0)
        return '¥0.00';
    if (cost >= 1) {
        const [int = '0', dec = '00'] = cost.toFixed(2).split('.');
        return `¥${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
    }
    if (cost >= 0.01)
        return `¥${cost.toFixed(3)}`;
    return fill(t('costTiny'), { yuan: String(parseFloat(cost.toFixed(4))) });
}
/** Community pricing convention: an unpriced model is not "free". Show the
 *  unpriced state when nothing could be priced, and `+` for a partial total. */
export function formatCostWithUnpriced(cost, unpriced, t) {
    if (unpriced === undefined || unpriced.length === 0)
        return formatCost(cost, t);
    if (cost <= 0)
        return t('unpriced');
    return `${formatCost(cost, t)}+`;
}
export function unpricedHint(unpriced, t) {
    return fill(t('unpricedHint'), { models: unpriced.join(', ') });
}
