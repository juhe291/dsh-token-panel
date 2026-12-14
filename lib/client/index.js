import { jsx as _jsx } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
import { TokenHud, TokenPanelSettingsSection } from "./TokenHud.js";
/** Locale namespace for the HUD copy. */
const NS = 'token-panel';
/** Required client services. */
export const inject = ['slots', 'locale', 'sessions'];
/**
 * Mount the token HUD through a body portal: a fixed glass panel showing
 * live token consumption across sessions, polling the host snapshot route.
 * Copy follows the DSH locale (en/zh) via `ctx.locale`.
 */
export function apply(ctx) {
    const en = {
        token: 'TOKEN HUD',
        live: 'Live',
        stats: 'Stats',
        close: 'Close',
        byDay: 'Daily',
        byMonth: 'Monthly',
        all: 'All',
        totalLabel: 'Cumulative',
        totalSub: 'token',
        approx: '≈',
        currentPressure: 'Current context pressure',
        cumulativeUsage: 'Cumulative usage',
        expandAll: 'Show all {count} sessions',
        collapseAll: 'Collapse to current session',
        noSessions: 'No active sessions',
        waiting: 'Waiting for data…',
        noStats: 'No stats yet (recorded automatically once sessions run)',
        noDaily: 'No daily data',
        noMonthly: 'No monthly data',
        loading: 'Loading stats…',
        input: 'Input',
        output: 'Output',
        cacheRead: 'Cache read',
        cacheWrite: 'Cache write',
        pressure: 'Pressure',
        projected: 'Projected',
        capacity: 'Capacity',
        cost: 'Cost',
        costTitle: 'Estimated cost of this session',
        today: 'Today',
        yesterday: 'Yesterday',
        thisMonth: 'This month',
        monthFmt: '{y}/{m}',
        pollLive: 'Live · Cumulative {total} · Output {out}',
        pollStats: 'Daily & monthly stats',
        pricePeak: 'peak rate',
        priceOffpeak: 'off-peak rate',
        priceFlat: 'flat rate',
        balanceTitle: 'DeepSeek account balance',
        balanceLabel: 'Balance',
        balanceApiLabel: 'API balance',
        balanceLocalLabel: 'Local balance',
        balanceUnavailable: 'Unavailable',
        balanceRefresh: 'Refresh account balance',
        balanceUseOfficial: 'Use API balance',
        budgetLabel: 'Monthly budget',
        budgetOver: 'over budget',
        disconnected: 'Disconnected · {error}',
        timeRange: 'Time range',
        viewSwitch: 'View switch',
        granularity: 'Granularity',
        openPanel: 'Open Token panel',
        dragHint: 'Drag to move the panel',
        hoverHint: 'Click to open · Drag to move · Hold for position menu',
        backToDefault: 'Back to default',
        backToCustom: 'Back to custom position',
        backToCustomDone: 'Back to custom position',
        backToCorner: 'Bottom-right corner',
        backToCornerDone: 'Reset to bottom-right',
        positionMenu: 'Position',
        cornerTL: 'Top-left corner',
        cornerTR: 'Top-right corner',
        cornerBL: 'Bottom-left corner',
        cornerBR: 'Bottom-right corner',
        customPos: 'Custom position…',
        setAsDefault: 'Change default position',
        setDefaultHint: 'Drag the panel to a new spot and release to save as default',
        defaultSaved: 'Default position saved',
        defaultSetTo: 'Default set to {pos}',
        cancelMenu: 'Cancel',
        contextBar: 'Context usage {pct}%',
        trendTitle: 'Live trend',
        sessionTitle: 'Sessions',
        summaryTitle: 'Summary',
        peakLabel: 'Peak',
        sessionsActive: '{count} active',
        daysCount: '{count} days',
        monthsCount: '{count} months',
        expandDays: 'Expand all {count} days',
        expandMonths: 'Expand all {count} months',
        collapseList: 'Collapse',
        editHint: 'Click to edit',
        editSaved: 'Saved',
        balanceLocalNote: 'Balance decreases locally by estimated token cost · Budget drives the monthly meter',
        costNow: 'Current cost',
        budgetInput: 'Edit monthly budget',
        balanceInput: 'Edit local balance',
        notSet: 'Not set',
        costTiny: '¥{yuan}',
        unpriced: 'unpriced',
        unpricedHint: 'Unpriced models: {models} — tokens counted, cost excluded',
        unpricedNote: 'Unpriced (tokens counted, cost excluded): {models}',
        searchUsageNote: 'Search: exact {exact} {exactCost} · estimated {estimated} {estimatedCost} · uncovered {uncovered}',
        balanceBasisReset: 'Cost basis updated — local balance baseline reset; showing the API balance again',
        scrubLabel: 'Scrub through time',
        hideHud: 'Hide HUD',
        hideHudRestore: 'Hidden — restore from DSH settings',
        showHud: 'Hide Token HUD',
        showHudDesc: 'Turn on to hide the whole HUD (pill included).',
        settingsTitle: 'Token Panel',
        glassStyle: 'Glass effect',
        glassStyleDesc: 'Liquid glass adds refractive highlights; Frosted is calmer and cheaper to render.',
        glassLiquid: 'Liquid glass',
        glassFrosted: 'Frosted',
        updateCheckTitle: 'Updates',
        updateCheckDesc: 'Check GitHub Releases for a newer version of this plugin',
        updateCheckButton: 'Check for updates',
        updateChecking: 'Checking…',
        updateAvailable: 'New version v{latest} available (current v{current})',
        updateUpToDate: 'Up to date · v{version}',
        updateCheckFailed: 'Update check failed — try again later',
        updateViewRelease: 'Release page',
        imagePasted: '🖼 User sent an image: {path}',
    };
    const zh = {
        token: 'TOKEN HUD',
        live: '实时',
        stats: '统计',
        close: '收起',
        byDay: '按日',
        byMonth: '按月',
        all: '全部',
        totalLabel: '累计消耗',
        totalSub: 'token',
        approx: '≈',
        currentPressure: '当前上下文压力',
        cumulativeUsage: '累计消耗',
        expandAll: '展开全部 {count} 个会话',
        collapseAll: '收起，只看当前会话',
        noSessions: '无活动会话',
        waiting: '等待数据…',
        noStats: '暂无统计数据（使用会话后自动记录）',
        noDaily: '暂无按日数据',
        noMonthly: '暂无按月数据',
        loading: '统计数据加载中…',
        input: '输入',
        output: '输出',
        cacheRead: '缓存读',
        cacheWrite: '缓存写',
        pressure: '压力',
        projected: '预计',
        capacity: '容量',
        cost: '成本',
        costTitle: '本会话估算花费',
        today: '今天',
        yesterday: '昨天',
        thisMonth: '本月',
        monthFmt: '{y}/{m}',
        pollLive: '实时 · 累计 {total} · 输出 {out}',
        pollStats: '按日按月统计',
        pricePeak: '高峰价',
        priceOffpeak: '空闲价',
        priceFlat: '标准价',
        balanceTitle: 'DeepSeek 账户余额',
        balanceLabel: '余额',
        balanceApiLabel: '官网余额',
        balanceLocalLabel: '本地余额',
        balanceUnavailable: '未获取',
        balanceRefresh: '刷新账户余额',
        balanceUseOfficial: '使用官网余额',
        budgetLabel: '本月预算',
        budgetOver: '超支',
        disconnected: '连接中断 · {error}',
        timeRange: '时间范围',
        viewSwitch: '视图切换',
        granularity: '统计粒度',
        openPanel: '打开 Token 面板',
        dragHint: '拖拽标题可移动面板',
        hoverHint: '单击打开 · 拖动移动 · 长按位置菜单',
        backToDefault: '回到默认位置',
        backToCustom: '回到自定义位置',
        backToCustomDone: '已回到自定义位置',
        backToCorner: '右下角',
        backToCornerDone: '已回到右下角',
        positionMenu: '位置',
        cornerTL: '左上角',
        cornerTR: '右上角',
        cornerBL: '左下角',
        cornerBR: '右下角',
        customPos: '自定义位置…',
        setAsDefault: '更改默认位置',
        setDefaultHint: '把面板拖到新位置，松手保存为默认',
        defaultSaved: '默认位置已更新',
        defaultSetTo: '默认位置已设为 {pos}',
        cancelMenu: '取消',
        contextBar: '上下文占用 {pct}%',
        trendTitle: '实时趋势',
        sessionTitle: '会话',
        summaryTitle: '汇总',
        peakLabel: '峰值',
        sessionsActive: '{count} 活跃',
        daysCount: '{count} 天',
        monthsCount: '{count} 个月',
        expandDays: '展开全部 {count} 天',
        expandMonths: '展开全部 {count} 个月',
        collapseList: '收起',
        editHint: '点击修改',
        editSaved: '已保存',
        balanceLocalNote: '余额随 token 消耗本地估算递减 · 预算用于本月进度条',
        costNow: '当前花费',
        budgetInput: '修改本月预算',
        balanceInput: '修改本地余额',
        notSet: '未设置',
        costTiny: '¥{yuan}',
        unpriced: '未定价',
        unpricedHint: '未定价模型：{models}（token 已计入，费用未计入）',
        unpricedNote: '未定价（token 已计入，费用未计入）：{models}',
        searchUsageNote: '搜索：精确 {exact} 次 {exactCost} · 估算 {estimated} 次 {estimatedCost} · 未覆盖 {uncovered} 次',
        balanceBasisReset: '计费口径已更新，本地余额基线已重置，已恢复显示官网余额',
        scrubLabel: '拖动查看更早时间',
        hideHud: '隐藏 HUD',
        hideHudRestore: '已隐藏 — 可在 DSH 设置中恢复',
        showHud: '隐藏Token HUD',
        showHudDesc: '开启后隐藏整个 HUD（含右下角胶囊）。',
        settingsTitle: 'Token 面板',
        glassStyle: '玻璃效果',
        glassStyleDesc: '液态玻璃带折射高光；普通磨砂更克制，渲染开销也更低。',
        glassLiquid: '液态玻璃',
        glassFrosted: '普通磨砂',
        updateCheckTitle: '检测更新',
        updateCheckDesc: '从 GitHub Releases 检查插件是否有新版本',
        updateCheckButton: '检查更新',
        updateChecking: '检测中…',
        updateAvailable: '发现新版本 v{latest}（当前 v{current}）',
        updateUpToDate: '已是最新版本 v{version}',
        updateCheckFailed: '检查失败，请稍后再试',
        updateViewRelease: '查看发布页',
        imagePasted: '🖼 用户发来图片：{path}',
    };
    ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'token-panel: locale');
    const t = ctx.locale.bind(NS);
    const host = document.createElement('div');
    host.dataset.tokenPanelHost = '';
    document.body.appendChild(host);
    const root = createRoot(host);
    root.render(_jsx(TokenHud, { t: t, sessionsList: ctx.sessions.list }));
    ctx.effect(() => () => {
        root.unmount();
        host.remove();
    }, 'token-panel: hud');
    // DSH settings page section: a "hide the HUD" switch. Writes the same
    // localStorage flag as the long-press menu item, so the HUD (which polls
    // the snapshot and re-reads the flag) picks it up within a poll tick.
    ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'token-panel',
        order: 100,
        label: () => t('settingsTitle'),
        inject: () => ({ t }),
    }, TokenPanelSettingsSection)), 'token-panel: settings section');
    // Paste/drop-to-image bridge: Ctrl+V or drag-drop an image anywhere in the
    // page → save it via the host route → inject a TEXT message with the file
    // path into the current conversation, so the vision skill (modlens) reads
    // the file. The deepseek adapter drops image blocks and the attachment gate
    // rejects images for text-only models, so the path-in-text route is the
    // supported path. Capture phase: run before the harness's own paste/drop
    // handling so image input never reaches the attachment gate.
    ctx.effect(() => {
        const sendImage = (file) => { void sendPastedImage(file, ctx.sessions, t); };
        const onPaste = (event) => {
            const items = event.clipboardData?.items;
            if (items === undefined)
                return;
            for (const item of items) {
                if (item.kind !== 'file' || !item.type.startsWith('image/'))
                    continue;
                const file = item.getAsFile();
                if (file === null)
                    continue;
                event.preventDefault();
                event.stopPropagation();
                sendImage(file);
                break;
            }
        };
        const onDrop = (event) => {
            const files = event.dataTransfer?.files;
            if (files === undefined || files.length === 0)
                return;
            const file = Array.from(files).find((f) => f.type.startsWith('image/'));
            if (file === undefined)
                return;
            // preventDefault stops the browser's default drop action, but NOT
            // stopPropagation: the harness's own drop handler must still run so it
            // resets its "drag to add" overlay (dragDepth counter). Its canAcceptDrop
            // is false for text-only models, so it will not double-intake.
            event.preventDefault();
            sendImage(file);
        };
        document.addEventListener('paste', onPaste, true);
        document.addEventListener('drop', onDrop, true);
        return () => {
            document.removeEventListener('paste', onPaste, true);
            document.removeEventListener('drop', onDrop, true);
        };
    }, 'token-panel: image bridge');
}
/** Save a pasted image via the host route, then send it to the conversation:
 *  an image block (renders like a multimodal attachment) plus the modlens
 *  description as text; when no description is available, falls back to a
 *  text message carrying the file path so the vision skill can read it. */
async function sendPastedImage(file, sessions, t) {
    try {
        const response = await fetch('/plugins/dsh-token-panel/image-paste', {
            method: 'POST',
            body: file,
            headers: { 'content-type': file.type },
        });
        const result = await response.json();
        if (result.path === undefined) {
            console.warn('token-panel: image paste rejected', result.error);
            return;
        }
        const current = sessions.list.getSnapshot().current;
        const session = current !== undefined ? sessions.binding(current)?.session : undefined;
        if (session === undefined) {
            console.warn('token-panel: no active session for the pasted image');
            return;
        }
        const mediaType = file.type;
        if (result.description !== undefined && result.description.length > 0) {
            const dataUrl = await readAsDataURL(file);
            const data = dataUrl.slice(dataUrl.indexOf(',') + 1);
            await session.prompt([
                { type: 'image', mediaType, data, name: file.name },
                { type: 'text', text: result.description },
            ], 'queue');
        }
        else {
            await session.prompt([{ type: 'text', text: t('imagePasted').replace('{path}', result.path) }], 'queue');
        }
    }
    catch (error) {
        console.warn('token-panel: image paste failed', error);
    }
}
/** Read a File as a base64 data URL. */
function readAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}
