import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEEPSEEK_FLASH_PRICE_CUT_MS,
  DEEPSEEK_PEAK_REVISION_MS,
  isDeepSeekPeak,
  resolveCurrentModelPrices,
  resolveTierAt,
  resolveTierAtForProvider,
  tierCost,
} from '../lib/pricing.js'

/** Minimal settings for `auto` (official schedule) tests. */
const settings = {
  priceMode: 'auto',
  pricePerMInput: 1,
  pricePerMCacheRead: 0.02,
  pricePerMOutput: 2,
  pricePeakInput: 3,
  pricePeakCacheRead: 0.1,
  pricePeakOutput: 9,
  priceOffpeakInput: 1.5,
  priceOffpeakCacheRead: 0.05,
  priceOffpeakOutput: 4.5,
  modelPrices: {},
}

const at = (iso) => Date.parse(iso)
const tier = (model, iso) => resolveTierAt(settings, model, at(iso)).tier

test('pre-revision usage keeps the old flat DeepSeek table', () => {
  assert.deepEqual(tier('deepseek-v4-flash', '2026-08-16T15:59:59Z'), { hit: 0.02, miss: 1, output: 2 })
  assert.deepEqual(tier('deepseek-v4-pro', '2026-08-16T15:59:59Z'), { hit: 0.025, miss: 3, output: 6 })
  assert.equal(resolveTierAt(settings, 'deepseek-v4-pro', at('2026-08-14T04:00:00Z')).period, 'flat')
  assert.equal(DEEPSEEK_PEAK_REVISION_MS, at('2026-08-16T16:00:00Z'))
})

test('2026-08-17 revision switches Flash to weekday peak / off-peak', () => {
  // 00:00 Beijing on the revision date is off-peak.
  assert.deepEqual(tier('deepseek-v4-flash', '2026-08-16T16:00:00Z'), { hit: 0.05, miss: 1.5, output: 4.5 })
  // Monday 09:00 Beijing is peak; 12:00 is off-peak; 14:00 is peak; 18:00 is off-peak.
  assert.deepEqual(tier('deepseek-v4-flash', '2026-08-17T01:00:00Z'), { hit: 0.1, miss: 3, output: 9 })
  assert.deepEqual(tier('deepseek-v4-flash', '2026-08-17T04:00:00Z'), { hit: 0.05, miss: 1.5, output: 4.5 })
  assert.deepEqual(tier('deepseek-v4-flash', '2026-08-17T06:00:00Z'), { hit: 0.1, miss: 3, output: 9 })
  assert.deepEqual(tier('deepseek-v4-flash', '2026-08-17T10:00:00Z'), { hit: 0.05, miss: 1.5, output: 4.5 })
})

test('2026-09-10 12:00 Beijing cuts Flash prices and keeps Pro unchanged', () => {
  assert.equal(DEEPSEEK_FLASH_PRICE_CUT_MS, at('2026-09-10T04:00:00Z'))
  // 11:59:59 Beijing is still inside the old 09:00–12:00 peak window.
  assert.deepEqual(tier('deepseek-v4-flash', '2026-09-10T03:59:59Z'), { hit: 0.1, miss: 3, output: 9 })
  assert.deepEqual(tier('deepseek-v4-flash', '2026-09-10T00:00:00Z'), { hit: 0.05, miss: 1.5, output: 4.5 })
  assert.deepEqual(tier('deepseek-v4-flash', '2026-09-10T04:00:00Z'), { hit: 0.02, miss: 1, output: 4 })
  assert.deepEqual(tier('deepseek-v4-flash', '2026-09-10T06:00:00Z'), { hit: 0.04, miss: 2, output: 8 })
  assert.deepEqual(tier('deepseek-flash', '2026-12-14T02:00:00Z'), { hit: 0.04, miss: 2, output: 8 })
  assert.deepEqual(tier('deepseek-v4-pro', '2026-09-10T02:00:00Z'), { hit: 0.3, miss: 9, output: 27 })
  assert.deepEqual(tier('deepseek-v4-pro', '2026-09-10T04:00:00Z'), { hit: 0.15, miss: 4.5, output: 13.5 })
})

