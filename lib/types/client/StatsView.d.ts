import type { BalanceInfo, TokenStats, Translate } from './types.ts';
/** One horizontal usage bar (day or month). */
export declare function StatBar({ label, value, max, input, output, cacheRead, cacheWrite, cost, unpricedModels, t }: {
    readonly label: string;
    readonly value: number;
    readonly max: number;
    readonly input: number;
    readonly output: number;
    readonly cacheRead: number;
    readonly cacheWrite: number;
    readonly cost: number;
    readonly unpricedModels?: readonly string[];
    readonly t: Translate;
}): import("react").JSX.Element;
/** The stats view: summary, trend and daily/monthly bars (collapsible). */
export declare function StatsView({ stats, t, budgetMonthly, totalCost, effectiveBalance, officialBalance, balanceLoading, hasManualBalance, onRefreshBalance, onResetBalance, editing, setEditing, editDraft, setEditDraft, editInputRef, onSave, onHint, onHintEnd }: {
    readonly stats: TokenStats | null;
    readonly t: Translate;
    readonly budgetMonthly: number;
    readonly totalCost: number;
    readonly effectiveBalance: number | null;
    /** Last read-only balance returned by the host's /balance route. */
    readonly officialBalance: BalanceInfo | null;
    readonly balanceLoading: boolean;
    readonly hasManualBalance: boolean;
    readonly onRefreshBalance: () => void;
    readonly onResetBalance: () => void;
    readonly editing: 'budget' | 'balance' | null;
    readonly setEditing: (kind: 'budget' | 'balance' | null) => void;
    readonly editDraft: string;
    readonly setEditDraft: (value: string) => void;
    readonly editInputRef: React.MutableRefObject<HTMLInputElement | null>;
    readonly onSave: (kind: 'budget' | 'balance', raw: string) => void;
    readonly onHint: (text: string, el: HTMLElement, above?: boolean) => void;
    readonly onHintEnd: () => void;
}): import("react").JSX.Element;
