import z from '@deepseek-ai/schemastery';
import { homedir } from 'node:os';
import { join } from 'node:path';
const priceTierSchema = z.object({
    hit: z.number().min(0),
    miss: z.number().min(0),
    output: z.number().min(0),
});
const modelPriceSchema = z.object({
    flat: priceTierSchema,
    peak: priceTierSchema,
    offpeak: priceTierSchema,
});
export const Config = z.object({
    pollInterval: z.number().default(1500),
    // Deprecated fallback fields: accepted for config compatibility but ignored.
    // Unknown models are unpriced (community convention, never silently Flash).
    pricePerMInput: z.number().default(1),
    pricePerMCacheRead: z.number().default(0.02),
    pricePerMOutput: z.number().default(2),
    priceMode: z.union([z.const('flat'), z.const('peak-offpeak'), z.const('auto')]).default('auto'),
    // Deprecated fallback fields: accepted for config compatibility but ignored.
    pricePeakInput: z.number().default(3),
    pricePeakCacheRead: z.number().default(0.1),
    pricePeakOutput: z.number().default(9),
    priceOffpeakInput: z.number().default(1.5),
    priceOffpeakCacheRead: z.number().default(0.05),
    priceOffpeakOutput: z.number().default(4.5),
    modelPrices: z.dict(modelPriceSchema).default({}),
    budgetMonthly: z.number().default(0),
    searchEstimateCny: z.number().min(0).default(0),
    dataDir: z.string(),
});
/** Rolling per-session history buffer (600 points ≈ 15 min at 1.5s polling). */
export const HISTORY_CAP = 600;
export function defaultDataDir() {
    return join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'cache', 'dsh-token-panel');
}
export function dayKey(t) {
    const d = new Date(t);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
}
export function monthKey(day) {
    return day.slice(0, 7);
}