test('weekends and Chinese statutory holidays are off-peak all day', () => {
  // Saturday 10:00 Beijing, Sunday 15:00 Beijing.
  assert.equal(isDeepSeekPeak(at('2026-08-22T02:00:00Z')), false)
  assert.equal(isDeepSeekPeak(at('2026-08-23T07:00:00Z')), false)
  assert.equal(isDeepSeekPeak(at('2026-08-21T02:00:00Z')), true)
  // 2026 National Day (Thu) 10:00 Beijing and Mid-Autumn (Fri) 15:00 Beijing.
  assert.equal(isDeepSeekPeak(at('2026-10-01T02:00:00Z')), false)
  assert.equal(isDeepSeekPeak(at('2026-09-25T07:00:00Z')), false)
  // A make-up working Saturday is still not a Monday–Friday peak day.
  assert.equal(isDeepSeekPeak(at('2026-10-10T02:00:00Z')), false)
  // 2027 Spring Festival (Fri) is off-peak; the following Monday resumes peak.
  assert.equal(isDeepSeekPeak(at('2027-02-05T02:00:00Z')), false)
  assert.equal(isDeepSeekPeak(at('2027-02-15T02:00:00Z')), true)
})

test('model aliases share the official Flash family schedule', () => {
  for (const model of [
    'deepseek-flash',
    'deepseek-v4-flash',
    'deepseek-v4-flash-vision-exp',
    'deepseek-v4.1-flash-expires-on-0910',
    'deepseek/deepseek-v4-flash',
  ]) {
    assert.deepEqual(tier(model, '2026-09-20T04:00:00Z'), { hit: 0.02, miss: 1, output: 4 }, model)
  }
  assert.equal(resolveTierAt(settings, 'deepseek-v4-pro', at('2026-09-20T04:00:00Z')).source, 'official')
})

test('unknown models are unpriced (never silently billed as Flash); custom tables override official rates', () => {
  assert.equal(resolveTierAt(settings, 'some-other-model', at('2026-09-20T04:00:00Z')), undefined)
  assert.equal(resolveTierAt(settings, undefined, at('2026-09-20T04:00:00Z')), undefined)
  // The legacy `flat` / `peak-offpeak` modes also have no global fallback.
  assert.equal(resolveTierAt({ ...settings, priceMode: 'flat' }, 'some-other-model', at('2026-09-20T04:00:00Z')), undefined)
  assert.equal(resolveTierAt({ ...settings, priceMode: 'peak-offpeak' }, 'some-other-model', at('2026-09-20T04:00:00Z')), undefined)

  const custom = {
    ...settings,
    modelPrices: {
      'deepseek-v4-pro': {
        flat: { hit: 1, miss: 2, output: 3 },
        peak: { hit: 4, miss: 5, output: 6 },
        offpeak: { hit: 7, miss: 8, output: 9 },
      },
    },
  }
  assert.deepEqual(resolveTierAt(custom, 'deepseek-v4-pro', at('2026-09-20T04:00:00Z')).tier,
    { hit: 7, miss: 8, output: 9 })
  assert.equal(resolveTierAt(custom, 'deepseek-v4-pro', at('2026-09-20T04:00:00Z')).source, 'custom')
})

test('tierCost bills cache read separately and cache write at the miss rate', () => {
  const t = { hit: 0.04, miss: 2, output: 8 }
  assert.equal(tierCost(t, 1_000_000, 0, 0, 0), 2)
  assert.equal(tierCost(t, 0, 1_000_000, 0, 0), 0.04)
  assert.equal(tierCost(t, 0, 0, 0, 1_000_000), 8)
  assert.equal(tierCost(t, 500_000, 1_000_000, 250_000, 100_000), 1 + 0.5 + 0.04 + 0.8)
})

test('the current model price map omits unpriced models', () => {
  const prices = resolveCurrentModelPrices(settings, at('2026-12-14T02:00:00Z'))
  assert.deepEqual(prices['deepseek-flash'], { hit: 0.04, miss: 2, output: 8 })
  assert.equal('some-other-model' in prices, false)
})

test('official DeepSeek pricing is limited to the official provider ids', () => {
  const t = at('2026-12-14T02:00:00Z')
  assert.deepEqual(resolveTierAtForProvider(settings, 'deepseek-v4-pro', t, 'deepseek-account')?.tier,
    { hit: 0.3, miss: 9, output: 27 })
  // The same model id through a third-party relay must not be billed as official.
  assert.equal(resolveTierAtForProvider(settings, 'deepseek-v4-pro', t, 'openrouter'), undefined)

  const custom = {
    ...settings,
    modelPrices: {
      'openrouter:deepseek-v4-pro': {
        flat: { hit: 1, miss: 2, output: 3 },
        peak: { hit: 4, miss: 5, output: 6 },
        offpeak: { hit: 4, miss: 5, output: 6 },
      },
    },
  }
  assert.deepEqual(resolveTierAtForProvider(custom, 'deepseek-v4-pro', t, 'openrouter')?.tier,
    { hit: 4, miss: 5, output: 6 })
})
