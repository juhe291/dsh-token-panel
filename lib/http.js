import { TokenPanelService } from "./service.js";
const WEB_SERVER_KEYS = ['webServer', 'httpServer'];
function json(res, status, body) {
    res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
    });
    res.end(JSON.stringify(body));
}
export function apply(ctx, config) {
    const service = new TokenPanelService(ctx, config);
    service.installAuxiliaryUsageCapture();
    service.installSearchUsageCapture();
    // Warm the event-sourced billing ledger in the background; it never rejects.
    void service.ensureLedgerLoaded();
    let webRegistered = false;
    const registerWebSurface = () => {
        if (webRegistered)
            return;
        const webServer = (ctx.get(WEB_SERVER_KEYS[0]) ?? ctx.get(WEB_SERVER_KEYS[1]));
        if (webServer === undefined)
            return;
        webRegistered = true;
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-token-panel/snapshot',
            handler: async (_req, res) => {
                try {
                    await service.ensureLedgerLoaded();
                    json(res, 200, service.collect());
                }
                catch (error) {
                    ctx.logger.warn(`token-panel: snapshot failed: ${String(error)}`);
                    json(res, 500, { error: String(error) });
                }
            },
        }), 'token-panel: snapshot route');
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-token-panel/stats',
            handler: async (_req, res) => {
                try {
                    await service.ensureLedgerLoaded();
                    json(res, 200, service.collectStats());
                }
                catch (error) {
                    ctx.logger.warn(`token-panel: stats failed: ${String(error)}`);
                    json(res, 500, { error: String(error) });
                }
            },
        }), 'token-panel: stats route');
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-token-panel/reprice',
            handler: async (req, res) => {
                try {
                    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
                    if (req.method !== 'POST' || url.searchParams.get('confirm') !== '1') {
                        json(res, 400, { error: 'POST with ?confirm=1 required (reprices all history with current config)' });
                        return;
                    }
                    const result = await service.repriceHistory();
                    json(res, 200, { ok: true, ...result });
                }
                catch (error) {
                    ctx.logger.warn(`token-panel: reprice failed: ${String(error)}`);
                    json(res, 500, { error: String(error) });
                }
            },
        }), 'token-panel: reprice route');
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-token-panel/balance',
            handler: async (req, res) => {
                try {
                    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
                    const balance = await service.fetchBalance(url.searchParams.get('refresh') === '1');
                    json(res, 200, balance === null
                        ? { available: false }
                        : { available: true, value: balance.value, currency: balance.currency, at: balance.at });
                }
                catch (error) {
                    ctx.logger.warn(`token-panel: balance route failed: ${String(error)}`);
                    json(res, 500, { error: String(error) });
                }
            },
        }), 'token-panel: balance route');
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-token-panel/update',
            handler: async (req, res) => {
                try {
                    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
                    const result = await service.checkForUpdate(url.searchParams.get('force') === '1');
                    json(res, 200, result);
                }
                catch (error) {
                    ctx.logger.warn(`token-panel: update check failed: ${String(error)}`);
                    json(res, 502, { error: String(error) });
                }
            },
        }), 'token-panel: update route');
        ctx.effect(() => webServer.register({
            kind: 'exact',
            path: '/plugins/dsh-token-panel/image-paste',
            handler: async (req, res) => {
                try {
                    if (req.method !== 'POST') {
                        json(res, 405, { error: 'POST only' });
                        return;
                    }
                    const { path } = await service.savePastedImage(req);
                    json(res, 200, { path });
                }
                catch (error) {
                    ctx.logger.warn(`token-panel: image-paste route failed: ${String(error)}`);
                    json(res, 500, { error: String(error) });
                }
            },
        }), 'token-panel: image-paste route');
    };
    registerWebSurface();
    ctx.on('internal/service', (name) => {
        if (WEB_SERVER_KEYS.includes(name)) {
            registerWebSurface();
        }
    });
}
