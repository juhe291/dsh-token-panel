<div align="center">

# dsh-token-panel

[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.5.0-blue?style=flat-square)](https://github.com/juhe291/dsh-token-panel/releases)
[![Platform](https://img.shields.io/badge/platform-web-cyan?style=flat-square)](https://github.com/juhe291/dsh-token-panel)
[![Topic: dsh-plugin](https://img.shields.io/badge/topic-dsh--plugin-8A2BE2?style=flat-square)](https://github.com/topics/dsh-plugin)

**实时 Token 消耗 HUD 插件 —— 为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 提供右下角常驻的 Token 仪表盘：实时会话压力、会话花费、历史曲线、按日/按月统计，面板跟随当前对话，可拖拽、可设默认位置。**

🌐 **中文** ｜ [**English**](README.en.md)

</div>

## ✨ 亮点

| 💰 **按模型分别计价** | flash / pro 各自套官方价表，混用模型的会话也估得准 |
|---|---|
| 🧾 **事件账本计价** | 直接读每条 provider usage 的模型、provider 与请求时间；计入 `compaction/summary` 和辅助 LLM 调用；历史金额冻结，改价只影响之后 |
| 🔍 **原生搜索计费** | 捕获 DeepSeek 官方搜索响应里的真实 usage；抓不到时按天记覆盖缺口，可选 `searchEstimateCny` 按次估算并明确标注 |
| ⏱️ **auto 官方时段价** | 按每条用量发生时刻自动套用 DeepSeek 官方价（含 8/17 峰谷改价、9/10 Flash 降价、工作日/周末/法定节假日规则），无需改配置 |
| 🫧 **悬停即见数值** | 实时曲线 Steam 式跟随气泡，统计曲线悬停数据点弹值 |
| 🧊 **液态玻璃面板** | 近乎全透（4% 底色、1.2px 模糊），用圆角矩形 SDF 位移贴图在边缘做明显折射（最大 38px）；悬停出现更小的指针光晕与 88px 局部畸变透镜，移开自动消失；深浅色统一、胶囊同样适配，DSH 设置页可一键切回普通磨砂 |
| 🔄 **检测更新** | DSH 设置页一键检查 GitHub 最新版本；有更新可直达发布页（10 分钟缓存，API 失败自动回退 raw package.json） |
| 🎛️ **时间拖动条** | 实时回看历史曲线，统计翻查更早日期段 |
| ✏️ **点击即改预算 / 余额** | 统计视图行内编辑，余额随 token 消耗本地递减 |
| 🖱️ **拖拽 + 长按位置菜单** | 四角预设 + 自定义默认位置，位置跨刷新记忆 |
| 📊 **按日 / 按月持久化统计** | JSONL 落盘，重启不丢，越用越完整 |

<p align="center">
  <img src="assets/hero.png" alt="dsh-token-panel 封面" width="100%">
</p>

> 📷 封面中的两张面板均为**真实界面截图**（左：实时视图；右：统计视图）。

---

## 安装

### 从 npm 安装（推荐）

```sh
dsh plugin --profile web add dsh-token-panel@0.5.0
```

npm 包直接使用打包好的 `lib/` 产物，**无需本机构建**。命令里的版本号请写**当前最新版**（发布新版本后同步更新此处，见 [发布新版本](#发布新版本)）。

> ⚠️ **为什么要写精确版本号？** 新发布的版本（不足约 24 小时）会被 DSH 的 supply-chain 年龄校验拦截，`@latest` 可能被 pnpm 解析回较早版本；显式写版本号才能保证装到最新且修好的版本。包龄超过门槛后 `@latest` 才可靠。

> ⚠️ **装到了旧版本？** 若安装后版本不是最新，改用精确版本重装（如上命令），并确认 `npm view dsh-token-panel dist-tags.latest` 显示的是最新版。

### 从 GitHub 安装

```sh
dsh plugin --profile web add github:juhe291/dsh-token-panel
```

### 从本地路径安装

```sh
dsh plugin --profile web add C:\path\to\dsh-token-panel
```

安装完成后 **重启 profile**，刷新浏览器，右下角出现 TOKEN 胶囊。

> ⚠️ **pnpm ≥ 10 拦截 Git 构建脚本**：首次安装若提示 `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`，按提示把报错中的 `allowBuilds` 条目加入 profile 目录下的 `pnpm-workspace.yaml`，然后重跑安装命令。这是 pnpm 的安全机制（Git 依赖需要显式允许执行构建脚本），本包已自带 `prepare` 构建脚本与提交好的 `lib/` 产物，允许后即可正常安装。

> ⚠️ **从 GitHub / 本地安装需要 Node ≥ 22.5**：源码安装会执行 `prepare` 构建（pnpm 11.7 由 `packageManager` 字段固定，依赖 `node:sqlite`），Node 20 会构建失败。推荐从 npm 安装——无需构建。

> ⚠️ **`dsh` 命令找不到**：`dsh` 是 DSH 自带的 CLI。若提示"无法将 dsh 识别为命令"，先全局安装：`npm install -g @deepseek-ai/dsh`，然后重开一个终端再执行上面的命令。

### 卸载

```sh
dsh plugin --profile web remove dsh-token-panel
```

> 💡 **一键卸载备用方案**：刚发布的插件（发布不足约 24 小时）可能被 DSH 的 supply-chain 年龄校验拦住 `dsh plugin remove`。此时用随包附带的一键卸载脚本（直接调 pnpm，绕开该校验，并同步清理 bundle 注册）：
> ```sh
> node ~/.dsh/profiles/web/node_modules/dsh-token-panel/scripts/uninstall.mjs
> ```
> 脚本执行完**重启 profile** 生效。约 24 小时后（包龄超过策略门槛）`dsh plugin remove` 恢复正常。

---

## 使用说明

### 面板交互（三种手势互不干扰）

1. **单击胶囊**：打开面板（胶囊显示 压力 + ≈累计 + TPS）
2. **拖动**：按住胶囊或面板头部栏拖动——可以把面板**拖出屏幕边缘**（上下左右都能覆盖出去），但**始终留一条头部栏可见**，随时能抓回来；位置自动记忆，刷新不丢
3. **长按 0.6 秒**（胶囊或面板头部）：弹出位置菜单：

```
┌──────────────────────┐
│ ⌟ 右下角             │ ← 第一项图标/文字随默认位置自动更新
│ ✛ 位置 ▸            │
│ 取消                 │
└──────────────────────┘
   位置二级菜单：
   ├ ⌜ 左上角 / ⌝ 右上角 / ⌞ 左下角 / ⌟ 右下角   ← 预设角落，点即设默认并跳转
   └ ✛ 自定义位置…                               ← 之后拖动面板到任意处松手即保存
```

- **回到默认位置**：第一项文字随已设默认动态变化（如「回到默认位置 · 右上角」「回到自定义位置」），点击跳回
- **预设角落**：点即把面板移到该角并设为默认（用面板实际尺寸，精确贴边）
- **自定义位置**：选择后拖动面板，松手保存为新默认，之后每次刷新都从那里出现
- 点「✕」收起面板时**位置保持不变**（要回默认用长按菜单）

### 实时视图

- 会话行：**主数字 = 当前上下文压力**（k 单位）；灰色 `≈` 小字 = 累计消耗（M 单位，含缓存读）；**绿色 `¥` 数字 = 该会话估算花费**（按会话实际使用的模型计价）
- 点会话行展开详情（输入/输出/缓存读/缓存写、压力/预计/容量、成本、占用进度条）与消耗曲线
- 曲线：**Y 轴自动刻度**（1/2/2.5/5×10ⁿ 取整 + 滞回，空闲时归零，单位标签常驻）+ 网格线 + 最新点虚线引导线与浮动数值标签 + X 轴时间刻度；鼠标移到曲线上任意位置，**跟随气泡**显示该处 token 值（Steam 下载风格）
- 曲线下方**时间拖动条**：向左拖动可回看历史缓冲区内更早时间段的曲线（窗口大小跟随 2m / 5m / 15m），峰值速率与最新值随窗口联动
- 顶部显示窗口内**峰值消耗速率**（t/s）；2m / 5m / 15m 切换曲线时间窗口
- 面板跟随当前对话；「展开全部」显示历史会话（重启后仍保留）

### 统计视图

- 顶部**累计消耗**大字单行显示（token 总数 + ≈¥ 成本）
- **官网余额只读显示 + 本地余额可编辑**：统计视图新增「官网余额」行，来自 `/balance`（DSH 0.3 的 credentials 异步接口 + `{ value }`），带刷新按钮；「本地余额」点击行内编辑（回车保存 / Esc 取消），随 token 消耗本地估算递减，可用「使用官网余额」清除手动基线。旧口径 baseline 自动失效并恢复显示官网余额
- 「按日 / 按月」切换粒度：趋势曲线 + 明细列表（默认收起，点「展开全部」查看）；曲线数据点**悬停弹气泡**显示该日 / 该月 token 值（当前日 / 月不弹，最新点已有标签）；曲线下方**时间拖动条**可查看更早的日期段（默认最近 14 天 / 6 个月）
- 事件账本持久化（按天的 JSONL 增量明细 + `price-ledger.json` 冻结金额 + `ledger-cache.json` 冷会话缓存），重启不丢

### DSH 设置页

- **隐藏 HUD**：隐藏整个面板（含右下角胶囊）
- **玻璃效果**：`液态玻璃`（默认，近乎全透，带 SDF 边缘透镜与指针局部畸变）/ `普通磨砂`（更克制、渲染更轻），点击立即切换并保存在本浏览器
- **检测更新**：从 GitHub Releases 检查最新版本，与当前版本做 semver 比较；有新版本时显示版本号与发布页链接（结果缓存 10 分钟）

---

## 功能总览

右下角一枚迷你胶囊实时显示总 Token 压力，点击展开为可切换的 **实时** / **统计** 双视图仪表盘，配色跟随 DSH 主题（浅色 / 深色自动适配）。面板**跟随当前对话**：切换会话时只显示当前会话；空会话与历史会话默认隐藏，点「展开全部」才显示。

### 🟢 实时视图

| 能力 | 说明 |
|---|---|
| 会话列表 | 每个会话一行：**标题 + 当前上下文压力 + 累计消耗 + 会话花费**，标题来自 DSH 会话标题服务 |
| 会话详情 | 点击展开：输入 / 输出 / 缓存读 / 缓存写、压力 / 预计 / 容量、估算成本、上下文占用进度条（>85% 变红） |
| 实时曲线 | 每会话独立 SVG 面积曲线，带 Y 轴自动刻度（1/2/2.5/5×10ⁿ 取整 + 滞回，空闲归零，单位标签常驻）、X 轴时间刻度、最新点虚线引导线和浮动数值标签，支持 **2m / 5m / 15m** 范围切换；鼠标悬停曲线上任意位置，跟随气泡显示该处 token 值（Steam 风格）；曲线下方**时间拖动条**可回看更早时间段 |
| 峰值速率 | 曲线区顶部显示窗口内峰值消耗速率（t/s） |
| 跟随当前会话 | 默认只显示当前打开的对话；历史会话折叠在「展开全部」后面（重启后仍保留） |
| 空会话过滤 | 新开但 0 token 的对话完全不显示 |
| TPS | 底部栏实时显示生成速度（t/s） |

### 📊 统计视图

| 能力 | 说明 |
|---|---|
| 按日 / 按月 | 独立切换，趋势曲线 + 明细列表（默认收起，点「展开全部」查看全部日期 / 月份） |
| 趋势曲线 | 每日 / 每月消耗的 SVG 曲线，刻度显示日期（M/D），含 Y 轴刻度；数据点**悬停弹气泡**显示该日 / 该月 token 值；下方**时间拖动条**可查看更早日期段（默认最近 14 天 / 6 个月） |
| 累计消耗 | 顶部大字单行汇总：累计 token 总数 + ≈¥ 估算成本 |
| 预算与余额 | 预算 / 本地余额 **点击数值行内编辑**（回车保存 / Esc 取消）；预算显示本月已用 / 总额进度条（超支变红）；官网余额独立只读显示并可刷新，本地余额随 token 消耗本地估算递减，可一键恢复使用官网余额 |
| 持久化 | 事件账本 + 冻结金额 + 冷会话缓存写入磁盘，**重启不丢**，越用越完整 |

> ⚠️ **数字口径提示**：统计视图的「按日 / 按月」是**历史累计消耗**（输入 + 输出 + **缓存读**全部累加），缓存读通常是最大头，所以单日就可能上亿 token（显示 M 单位）；而实时视图的数字是**当前上下文压力**（此刻占用的 token，几十万级，显示 k 单位）。**两个数字不是同一个量**，看到「实时 400k / 统计 100M」的差异是正常的，不要担心。
> 会话行上的 `≈` 小字就是该会话的累计消耗，`¥` 数字是该会话的估算花费，和统计视图口径一致。

### 💰 成本估算

- **按请求逐条计价**：从 DSH 会话事件读取每次 provider 上报的 `usage`（`assistant/message`、`assistant/attempt` 中的 usage，以及 **`compaction/summary` 压缩调用**——后者不在 `tokenUsage` projection 里），用该次请求的**实际路由模型**（`message.source.model`）和 **`step/start` 请求发起时刻**计价；会话中途切换模型、跨峰谷/降价时点都按当时的价算，不会把历史用量按今天的费率重算；fork 继承的 seed usage 不重复计费
- **内置 DeepSeek 官方价表（CNY / 百万 tokens）**：`deepseek-flash` / `deepseek-v4-flash`（含 vision/beta 别名）与 `deepseek-v4-pro`（缓存命中 / 缓存未命中输入 / 输出分别计费）；自动处理 2026-08-17 峰谷改价、2026-09-10 12:00 Flash 降价以及模型改名/旧别名
- **按 provider + model 匹配**：官方价只适用于 `deepseek-official` / `deepseek-account`；同一个模型走第三方中转/网关时不会套官方价（显示未定价）。自定义 `modelPrices` 可用 `provider:model` 键覆盖，优先级高于裸 `model` 键
- **辅助调用也计入**：监听 `llm/stream` 捕获带 `purpose` 的非对话调用（`session-title` / `auto-review` / `timeline-report` 等），usage 写入插件自己的 `aux-usage.jsonl`（不改会话日志）；`compaction` 跳过（已由 `compaction/summary` 计入）
- **历史金额冻结**：每个结算首次计价后写入 `price-ledger.json`；以后修改 `modelPrices` 只影响新调用，不会回写旧账。需要主动重算时：`POST /plugins/dsh-token-panel/reprice?confirm=1`，会先备份为 `price-ledger.before-reprice-<时间戳>.json` 再重算
- **峰谷时段**：北京时间周一至周五（不含中国法定节假日）9:00-12:00、14:00-18:00 为高峰，其余时段（含周末与法定节假日全天）为空闲价；按 UTC 固定换算，不受系统时区影响
- **auto 价格模式**（默认）：无需手动切价，按每条用量发生的时刻套用当时的官方价；底部徽章同步显示「标准价 / 高峰价 / 空闲价」
- `modelPrices` 现在只是**可选的自定义覆盖**（显式配置会覆盖官方价表）；**未匹配到价格的模型不套用 Flash 价** —— token 照常统计，费用显示「未定价」（混合时显示 `+`），不再有全局兜底价
- 估算仅作展示参考，实际以官网账单为准

---

## 配置

配置位于 profile 的 `cordis.patch.yml`（或 `settings.yaml` 的插件分节）：

```yaml
- id: token-panel
  name: dsh-token-panel
  config:
    pollInterval: 1500          # 实时轮询间隔 (ms)
    priceMode: auto             # auto = 按用量发生时刻套官方价表（含历史改价）；flat / peak-offpeak 固定旧手动模式
    # 可选：自定义模型覆盖价（CNY / 百万 token，三档）。不写则用内置官方价表；
    # 不要在这里重复官方价表，否则会覆盖掉按时间生效的官方 schedule。
    # 没匹配到官方价/自定义价的模型显示「未定价」（token 计入但费用不计）。
    # modelPrices:
    #   some-model:
    #     flat:    { hit: 0, miss: 0, output: 0 }
    #     peak:    { hit: 0, miss: 0, output: 0 }
    #     offpeak: { hit: 0, miss: 0, output: 0 }
    budgetMonthly: 0            # 月预算 (CNY)；0 = 关闭（也可在统计视图点击数值直接设置）
    # searchEstimateCny: 0.02    # 可选：未捕获到真实 usage 的搜索按次估算（CNY/次）；0 = 只记未覆盖
    # dataDir: ~/.dsh/cache/dsh-token-panel   # 持久化目录（可选）
```

| 键 | 默认 | 说明 |
|---|---|---|
| `pollInterval` | `1500` | 浏览器实时轮询间隔（毫秒） |
| `priceMode` | `auto` | 计价模式：`auto` 按每条用量的发生时刻套用官方价表（自动处理 8/17、9/10 两次调价和节假日）；`flat` / `peak-offpeak` 固定手动模式 |
| `pricePerM*` / `pricePeak*` / `priceOffpeak*` | 已弃用 | 仅为兼容旧配置保留，不再参与计价；未知模型不套用兜底价 |
| `modelPrices` | `{}` | 可选的自定义覆盖价（flat / peak / offpeak 三档）；键可以是 `model` 或优先级更高的 `provider:model`（如 `openrouter:deepseek-v4-flash`） |
| `budgetMonthly` | `0` | 月预算（CNY），>0 显示预算进度条；也可在统计视图点击数值直接设置 |
| `searchEstimateCny` | `0` | 原生 DeepSeek 搜索的兜底估价（CNY/次）。精确观测到的搜索永远按真实 usage 计费，不会重复估价；只有观测不到的搜索才按此价估算，0 = 不估、仅显示未覆盖次数 |
| `hidden` | `false` | `true` 时隐藏整个面板（含右下角胶囊）；也可用长按菜单「隐藏 HUD」或 DSH 设置里的可视化开关，无需改配置 |
| `dataDir` | `~/.dsh/cache/dsh-token-panel` | 持久化用量日志目录 |

> 内置官方价表：2026-08-17 前 flat 旧价、8/17–9/10 的峰谷价、9/10 12:00 起 Flash 新价（Pro 自 8/17 起未变）；高峰仅限北京时间周一至周五（不含中国法定节假日）9:00-12:00、14:00-18:00。其他模型 / 供应商请用 `modelPrices` 自定义。
> **未定价模型**：没有内置官方价也没有 `modelPrices` 条目的模型不会按 Flash 价估算；token 正常计入，费用显示「未定价」或 `¥x.xx+`（加号表示还有未定价用量未计入）。
> **原生 DeepSeek 搜索**：在 `web.search` 的作用域内观察官方 `/anthropic/v1/messages` 响应，拿到真实 usage 时按该次使用的模型和请求时刻入账（`search-usage.jsonl`）；拿不到时只记覆盖缺口（`search-coverage.json`），配置 `searchEstimateCny > 0` 才按次估算。统计视图会同时显示精确 / 估算 / 未覆盖。

---

## 数据存储

主计费来自 DSH 会话事件的逐条 usage；以下为插件数据目录（含旧版 `usage-*.jsonl` 兜底日志）：

```
~/.dsh/cache/dsh-token-panel/
├── usage-2026-08-14.jsonl   # 每日用量日志（增量：输入/输出/缓存读/缓存写/模型）
├── state.json               # 上次用量基线（重启续接，防重复/防丢失）
├── known-sessions.json      # 会话注册表（重启后「展开全部」的历史会话不丢）
├── price-ledger.json        # 已定价结算的冻结金额（改价不回写历史）
├── ledger-cache.json        # 冷会话 ledger 折叠结果（按 persistence revision 校验）
├── aux-usage.jsonl          # 辅助 LLM 调用 usage（标题/审阅等，独立于会话日志）
├── search-usage.jsonl       # 精确捕获的原生 DeepSeek 搜索 usage
└── search-coverage.json     # 未观测到真实 usage 的搜索每日计数（90 天）
```

记录维度：未命中输入、输出、缓存读、缓存写、**模型**（增量）。首次观察到会话时写入完整基线，之后记录增量。现在统计优先从 DSH 会话事件（每条 `assistant/message` 上的 provider usage、实际模型、事件时间）计价，`usage-*.jsonl` 仅作无 `sessionQuery` 时的兜底。

---

## 工作原理

- **Host 面**（`src/index.ts` 入口 / `types.ts` Config 与共享类型 / `service.ts` 核心 Service / `http.ts` 路由）：
  - 聚合 `ctx.tokenMeter.measure()`（压力/表面积）+ `ctx.sessionProjections.snapshot()`（provider 实测用量/容量/构成）+ `ctx.sessionTitle.get()`（会话标题）+ `ctx.credentials.resolve('DEEPSEEK_API_KEY')`（官网余额）
  - 事件账本（`billing.ts`）逐条折叠会话事件里的 provider usage，按实际 provider+model 与官方时间表计价；`price-ledger.json` 冻结历史金额，`ledger-cache.json` 加速冷会话，`aux-usage.jsonl` / `search-usage.jsonl` 记录不经过会话日志的用量
  - 观察 `llm/stream`（`auxiliary-usage.ts`）和 `web.search` 作用域内的 `fetch` 响应（`search-usage.ts`）；不改会话日志，不读取搜索正文或凭据，捕获失败自动降级为覆盖缺口
  - 注册 HTTP 路由：`/plugins/dsh-token-panel/snapshot`（实时）、`/stats`（事件账本统计）、`/balance`（官网余额，5 分钟缓存）、`/reprice`（显式重算，POST + confirm=1）、`/update`（GitHub 版本检测，10 分钟缓存）、`/image-paste`（图片粘贴）
  - 过滤 0 token 的空会话；旧的 `usage-*.jsonl` 仅在 `sessionQuery` 不可用时兜底
- **Client 面**（`src/client/`）：`TokenHud.tsx` + `StatsView.tsx` / `Sparkline.tsx` / `SessionRow.tsx` + `cost.ts` / `format.ts`；body portal 右下角面板，1.5s 轮询实时数据、10s 轮询统计、60s 轮询余额，SVG 曲线 + 设计令牌配色，**中英文 locale** 跟随 DSH 语言设置，通过 `ctx.sessions.list` 跟踪当前会话；预算/余额/玻璃效果存 localStorage（点击数值行内编辑；玻璃效果也可在 DSH 设置页切换）

---

## 开发

```sh
pnpm install
pnpm build            # tsc host + tsc client + tsdown
pnpm verify           # 产物一致性检查（exports/patch/client bundle）
pnpm test             # 36 项回归：计价/账本/辅助调用/搜索捕获/更新检测（Node test runner）
```

### 发布新版本

```sh
pnpm build && pnpm verify
git add -A
git commit -m "feat: ..."
git push
```

---

## 常见问题

**Q: 实时数字和统计数字怎么不一样？**
A: 实时显示的是**当前上下文压力**（几十万级，k 单位）；统计显示的是**历史累计消耗**（含缓存读，上亿级，M 单位）。两个指标口径不同，面板已同时展示（压力 + ≈累计）。

**Q: 成本估算准吗？**
A: 按 DeepSeek 官方价分级估算（缓存命中 / 未命中输入 / 输出分开计价，v4-flash 与 v4-pro 各有价表），仅作参考。权威账单请以 [DeepSeek 官网](https://platform.deepseek.com) 为准。

**Q: 原生 DeepSeek 搜索怎么计费？**
A: 插件在 `web.search` 作用域里观察官方搜索请求的真实响应 `usage`，按实际模型与请求时间计价；拿不到真实 usage 时只记「未覆盖」次数，不会编造 token。配置 `searchEstimateCny > 0` 才会按次估算，并在统计视图分别显示精确 / 估算 / 未覆盖。

**Q: 怎么知道插件有没有新版本？**
A: 打开 DSH 设置 → Token 面板 → 检测更新 → 检查更新。插件会对比 GitHub Releases 的 latest tag 与当前安装版本，并给出发布页链接；结果缓存 10 分钟。

**Q: DeepSeek 之后再调价 / 改模型名要改配置吗？**
A: 不用。默认 `priceMode: auto` 会按每条用量的发生时刻套用内置官方 schedule（已覆盖 2026-08-17 峰谷改价、2026-09-10 Flash 降价和模型别名）；每次请求按当时的模型与价格计算。若官方又有新价格，等插件更新内置价表即可，临时可用 `modelPrices` 覆盖。

**Q: 余额数字为什么和官网对不上？**
A: 统计视图同时显示两行：「官网余额」是 `/balance` 拉取的只读官方余额（可点刷新按钮绕过 5 分钟缓存）；「本地余额」是你手动校准后可随 token 消耗**估算**递减的值（估算价与官网计费可能有细微出入，且不包含折扣/赠送）。不再想用本地余额时点「使用官网余额」即可清除手动基线、回退到官网余额。

**Q: 曲线怎么只有最近几分钟？**
A: 实时曲线是滚动内存窗口（600 点 ≈ 15 分钟），重启清零；统计视图的日/月曲线基于磁盘日志，长期保留。

**Q: 面板里有些会话不见了？**
A: 面板跟随当前对话，且隐藏 0 token 的空会话；历史会话点「展开全部」即可看到。

---

## 许可

[MIT](LICENSE) ｜ 更新记录见 [CHANGELOG.md](CHANGELOG.md)

---

*Made with 🐋 for the DeepSeek Harness plugin ecosystem.*
