window.__ModuleLoader__.load({
	id: "dsh-token-panel",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom_client = require("react-dom/client");
		let react = require("react");
		//#region \0dsh-css:client/TokenHud.module.css.mjs
		const css = "html{--token-panel-mono:\"Cascadia Code\", \"Consolas\", \"SF Mono\", \"JetBrains Mono\", monospace}.VkQTYq_host{z-index:2147483000;font-family:var(--token-panel-mono);position:fixed;bottom:18px;right:18px}.VkQTYq_host,.VkQTYq_host :is(button,input,select,textarea,span,div){font-family:var(--token-panel-mono)!important}[data-hud-handle]{position:relative}[data-hud-handle]:after{content:attr(data-hud-hint);white-space:nowrap;border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 58%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 95%, transparent);backdrop-filter:blur(12px);box-shadow:0 6px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);color:var(--dsw-alias-label-secondary);font-family:var(--token-panel-mono);letter-spacing:.05em;opacity:0;pointer-events:none;z-index:40;border-radius:8px;padding:6px 12px;font-size:10px;position:absolute;left:50%;transform:translate(-50%)translateY(2px)}[data-hud-handle]:hover:after{animation:2s forwards VkQTYq_hudHint}@keyframes VkQTYq_hudHint{0%{opacity:0;transform:translate(-50%)translateY(2px)}10%{opacity:1;transform:translate(-50%)translateY(0)}70%{opacity:1;transform:translate(-50%)translateY(0)}to{opacity:0;transform:translate(-50%)translateY(0)}}.VkQTYq_host>[data-hud-handle]:not(.VkQTYq_head):after{top:auto;bottom:calc(100% + 8px)}.VkQTYq_head[data-hud-handle]:after{top:calc(100% - 2px);bottom:auto}.VkQTYq_rowHint{z-index:60;text-overflow:ellipsis;white-space:nowrap;border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 58%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 95%, transparent);backdrop-filter:blur(12px);max-width:320px;box-shadow:0 6px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);color:var(--dsw-alias-label-secondary);font-family:var(--token-panel-mono);letter-spacing:.05em;opacity:0;pointer-events:none;border-radius:8px;padding:6px 12px;font-size:10px;animation:2s forwards VkQTYq_hudHint;position:absolute;overflow:hidden}.VkQTYq_rowHint[data-above]{animation:2s forwards VkQTYq_hudHintUp}@keyframes VkQTYq_hudHintUp{0%{opacity:0;transform:translate(-50%)translateY(calc(-100% - 2px))}10%{opacity:1;transform:translate(-50%)translateY(-100%)}70%{opacity:1;transform:translate(-50%)translateY(-100%)}to{opacity:0;transform:translate(-50%)translateY(-100%)}}.VkQTYq_pressMenu{z-index:30;border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 58%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 95%, transparent);backdrop-filter:blur(16px);min-width:148px;box-shadow:0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);border-radius:10px;flex-direction:column;gap:2px;padding:4px;animation:.12s ease-out VkQTYq_tokenPanelIn;display:flex;position:absolute;bottom:46px;right:0}.VkQTYq_host:has(>.VkQTYq_panel) .VkQTYq_pressMenu{top:58px;bottom:auto}.VkQTYq_toast{z-index:30;border:1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 95%, transparent);backdrop-filter:blur(16px);max-width:260px;box-shadow:0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);color:var(--dsw-alias-label-primary);letter-spacing:.04em;pointer-events:none;border-radius:8px;padding:8px 12px;font-size:11px;animation:.12s ease-out VkQTYq_tokenPanelIn;position:absolute;bottom:46px;right:0}.VkQTYq_pressMenu,.VkQTYq_toast,.VkQTYq_rowHint,[data-hud-handle]:after{border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 45%, #ffffff4d);background:linear-gradient(148deg, #ffffff47 0%, #ffffff0a 30%, transparent 54%), color-mix(in srgb, var(--dsw-alias-bg-module-platform) 82%, transparent);backdrop-filter:blur(24px)saturate(1.75)brightness(1.04);box-shadow:inset 0 1px 0 #ffffff75, inset 0 -1px 0 #ffffff14, 0 10px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent), 0 24px 56px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent)}.VkQTYq_host:has(>.VkQTYq_panel) .VkQTYq_toast{top:58px;bottom:auto}.VkQTYq_pressMenuItem{color:var(--dsw-alias-label-primary);font:inherit;letter-spacing:.04em;text-align:left;cursor:pointer;background:0 0;border:none;border-radius:7px;justify-content:space-between;align-items:center;gap:10px;padding:8px 12px;font-size:12px;transition:background .12s;display:flex}.VkQTYq_pressMenuItem:hover{background:var(--dsw-alias-interactive-bg-hover)}.VkQTYq_pressMenuLabel{align-items:center;gap:8px;display:inline-flex}.VkQTYq_pressMenuCaret{color:var(--dsw-alias-label-tertiary);font-size:10px}.VkQTYq_pressSubMenu{border-left:2px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-layer-2) 50%, transparent);border-radius:0 8px 8px 0;flex-direction:column;gap:2px;margin:0 6px 2px;padding:4px;display:flex}.VkQTYq_chip{isolation:isolate;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);background:radial-gradient(110% 120% at 18% -30%, #ffffff7a, transparent 52%), linear-gradient(155deg, color-mix(in srgb, var(--dsw-alias-bg-module-platform) 52%, transparent), color-mix(in srgb, var(--dsw-alias-bg-module-platform) 22%, transparent));backdrop-filter:blur(22px)saturate(1.85)brightness(1.06);height:34px;box-shadow:inset 0 1px 0 #ffffff8f, inset 0 -1px 0 #ffffff1a, 0 8px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent), 0 20px 46px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);color:var(--dsw-alias-label-secondary);font:inherit;letter-spacing:.12em;cursor:pointer;border-radius:999px;align-items:center;gap:8px;padding:0 14px;font-size:11px;font-weight:600;transition:border-color .15s,box-shadow .15s,transform .12s;display:inline-flex;position:relative;overflow:hidden}.VkQTYq_chip:before{content:\"\";z-index:0;border-radius:inherit;pointer-events:none;background:linear-gradient(112deg,#ffffff3d 0%,#ffffff0a 22%,#0000 44%);transition:transform .42s;position:absolute;inset:0}.VkQTYq_chip>*{z-index:1;position:relative}.VkQTYq_chip:hover:before{transform:translate(22%)}.VkQTYq_chip:hover{border-color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 1px 0 #ffffff9e, inset 0 -1px 0 #ffffff1f, 0 0 24px color-mix(in srgb, var(--dsw-alias-state-business-primary) 32%, transparent), 0 16px 36px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);transform:translateY(-1px)}.VkQTYq_chip:focus-visible,.VkQTYq_closeButton:focus-visible,.VkQTYq_rowHead:focus-visible,.VkQTYq_rangeButton:focus-visible,.VkQTYq_balanceRefresh:focus-visible,.VkQTYq_balanceReset:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.VkQTYq_chipDot{background:var(--dsw-alias-state-business-primary);width:7px;height:7px;box-shadow:0 0 8px var(--dsw-alias-state-business-primary);border-radius:50%;animation:1.4s ease-in-out infinite VkQTYq_tokenPanelPulse}.VkQTYq_chipLabel{color:var(--dsw-alias-label-tertiary)}.VkQTYq_chipValue{color:var(--dsw-alias-state-business-primary);font-weight:700}.VkQTYq_chipCumulative{color:var(--dsw-alias-label-tertiary);letter-spacing:.04em;font-size:10px;font-weight:500}.VkQTYq_chipTps{color:var(--dsw-alias-state-success-primary);letter-spacing:.02em;font-size:10px;font-weight:500}@keyframes VkQTYq_tokenPanelPulse{0%,to{opacity:.45}50%{opacity:1}}@keyframes VkQTYq_tokenPanelIn{0%{opacity:0}to{opacity:1}}.VkQTYq_panel{isolation:isolate;box-sizing:border-box;border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 48%, transparent);background:radial-gradient(120% 92% at 12% -10%, #ffffff5c, transparent 48%), linear-gradient(152deg, color-mix(in srgb, var(--dsw-alias-bg-module-platform) 62%, transparent) 0%, color-mix(in srgb, var(--dsw-alias-bg-module-platform) 32%, transparent) 48%, color-mix(in srgb, var(--dsw-alias-bg-module-platform) 44%, transparent) 100%);backdrop-filter:blur(24px)saturate(1.75)brightness(1.04);width:360px;max-height:min(72dvh,560px);box-shadow:inset 0 1px 0 #ffffff85, inset 0 -1px 0 #ffffff1a, 0 12px 34px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent), 0 40px 90px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);border-radius:20px;flex-direction:column;animation:.18s ease-out VkQTYq_tokenPanelIn;display:flex;position:relative;overflow:hidden}.VkQTYq_panel:before{content:\"\";z-index:0;border-radius:inherit;pointer-events:none;background:linear-gradient(112deg, #fff3 0%, #ffffff0a 18%, transparent 36%), radial-gradient(55% 40% at 94% 0%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent), transparent 72%);opacity:.82;position:absolute;inset:0}.VkQTYq_panel:after{content:\"\";z-index:2;pointer-events:none;background:linear-gradient(90deg,#0000,#ffffffbd,#0000);height:1px;position:absolute;top:0;left:18px;right:18px}.VkQTYq_panel>*{z-index:1;position:relative}.VkQTYq_head{border-bottom:1px solid var(--dsw-alias-border-l2);cursor:grab;touch-action:none;user-select:none;align-items:center;gap:10px;padding:12px 16px;display:flex}.VkQTYq_head:active{cursor:grabbing}.VkQTYq_title{min-width:0;color:var(--dsw-alias-label-primary);letter-spacing:.18em;cursor:grab;touch-action:none;user-select:none;flex:1;align-self:stretch;align-items:center;gap:7px;font-size:12px;font-weight:700;display:inline-flex}.VkQTYq_title:active{cursor:grabbing}.VkQTYq_titleMark{background:var(--dsw-alias-state-business-primary);width:8px;height:8px;box-shadow:0 0 8px var(--dsw-alias-state-business-primary);transform:rotate(45deg)}.VkQTYq_viewBar{background:color-mix(in srgb, var(--dsw-alias-bg-skeleton) 55%, transparent);border-radius:9px;gap:1px;padding:2px;display:inline-flex}.VkQTYq_viewButton{color:var(--dsw-alias-label-tertiary);font:inherit;letter-spacing:.08em;cursor:pointer;background:0 0;border:none;border-radius:7px;padding:3px 13px;font-size:11px;transition:color .12s,background .12s}.VkQTYq_viewButton:hover{color:var(--dsw-alias-label-primary)}.VkQTYq_viewButton[data-active=true]{background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent);font-weight:700}.VkQTYq_closeButton{width:30px;height:30px;color:var(--dsw-alias-label-tertiary);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:8px;justify-content:center;align-items:center;font-size:13px;transition:color .12s,border-color .12s;display:inline-flex}.VkQTYq_closeButton:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}.VkQTYq_section{margin-bottom:12px}.VkQTYq_section:last-child{margin-bottom:0}.VkQTYq_section+.VkQTYq_section{border-top:1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 45%, transparent);padding-top:12px}.VkQTYq_sectionLabel{color:var(--dsw-alias-label-secondary);letter-spacing:.04em;justify-content:space-between;align-items:center;gap:8px;padding:0 2px 8px;font-size:13px;display:flex}.VkQTYq_sectionCount{color:var(--dsw-alias-label-tertiary);letter-spacing:.08em;font-size:10px}.VkQTYq_sparkWrap{padding:0 2px}.VkQTYq_peakRow{color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;align-items:baseline;gap:6px;padding:0 2px 10px;font-size:10px;display:flex}.VkQTYq_peakDot{background:var(--dsw-alias-state-business-primary);width:5px;height:5px;box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-business-primary) 60%, transparent);border-radius:50%;align-self:center}.VkQTYq_peakValue{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:700}.VkQTYq_peakUnit{color:var(--dsw-alias-label-tertiary);font-size:10px}.VkQTYq_rangeBar{background:color-mix(in srgb, var(--dsw-alias-bg-skeleton) 55%, transparent);border-radius:9px;gap:1px;padding:2px;display:inline-flex}.VkQTYq_rangeButton{color:var(--dsw-alias-label-tertiary);font:inherit;letter-spacing:.08em;cursor:pointer;background:0 0;border:none;border-radius:7px;padding:2px 11px;font-size:10px;transition:color .12s,background .12s}.VkQTYq_rangeButton:hover{color:var(--dsw-alias-label-primary)}.VkQTYq_rangeButton[data-active=true]{background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent);font-weight:700}.VkQTYq_spark{display:block;overflow:visible}.VkQTYq_sparkTick{fill:var(--dsw-alias-label-tertiary);font-size:9px;font-family:var(--token-panel-mono);letter-spacing:.02em}.VkQTYq_sparkYTick{fill:var(--dsw-alias-label-tertiary);font-size:8px;font-family:var(--token-panel-mono);letter-spacing:.02em}.VkQTYq_sparkUnit{fill:var(--dsw-alias-label-tertiary);font-size:8px;font-family:var(--token-panel-mono);letter-spacing:.06em}.VkQTYq_sparkCurrent{fill:var(--dsw-alias-label-primary-foreground);font-size:8px;font-weight:700;font-family:var(--token-panel-mono)}.VkQTYq_sparkEmpty{color:var(--dsw-alias-label-tertiary);letter-spacing:.08em;justify-content:center;align-items:center;font-size:10px;display:flex}.VkQTYq_scrubberWrap{padding:8px 2px 2px}.VkQTYq_scrubber{-webkit-appearance:none;appearance:none;background:color-mix(in srgb, var(--dsw-alias-border-l2) 70%, transparent);cursor:pointer;border-radius:2px;outline:none;width:100%;height:3px;display:block}.VkQTYq_scrubber::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;background:var(--dsw-alias-bg-module-platform);border:2px solid var(--dsw-alias-state-business-primary);width:12px;height:12px;box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);border-radius:50%}.VkQTYq_scrubber::-moz-range-thumb{background:var(--dsw-alias-bg-module-platform);border:2px solid var(--dsw-alias-state-business-primary);width:10px;height:10px;box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);border-radius:50%}.VkQTYq_settingsRow{justify-content:space-between;align-items:center;gap:12px;padding:4px 0;display:flex}.VkQTYq_settingsText{flex-direction:column;gap:2px;min-width:0;display:flex}.VkQTYq_settingsTitle{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600}.VkQTYq_settingsDesc{color:var(--dsw-alias-label-tertiary);font-size:11px}.VkQTYq_settingsSwitch{border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 60%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-skeleton) 70%, transparent);cursor:pointer;border-radius:10px;flex:none;width:36px;height:20px;padding:0;transition:background .14s;position:relative}.VkQTYq_settingsSwitch[data-on=true]{background:var(--dsw-alias-state-success-primary);border-color:#0000}.VkQTYq_settingsThumb{background:var(--dsw-alias-bg-module-platform);border-radius:50%;width:14px;height:14px;transition:transform .14s;position:absolute;top:2px;left:2px;box-shadow:0 1px 3px #00000040}.VkQTYq_settingsSwitch[data-on=true] .VkQTYq_settingsThumb{transform:translate(16px)}.VkQTYq_glassChoice{border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 48%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-skeleton) 58%, transparent);border-radius:9px;flex:none;gap:2px;padding:2px;display:inline-flex}.VkQTYq_glassChoiceButton{color:var(--dsw-alias-label-tertiary);font:inherit;white-space:nowrap;cursor:pointer;background:0 0;border:none;border-radius:6px;padding:4px 10px;font-size:11px;line-height:1.2;transition:color .12s,background .12s,box-shadow .12s}.VkQTYq_glassChoiceButton:hover{color:var(--dsw-alias-label-primary)}.VkQTYq_glassChoiceButton[data-active=true]{color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent);font-weight:600}.VkQTYq_glassChoiceButton:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}.VkQTYq_updateButton{border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 55%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 60%, transparent);color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;border-radius:8px;flex:none;padding:5px 12px;font-size:11px;transition:color .12s,border-color .12s,background .12s}.VkQTYq_updateButton:hover:not(:disabled){border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent)}.VkQTYq_updateButton:disabled{opacity:.6;cursor:default}.VkQTYq_updateButton:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}.VkQTYq_updateStatus{color:var(--dsw-alias-label-tertiary);margin:-2px 0 6px;font-size:11px;line-height:1.4}.VkQTYq_updateStatus[data-available=true]{color:var(--dsw-alias-state-business-primary)}.VkQTYq_updateLink{color:inherit;text-underline-offset:2px;text-decoration:underline}.VkQTYq_body{flex:1;min-height:0;padding:8px 14px 16px;overflow-y:auto}.VkQTYq_empty{text-align:center;color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;padding:18px 8px;font-size:11px;display:block}.VkQTYq_row{border-bottom:1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 60%, transparent);padding:2px 0}.VkQTYq_row:last-child{border-bottom:none}.VkQTYq_rowHead{box-sizing:border-box;width:100%;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;text-align:left;background:0 0;border:none;border-radius:8px;align-items:center;gap:10px;padding:9px 8px;font-size:12px;display:flex}.VkQTYq_rowHead:hover{background:var(--dsw-alias-interactive-bg-hover)}.VkQTYq_rowName{min-width:0;color:var(--dsw-alias-label-secondary);flex:1;overflow:hidden}.VkQTYq_rowTitle{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;display:block;overflow:hidden}.VkQTYq_rowSub{color:var(--dsw-alias-label-tertiary);letter-spacing:.08em;margin-top:2px;font-size:9px;display:block}.VkQTYq_rowTokensWrap{flex:none;align-items:baseline;gap:8px;display:inline-flex}.VkQTYq_rowTokens{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:700}.VkQTYq_rowCumulative{color:var(--dsw-alias-label-tertiary);letter-spacing:.04em;font-size:9px}.VkQTYq_rowCost{color:var(--dsw-alias-state-success-primary);letter-spacing:.02em;font-size:11px;font-weight:600}.VkQTYq_moreButton{box-sizing:border-box;border:1px solid color-mix(in srgb, var(--dsw-alias-border-l3) 55%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-skeleton) 30%, transparent);width:100%;color:var(--dsw-alias-label-secondary);font:inherit;letter-spacing:.06em;cursor:pointer;border-radius:10px;justify-content:center;align-items:center;gap:6px;margin:6px 0 0;padding:7px 12px;font-size:11px;transition:border-color .12s,color .12s,background .12s;display:flex}.VkQTYq_moreButton:hover{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-primary);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent)}.VkQTYq_moreCaret{color:var(--dsw-alias-label-tertiary);font-size:8px}.VkQTYq_rowPulse{background:var(--dsw-alias-label-tertiary);border-radius:50%;flex:none;width:6px;height:6px}.VkQTYq_rowPulse[data-live=true]{background:var(--dsw-alias-state-business-primary);box-shadow:0 0 6px var(--dsw-alias-state-business-primary);animation:1.4s ease-in-out infinite VkQTYq_tokenPanelPulse}.VkQTYq_rowDetail{padding:4px 10px 12px}.VkQTYq_detailLine{grid-template-columns:1fr 1fr;gap:8px 18px;margin-bottom:10px;display:grid}.VkQTYq_detailItem{justify-content:space-between;align-items:baseline;gap:8px;display:flex}.VkQTYq_detailLabel{color:var(--dsw-alias-label-tertiary);letter-spacing:.06em;flex:none;font-size:10px}.VkQTYq_detailItem .VkQTYq_mono{color:var(--dsw-alias-label-secondary);text-align:right;font-size:11px}.VkQTYq_barTrack{background:var(--dsw-alias-bg-skeleton);border-radius:2px;height:4px;margin-top:2px;overflow:hidden}.VkQTYq_barFill{background:var(--dsw-alias-state-business-primary);height:100%;box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent);border-radius:2px;transition:width .4s;display:block}.VkQTYq_barFill[data-hot=true]{background:var(--dsw-alias-state-error-primary);box-shadow:0 0 8px color-mix(in srgb, var(--dsw-alias-state-error-primary) 50%, transparent)}.VkQTYq_foot{border-top:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-tertiary);letter-spacing:.1em;justify-content:space-between;align-items:flex-start;gap:8px;padding:7px 16px;font-size:9px;display:flex}.VkQTYq_footCol{flex-direction:column;gap:3px;min-width:0;display:flex}.VkQTYq_footRightCol{text-align:right;align-items:flex-end}.VkQTYq_footSecond{align-items:center;gap:6px;display:inline-flex}.VkQTYq_foot .VkQTYq_mono{color:var(--dsw-alias-label-tertiary);font-size:9px}.VkQTYq_footDate{color:var(--dsw-alias-label-tertiary);letter-spacing:.08em;font-size:9px}.VkQTYq_footTps{color:var(--dsw-alias-state-success-primary);letter-spacing:.02em}.VkQTYq_footPrice{letter-spacing:.06em;border-radius:999px;padding:1px 6px;font-size:9px}.VkQTYq_footPrice[data-mode=peak]{background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent);color:var(--dsw-alias-state-error-primary)}.VkQTYq_footPrice[data-mode=offpeak]{background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent);color:var(--dsw-alias-state-success-primary)}.VkQTYq_footPrice[data-mode=flat]{background:color-mix(in srgb, var(--dsw-alias-label-secondary) 14%, transparent);color:var(--dsw-alias-label-secondary)}.VkQTYq_footBalance{color:var(--dsw-alias-state-business-primary);font-weight:700}.VkQTYq_footCost{color:var(--dsw-alias-label-tertiary);letter-spacing:.04em}.VkQTYq_footCost b{color:var(--dsw-alias-label-primary);font-size:11px;font-weight:700}.VkQTYq_mono{font-variant-numeric:tabular-nums}.VkQTYq_statsBody{flex:1;min-height:0;padding:8px 14px 16px;overflow-y:auto}.VkQTYq_statsBody .VkQTYq_viewBar{margin:0}.VkQTYq_statsSparkWrap,.VkQTYq_statsTotal{padding:0 2px 8px}.VkQTYq_statsTotalLabel{color:var(--dsw-alias-label-primary);letter-spacing:.06em;font-size:15px;font-weight:700}.VkQTYq_statsTotalRow{white-space:nowrap;align-items:baseline;gap:8px;display:flex}.VkQTYq_statsTotal .VkQTYq_mono{color:var(--dsw-alias-state-business-primary);font-size:22px;font-weight:700}.VkQTYq_statsTotalSub{color:var(--dsw-alias-label-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;overflow:hidden}.VkQTYq_editRow{align-items:center;gap:12px;padding:2px 2px 0;display:flex}.VkQTYq_editLabel{width:56px;color:var(--dsw-alias-label-secondary);letter-spacing:.06em;flex:none;font-size:11px}.VkQTYq_budgetWrap{margin-bottom:2px}.VkQTYq_budgetWrap .VkQTYq_editRow .VkQTYq_editValue{margin-left:auto}.VkQTYq_budgetTrack{background:var(--dsw-alias-bg-skeleton);border:1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 60%, transparent);border-radius:3px;width:100%;height:6px;display:block;overflow:hidden}.VkQTYq_budgetFill{background:var(--dsw-alias-state-success-primary);height:100%;box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-success-primary) 50%, transparent);border-radius:3px;transition:width .4s;display:block}.VkQTYq_budgetFill[data-over=true]{background:var(--dsw-alias-state-error-primary);box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-error-primary) 50%, transparent)}.VkQTYq_editValue{text-align:center;min-width:72px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;cursor:pointer;border:1px dashed #0000;border-radius:7px;flex:none;padding:3px 8px;font-size:12px;font-weight:600;transition:border-color .12s,background .12s}.VkQTYq_editValue:hover{border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent)}.VkQTYq_editRow.VkQTYq_balance .VkQTYq_editValue,.VkQTYq_balanceEditRow .VkQTYq_editValue{color:var(--dsw-alias-state-business-primary)}.VkQTYq_balanceApiRow{gap:6px;margin-bottom:1px}.VkQTYq_balanceApiValue{min-width:72px;color:var(--dsw-alias-state-success-primary);font-variant-numeric:tabular-nums;text-align:center;flex:none;padding:3px 8px;font-size:12px;font-weight:600}.VkQTYq_balanceApiValue[data-placeholder]{color:var(--dsw-alias-label-tertiary);font-weight:400}.VkQTYq_balanceRefresh,.VkQTYq_balanceReset{border:1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 70%, transparent);color:var(--dsw-alias-label-secondary);font:inherit;cursor:pointer;background:0 0;border-radius:7px;padding:3px 8px;font-size:11px;line-height:1.1;transition:color .12s,border-color .12s,background .12s}.VkQTYq_balanceRefresh:hover:not(:disabled),.VkQTYq_balanceReset:hover{border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent);color:var(--dsw-alias-label-primary)}.VkQTYq_balanceRefresh:disabled{opacity:.55;cursor:default}.VkQTYq_balanceReset{margin-left:auto}.VkQTYq_editValue[data-placeholder]{color:var(--dsw-alias-label-tertiary);border-style:dashed;border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 45%, transparent);font-weight:400}.VkQTYq_editInput{text-align:center;width:96px;font-family:var(--token-panel-mono);font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-state-business-primary);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 25%, transparent);border-radius:7px;outline:none;flex:none;padding:3px 8px;font-size:12px;font-weight:600}.VkQTYq_editNote{color:var(--dsw-alias-label-tertiary);letter-spacing:.06em;padding:2px 2px 0;font-size:9px;line-height:1.7}.VkQTYq_statRow{align-items:center;gap:10px;padding:5px 2px;display:flex}.VkQTYq_statLabel{width:56px;color:var(--dsw-alias-label-secondary);letter-spacing:.04em;text-overflow:ellipsis;white-space:nowrap;flex:none;font-size:11px;overflow:hidden}.VkQTYq_statBarTrack{background:var(--dsw-alias-bg-skeleton);border-radius:3px;flex:1;height:10px;overflow:hidden}.VkQTYq_statBarFill{background:linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent), var(--dsw-alias-state-business-primary));border-radius:3px;height:100%;transition:width .4s;display:block}.VkQTYq_statValue{text-align:right;width:52px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;flex:none;font-size:11px;font-weight:700}.VkQTYq_statCost{text-align:right;width:70px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;flex:none;font-size:9px}body[data-ds-dark-theme] .VkQTYq_panel{border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 34%, transparent);background:radial-gradient(120% 92% at 12% -10%, #ffffff1f, transparent 48%), linear-gradient(152deg, color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 68%, transparent) 0%, color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 52%, transparent) 50%, color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 60%, transparent) 100%);backdrop-filter:blur(26px)saturate(1.55)brightness(1.08);box-shadow:inset 0 1px #ffffff24,inset 0 -1px #0000004d,0 14px 38px #00000080,0 40px 90px #0009}body[data-ds-dark-theme] .VkQTYq_panel:before{opacity:.6}body[data-ds-dark-theme] .VkQTYq_panel:after{opacity:.7}body[data-ds-dark-theme] .VkQTYq_chip{background:radial-gradient(110% 120% at 18% -30%, #ffffff26, transparent 52%), linear-gradient(155deg, color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 62%, transparent), color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 38%, transparent));backdrop-filter:blur(24px)saturate(1.6)brightness(1.06);box-shadow:inset 0 1px #ffffff29,inset 0 -1px #00000040,0 10px 32px #00000080,0 24px 52px #00000052}body[data-ds-dark-theme] [data-hud-handle]:after,body[data-ds-dark-theme] .VkQTYq_rowHint,body[data-ds-dark-theme] .VkQTYq_pressMenu,body[data-ds-dark-theme] .VkQTYq_toast{background:linear-gradient(148deg, #ffffff1f 0%, #ffffff05 30%, transparent 54%), color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 82%, transparent);backdrop-filter:blur(24px)saturate(1.6)brightness(1.05);box-shadow:inset 0 1px #ffffff29,inset 0 -1px #0003,0 10px 26px #00000080,0 24px 52px #00000052}body[data-ds-dark-theme] .VkQTYq_chipDot,body[data-ds-dark-theme] .VkQTYq_titleMark{box-shadow:0 0 6px color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent)}body[data-ds-dark-theme] .VkQTYq_peakDot,body[data-ds-dark-theme] .VkQTYq_rowPulse[data-live=true]{box-shadow:0 0 4px color-mix(in srgb, var(--dsw-alias-state-business-primary) 40%, transparent)}body[data-ds-dark-theme] .VkQTYq_budgetFill{box-shadow:0 0 4px color-mix(in srgb, var(--dsw-alias-state-success-primary) 26%, transparent)}body[data-ds-dark-theme] .VkQTYq_budgetFill[data-over=true]{box-shadow:0 0 4px color-mix(in srgb, var(--dsw-alias-state-error-primary) 26%, transparent)}body[data-ds-dark-theme] .VkQTYq_spark stop:first-child{stop-opacity:.13}body[data-ds-dark-theme] .VkQTYq_spark stop:last-child{stop-opacity:.01}.VkQTYq_host[data-glass=frosted] .VkQTYq_panel{border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 58%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 50%, transparent);backdrop-filter:blur(14px)saturate(1.35);box-shadow:0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent), 0 32px 72px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);border-radius:14px}.VkQTYq_host[data-glass=frosted] .VkQTYq_panel:before,.VkQTYq_host[data-glass=frosted] .VkQTYq_panel:after,.VkQTYq_host[data-glass=frosted] .VkQTYq_chip:before{display:none}.VkQTYq_host[data-glass=frosted] .VkQTYq_chip{background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 36%, transparent);backdrop-filter:blur(16px)saturate(1.4);box-shadow:0 8px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent)}.VkQTYq_host[data-glass=frosted] .VkQTYq_chip:hover{box-shadow:0 0 20px color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent)}.VkQTYq_host[data-glass=frosted] .VkQTYq_pressMenu,.VkQTYq_host[data-glass=frosted] .VkQTYq_toast,.VkQTYq_host[data-glass=frosted] .VkQTYq_rowHint,.VkQTYq_host[data-glass=frosted] [data-hud-handle]:after{border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 58%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 95%, transparent);backdrop-filter:blur(12px);box-shadow:0 6px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent)}body[data-ds-dark-theme] .VkQTYq_host[data-glass=frosted] .VkQTYq_panel{border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 32%, transparent);background:color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 60%, transparent);backdrop-filter:blur(14px)saturate(1.14);box-shadow:0 12px 32px #00000073,0 32px 72px #0000008c}body[data-ds-dark-theme] .VkQTYq_host[data-glass=frosted] .VkQTYq_chip{background:color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 44%, transparent);backdrop-filter:blur(16px)saturate(1.25);box-shadow:0 8px 28px #00000073}body[data-ds-dark-theme] .VkQTYq_host[data-glass=frosted] .VkQTYq_pressMenu,body[data-ds-dark-theme] .VkQTYq_host[data-glass=frosted] .VkQTYq_toast,body[data-ds-dark-theme] .VkQTYq_host[data-glass=frosted] .VkQTYq_rowHint,body[data-ds-dark-theme] .VkQTYq_host[data-glass=frosted] [data-hud-handle]:after{background:color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 74%, transparent);box-shadow:0 6px 18px #00000073}.VkQTYq_glassDefs{pointer-events:none;width:0;height:0;position:absolute;overflow:hidden}.VkQTYq_host[data-glass=liquid]{--tp-glass-halo:0}.VkQTYq_host[data-glass=liquid]:hover{--tp-glass-halo:1}.VkQTYq_host[data-glass=liquid] .VkQTYq_panel{background:linear-gradient(148deg, #ffffff0e 0%, #fff0 32%), color-mix(in srgb, var(--dsw-alias-bg-module-platform) 4%, transparent);backdrop-filter:blur(1.2px)url(#dsh-token-panel-liquid-lens)saturate(1.25)contrast(1.02)brightness(1.02);filter:drop-shadow(0 16px 20px #0000001a)drop-shadow(0 38px 46px #00000014);border-color:#0000;border-radius:24px;box-shadow:inset 0 0 0 .5px #ffffff29,inset 0 1px #ffffff52,inset 0 -1px #ffffff12}.VkQTYq_host[data-glass=liquid] .VkQTYq_panel:before{content:\"\";background:radial-gradient(20px circle at var(--tp-glass-pointer-x,50%) var(--tp-glass-pointer-y,-4%), rgb(255 255 255/calc(.11 * var(--tp-glass-halo,0))), transparent 70%), linear-gradient(to bottom, #ffffff17, transparent 20%);backdrop-filter:blur(.8px)url(#dsh-token-panel-liquid-lens)saturate(1.35)brightness(1.12);opacity:.9;display:block;-webkit-mask-image:radial-gradient(#0000 56%,#000 100%);mask-image:radial-gradient(#0000 56%,#000 100%)}.VkQTYq_host[data-glass=liquid] .VkQTYq_panel:after,.VkQTYq_host[data-glass=liquid] .VkQTYq_chip:after{content:\"\";z-index:2;border-radius:inherit;pointer-events:none;background:radial-gradient(18px circle at var(--tp-glass-pointer-x,50%) var(--tp-glass-pointer-y,0%), rgb(255 255 255/calc(.3 * var(--tp-glass-halo,0))), transparent 68%), linear-gradient(135deg, #ffffff85 0%, #ffffff1a 23%, #ffffff06 52%, #ffffff12 74%, #ffffff4d 100%);-webkit-mask-composite:xor;opacity:.82;width:auto;height:auto;padding:1px;display:block;position:absolute;inset:0;-webkit-mask-image:linear-gradient(#000 0 0),linear-gradient(#000 0 0);mask-image:linear-gradient(#000 0 0),linear-gradient(#000 0 0);-webkit-mask-position:0 0,0 0;mask-position:0 0,0 0;-webkit-mask-size:auto,auto;mask-size:auto,auto;-webkit-mask-repeat:repeat,repeat;mask-repeat:repeat,repeat;-webkit-mask-clip:content-box,border-box;mask-clip:content-box,border-box;-webkit-mask-origin:content-box,border-box;mask-origin:content-box,border-box;mask-composite:exclude;mask-mode:match-source,match-source}.VkQTYq_host[data-glass=liquid] .VkQTYq_glassGlint{left:var(--tp-glass-pointer-x,50%);top:var(--tp-glass-pointer-y,50%);z-index:0;pointer-events:none;opacity:0;backdrop-filter:url(#dsh-token-panel-liquid-pointer-lens)blur(.5px)brightness(1.02)saturate(1.08);background:radial-gradient(circle,#ffffff0f 0%,#ffffff05 40%,#0000 65%);border-radius:50%;width:88px;height:88px;margin:-44px 0 0 -44px;transition:opacity .16s;display:block;position:absolute;-webkit-mask-image:radial-gradient(circle,#000 0% 62%,#0000 100%);mask-image:radial-gradient(circle,#000 0% 62%,#0000 100%)}.VkQTYq_host[data-glass=liquid]:hover .VkQTYq_glassGlint{opacity:1}.VkQTYq_host[data-glass=liquid] .VkQTYq_chip{background:linear-gradient(148deg, #ffffff0b 0%, #fff0 52%), color-mix(in srgb, var(--dsw-alias-bg-module-platform) 3%, transparent);backdrop-filter:blur(1.2px)url(#dsh-token-panel-liquid-chip-lens)saturate(1.3)contrast(1.02)brightness(1.02);filter:drop-shadow(0 10px 14px #0000001a)drop-shadow(0 22px 26px #00000014);border-color:#0000;transform:none;box-shadow:inset 0 0 0 .5px #ffffff29,inset 0 1px #ffffff4d}.VkQTYq_host[data-glass=liquid] .VkQTYq_chip:before{content:\"\";z-index:0;border-radius:inherit;pointer-events:none;backdrop-filter:url(#dsh-token-panel-liquid-chip-lens)blur(1px)saturate(1.35)brightness(1.07);opacity:.85;background:0 0;transition:none;display:block;position:absolute;inset:0;transform:none;-webkit-mask-image:radial-gradient(#0000 44%,#000 100%);mask-image:radial-gradient(#0000 44%,#000 100%)}.VkQTYq_host[data-glass=liquid] .VkQTYq_chip:hover{border-color:#0000;transform:translateY(-1px);box-shadow:inset 0 0 0 .5px #fff3,inset 0 1px #ffffff57}.VkQTYq_host[data-glass=liquid] .VkQTYq_chip:hover:before{transform:none}.VkQTYq_host[data-glass=liquid] .VkQTYq_pressMenu,.VkQTYq_host[data-glass=liquid] .VkQTYq_toast,.VkQTYq_host[data-glass=liquid] .VkQTYq_rowHint,.VkQTYq_host[data-glass=liquid] [data-hud-handle]:after{border-color:color-mix(in srgb, var(--dsw-alias-border-l3) 46%, transparent);background:color-mix(in srgb, var(--dsw-alias-bg-module-platform) 62%, transparent);backdrop-filter:blur(24px)saturate(1.8)brightness(1.03);box-shadow:inset 0 1px 0 #ffffff42, 0 12px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent)}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_panel{background:linear-gradient(148deg, #ffffff09 0%, #fff0 36%), color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 4%, transparent);backdrop-filter:blur(1.2px)url(#dsh-token-panel-liquid-lens)saturate(1.3)contrast(1.02)brightness(1.04);filter:drop-shadow(0 18px 24px #0000007a)drop-shadow(0 42px 52px #0000006b);border-color:#0000;box-shadow:inset 0 0 0 .5px #ffffff0e,inset 0 1px #ffffff1a}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_panel:before{opacity:.55}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_panel:after{background:radial-gradient(18px circle at var(--tp-glass-pointer-x,50%) var(--tp-glass-pointer-y,0%), rgb(255 255 255/calc(.1 * var(--tp-glass-halo,0))), transparent 68%), linear-gradient(135deg, #ffffff3d 0%, #ffffff0d 23%, #ffffff03 52%, #ffffff09 75%, #ffffff21 100%);opacity:.78}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_chip{background:linear-gradient(148deg, #ffffff06 0%, #fff0 52%), color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 4%, transparent);backdrop-filter:blur(1.2px)url(#dsh-token-panel-liquid-chip-lens)saturate(1.3)contrast(1.02)brightness(1.04);filter:drop-shadow(0 12px 16px #0000007a)drop-shadow(0 24px 30px #0000005c);box-shadow:inset 0 0 0 .5px #ffffff0e,inset 0 1px #ffffff1f}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_chip:before{opacity:.55}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_chip:after{background:radial-gradient(14px circle at var(--tp-glass-pointer-x,50%) var(--tp-glass-pointer-y,0%), rgb(255 255 255/calc(.1 * var(--tp-glass-halo,0))), transparent 68%), linear-gradient(135deg, #fff3 0%, #ffffff0b 23%, #ffffff03 52%, #ffffff06 75%, #ffffff1a 100%);opacity:.75}body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_pressMenu,body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_toast,body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] .VkQTYq_rowHint,body[data-ds-dark-theme] .VkQTYq_host[data-glass=liquid] [data-hud-handle]:after{background:color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 76%, transparent);backdrop-filter:blur(24px)saturate(1.6)brightness(1.05);box-shadow:inset 0 1px #ffffff1a,0 12px 28px #00000080}@media (prefers-reduced-motion:reduce){.VkQTYq_chip:before,.VkQTYq_chip:hover:before{transition:none;transform:none}.VkQTYq_glassGlint{transition:none}}";
		const tagId = "dsh-token-panel/TokenHud.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-token-panel";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var TokenHud_module_css_default = {
			"settingsText": "VkQTYq_settingsText",
			"updateStatus": "VkQTYq_updateStatus",
			"detailLine": "VkQTYq_detailLine",
			"detailLabel": "VkQTYq_detailLabel",
			"balanceRefresh": "VkQTYq_balanceRefresh",
			"hudHint": "VkQTYq_hudHint",
			"barFill": "VkQTYq_barFill",
			"foot": "VkQTYq_foot",
			"balance": "VkQTYq_balance",
			"closeButton": "VkQTYq_closeButton",
			"rowHead": "VkQTYq_rowHead",
			"tokenPanelIn": "VkQTYq_tokenPanelIn",
			"settingsDesc": "VkQTYq_settingsDesc",
			"viewBar": "VkQTYq_viewBar",
			"title": "VkQTYq_title",
			"hudHintUp": "VkQTYq_hudHintUp",
			"updateButton": "VkQTYq_updateButton",
			"footCol": "VkQTYq_footCol",
			"statsBody": "VkQTYq_statsBody",
			"chipTps": "VkQTYq_chipTps",
			"pressMenu": "VkQTYq_pressMenu",
			"rangeButton": "VkQTYq_rangeButton",
			"statsTotalSub": "VkQTYq_statsTotalSub",
			"chipCumulative": "VkQTYq_chipCumulative",
			"sectionLabel": "VkQTYq_sectionLabel",
			"sparkUnit": "VkQTYq_sparkUnit",
			"body": "VkQTYq_body",
			"rowTokens": "VkQTYq_rowTokens",
			"moreButton": "VkQTYq_moreButton",
			"viewButton": "VkQTYq_viewButton",
			"rowName": "VkQTYq_rowName",
			"section": "VkQTYq_section",
			"rowPulse": "VkQTYq_rowPulse",
			"sparkTick": "VkQTYq_sparkTick",
			"barTrack": "VkQTYq_barTrack",
			"budgetWrap": "VkQTYq_budgetWrap",
			"budgetFill": "VkQTYq_budgetFill",
			"balanceEditRow": "VkQTYq_balanceEditRow",
			"rowHint": "VkQTYq_rowHint",
			"editInput": "VkQTYq_editInput",
			"pressMenuCaret": "VkQTYq_pressMenuCaret",
			"rowSub": "VkQTYq_rowSub",
			"balanceApiRow": "VkQTYq_balanceApiRow",
			"statRow": "VkQTYq_statRow",
			"glassDefs": "VkQTYq_glassDefs",
			"glassGlint": "VkQTYq_glassGlint",
			"settingsTitle": "VkQTYq_settingsTitle",
			"sparkCurrent": "VkQTYq_sparkCurrent",
			"peakRow": "VkQTYq_peakRow",
			"empty": "VkQTYq_empty",
			"rangeBar": "VkQTYq_rangeBar",
			"footRightCol": "VkQTYq_footRightCol",
			"sparkEmpty": "VkQTYq_sparkEmpty",
			"footBalance": "VkQTYq_footBalance",
			"statsTotalRow": "VkQTYq_statsTotalRow",
			"budgetTrack": "VkQTYq_budgetTrack",
			"editValue": "VkQTYq_editValue",
			"footDate": "VkQTYq_footDate",
			"statLabel": "VkQTYq_statLabel",
			"statValue": "VkQTYq_statValue",
			"row": "VkQTYq_row",
			"statBarFill": "VkQTYq_statBarFill",
			"peakDot": "VkQTYq_peakDot",
			"pressMenuItem": "VkQTYq_pressMenuItem",
			"sectionCount": "VkQTYq_sectionCount",
			"chipDot": "VkQTYq_chipDot",
			"host": "VkQTYq_host",
			"spark": "VkQTYq_spark",
			"footSecond": "VkQTYq_footSecond",
			"statBarTrack": "VkQTYq_statBarTrack",
			"settingsThumb": "VkQTYq_settingsThumb",
			"statCost": "VkQTYq_statCost",
			"balanceReset": "VkQTYq_balanceReset",
			"mono": "VkQTYq_mono",
			"editNote": "VkQTYq_editNote",
			"panel": "VkQTYq_panel",
			"statsSparkWrap": "VkQTYq_statsSparkWrap",
			"editRow": "VkQTYq_editRow",
			"chipLabel": "VkQTYq_chipLabel",
			"rowDetail": "VkQTYq_rowDetail",
			"updateLink": "VkQTYq_updateLink",
			"balanceApiValue": "VkQTYq_balanceApiValue",
			"toast": "VkQTYq_toast",
			"glassChoiceButton": "VkQTYq_glassChoiceButton",
			"moreCaret": "VkQTYq_moreCaret",
			"footTps": "VkQTYq_footTps",
			"sparkWrap": "VkQTYq_sparkWrap",
			"peakValue": "VkQTYq_peakValue",
			"scrubberWrap": "VkQTYq_scrubberWrap",
			"footPrice": "VkQTYq_footPrice",
			"scrubber": "VkQTYq_scrubber",
			"titleMark": "VkQTYq_titleMark",
			"pressSubMenu": "VkQTYq_pressSubMenu",
			"head": "VkQTYq_head",
			"detailItem": "VkQTYq_detailItem",
			"statsTotal": "VkQTYq_statsTotal",
			"sparkYTick": "VkQTYq_sparkYTick",
			"rowTitle": "VkQTYq_rowTitle",
			"glassChoice": "VkQTYq_glassChoice",
			"rowTokensWrap": "VkQTYq_rowTokensWrap",
			"footCost": "VkQTYq_footCost",
			"chip": "VkQTYq_chip",
			"statsTotalLabel": "VkQTYq_statsTotalLabel",
			"settingsRow": "VkQTYq_settingsRow",
			"chipValue": "VkQTYq_chipValue",
			"rowCost": "VkQTYq_rowCost",
			"editLabel": "VkQTYq_editLabel",
			"tokenPanelPulse": "VkQTYq_tokenPanelPulse",
			"pressMenuLabel": "VkQTYq_pressMenuLabel",
			"settingsSwitch": "VkQTYq_settingsSwitch",
			"peakUnit": "VkQTYq_peakUnit",
			"rowCumulative": "VkQTYq_rowCumulative"
		};
		//#endregion
		//#region lib/client/cost.js
		/**
		* Cost math and formatting shared by every HUD view.
		*
		* Host-computed `cost`/`unpricedModels` values are authoritative. The
		* fallbacks here only exist for an older host and never invent a Flash price
		* for a model without an explicit current tier.
		*/
		/** Replace {name} placeholders in a localized template. */
		function fill(template, values) {
			return template.replace(/\{(\w+)\}/g, (match, name) => name in values ? String(values[name]) : match);
		}
		/** Estimate cost from usage buckets against one per-model tier. */
		function estimateTierCost(input, cacheRead, cacheWrite, output, tier) {
			return (input + cacheWrite) / 1e6 * tier.miss + cacheRead / 1e6 * tier.hit + output / 1e6 * tier.output;
		}
		/** Session cost: host-computed historical cost wins. When an old host did not
		*  send `cost`, price only models that have an explicit current tier. Models
		*  without one stay unpriced (never billed as Flash). */
		function estimateRowCost(row, _prices, modelPrices) {
			if (typeof row.cost === "number") return row.cost;
			const modelUsage = row.modelUsage;
			if (modelUsage !== void 0 && Object.keys(modelUsage).length > 0) {
				let total = 0;
				for (const [model, bucket] of Object.entries(modelUsage)) {
					const tier = modelPrices?.[model];
					if (tier === void 0) continue;
					total += estimateTierCost(bucket.i, bucket.cr, bucket.cw, bucket.o, tier);
				}
				return total;
			}
			const usage = row.usage;
			if (usage === void 0) return 0;
			const tier = row.model !== void 0 ? modelPrices?.[row.model] : void 0;
			if (tier === void 0) return 0;
			return estimateTierCost(usage.uncachedInputTokens, usage.cacheReadTokens, usage.cacheWriteTokens, usage.outputTokens, tier);
		}
		/** Aggregate cost of one day/month stat, pricing each model bucket separately. */
		function estimateStatCost(stat, _prices, modelPrices) {
			if (typeof stat.cost === "number") return stat.cost;
			const models = stat.models;
			if (models === void 0 || Object.keys(models).length === 0) return 0;
			let total = 0;
			for (const [model, bucket] of Object.entries(models)) {
				const tier = modelPrices?.[model];
				if (tier === void 0) continue;
				total += estimateTierCost(bucket.i, bucket.cr, bucket.cw, bucket.o, tier);
			}
			return total;
		}
		/** Format a CNY cost for display. Sub-cent amounts show trimmed ¥ decimals
		*  (e.g. ¥0.001); ¥1+ keeps cent precision with thousands separators. */
		function formatCost(cost, t) {
			if (cost <= 0) return "¥0.00";
			if (cost >= 1) {
				const [int = "0", dec = "00"] = cost.toFixed(2).split(".");
				return `¥${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
			}
			if (cost >= .01) return `¥${cost.toFixed(3)}`;
			return fill(t("costTiny"), { yuan: String(parseFloat(cost.toFixed(4))) });
		}
		/** Community pricing convention: an unpriced model is not "free". Show the
		*  unpriced state when nothing could be priced, and `+` for a partial total. */
		function formatCostWithUnpriced(cost, unpriced, t) {
			if (unpriced === void 0 || unpriced.length === 0) return formatCost(cost, t);
			if (cost <= 0) return t("unpriced");
			return `${formatCost(cost, t)}+`;
		}
		function unpricedHint(unpriced, t) {
			return fill(t("unpricedHint"), { models: unpriced.join(", ") });
		}
		//#endregion
		//#region lib/client/format.js
		function formatNumber(value) {
			if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
			if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
			if (value >= 1e3) return `${(value / 1e3).toFixed(1)}k`;
			return String(Math.round(value));
		}
		/** Axis-value formatter: small values keep one decimal (0.5 stays 0.5). */
		function formatAxisNumber(value) {
			if (value >= 1e3) return formatNumber(value);
			if (value >= 10) return String(Math.round(value));
			const rounded = Math.round(value * 10) / 10;
			return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
		}
		/** Compact axis tick: 1.00B → 1B, 500.00M → 500M, 12.3k → 12k. */
		function formatAxisTick(value) {
			if (value >= 1e9) {
				const b = value / 1e9;
				return `${b >= 100 ? Math.round(b) : b >= 10 ? b.toFixed(0) : b.toFixed(1)}B`;
			}
			if (value >= 1e6) {
				const m = value / 1e6;
				return `${m >= 100 ? Math.round(m) : m >= 10 ? m.toFixed(0) : m.toFixed(1)}M`;
			}
			if (value >= 1e3) {
				const k = value / 1e3;
				return `${k >= 100 ? Math.round(k) : k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`;
			}
			return formatAxisNumber(value);
		}
		/** Rough SVG text width at ~9px mono: CJK glyphs are wider than ASCII. */
		function estimateTextW(text) {
			let width = 0;
			for (const ch of text) width += ch.charCodeAt(0) > 11903 ? 10 : 5.6;
			return width;
		}
		/** Format a timestamp as HH:MM:SS. */
		function formatTime(t) {
			const date = new Date(t);
			return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
		}
		/** Format a timestamp as a compact date, e.g. 2026/8/14. */
		function formatDateShort(t) {
			const date = new Date(t);
			return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
		}
		/** Locale-aware date label for a YYYY-MM-DD key (e.g. 8/14). */
		function dateLabel(date, t) {
			const [y, m, d] = date.split("-");
			return `${Number(m)}/${Number(d)}`;
		}
		/** Locale-aware month label for a YYYY-MM key (e.g. 2026/8). */
		function monthLabel(month, t) {
			const [y, m] = month.split("-");
			return fill(t("monthFmt"), {
				y: Number(y),
				m: Number(m)
			});
		}
		/** Occupancy percent for the pressure bar (capacity may be absent). */
		function occupancy(row) {
			const capacity = row.contextWindow;
			if (capacity === void 0 || capacity <= 0) return void 0;
			const pressure = row.projectedTokens ?? row.pressureTokens ?? row.totalTokens;
			return Math.min(100, Math.max(0, pressure / capacity * 100));
		}
		/** Filter history points to the trailing window ending at `now` (optionally
		*  capped at `end`, used when scrubbing back through time). */
		function filterRange(points, now, rangeMs, end) {
			const cutoff = now - rangeMs;
			const upper = end ?? Infinity;
			return points.filter((point) => point.t >= cutoff && point.t <= upper);
		}
		/** Format a timestamp for a day-scale axis (M/D). */
		function formatDateTick(t) {
			const date = new Date(t);
			return `${date.getMonth() + 1}/${date.getDate()}`;
		}
		/** Format a timestamp for a month-scale axis (locale-aware). */
		function formatMonthTick(t, translate) {
			const date = new Date(t);
			return fill(translate("monthFmt"), {
				y: date.getFullYear(),
				m: date.getMonth() + 1
			});
		}
		/** Convert cumulative output samples into per-tick consumption deltas
		*  (idle ticks become 0, so the curve drops to zero when not in use). */
		function toConsumption(points) {
			let previous = points[0]?.output ?? 0;
			return points.map((point, index) => {
				const output = point.output ?? 0;
				const delta = index === 0 ? 0 : Math.max(0, output - previous);
				previous = output;
				return {
					t: point.t,
					total: delta
				};
			});
		}
		/**
		* Sparkline: renders the timestamped history as an SVG area chart with
		* ticks on the bottom axis. Pass `tickFormat` for non-time scales (e.g.
		* daily/monthly stats).
		*/
		//#endregion
		//#region lib/client/Sparkline.js
		/** Round a value up to a "nice" axis number (1/2/2.5/5 × 10^n). */
		function niceCeil(value) {
			if (value <= 0) return 1;
			const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
			const normalized = value / magnitude;
			return (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10) * magnitude;
		}
		function Sparkline({ points, now, width = 336, height = 80, tickFormat = formatTime, hover = false, follow = false, t }) {
			/** Left gutter reserved for the Y-axis value labels. */
			const AXIS_W = 46;
			/** Vertical layout constants (kept in sync with the label positions below):
			*  unit label at y=2, yMax gridline at TOP, yMin gridline at BOT, time ticks
			*  at height-6 — each label gets an even ~25px band so nothing collides. */
			const TOP = 14;
			const BOT = height - 24;
			const plotW = width - AXIS_W;
			const yMaxRef = (0, react.useRef)(1);
			/** Index of the plotted point currently hovered (hover bubble). */
			const [hovered, setHovered] = (0, react.useState)(null);
			/** The svg element, for mapping pointer coords back into viewBox space. */
			const svgRef = (0, react.useRef)(null);
			const path = (0, react.useMemo)(() => {
				if (points.length === 0) return null;
				const ordered = points.length > 1 && points[0].t > points[points.length - 1].t ? [...points].sort((a, b) => a.t - b.t) : points;
				if (ordered.length === 1) {
					const only = ordered[0];
					if (only === void 0) return null;
					const yTop = TOP;
					const yBot = BOT;
					const axisMax = niceCeil(only.total);
					return {
						kind: "dot",
						x: AXIS_W + plotW / 2,
						y: yTop + (yBot - yTop) / 2,
						t: only.t,
						ticks: [{
							t: only.t,
							x: AXIS_W + plotW / 2
						}],
						yMax: axisMax,
						yMid: axisMax / 2,
						yMin: 0,
						latest: only.total,
						coords: [{
							x: AXIS_W + plotW / 2,
							y: yTop + (yBot - yTop) / 2,
							value: only.total,
							t: only.t
						}]
					};
				}
				const rawMax = Math.max(...ordered.map((point) => point.total), 0);
				const current = yMaxRef.current;
				if (rawMax > current || rawMax < current * .5) yMaxRef.current = niceCeil(rawMax);
				const max = yMaxRef.current;
				const min = 0;
				const span = Math.max(max - min, 1);
				const t0 = ordered[0]?.t ?? now;
				const t1 = ordered[ordered.length - 1]?.t ?? now;
				const tSpan = Math.max(t1 - t0, 1);
				const y = (value) => BOT - (value - min) / span * (BOT - TOP);
				const x = (t) => AXIS_W + (t - t0) / tSpan * (plotW - 4);
				const coords = ordered.map((point) => [x(point.t), y(point.total)]);
				const line = coords.map(([xValue, yValue], index) => `${index === 0 ? "M" : "L"}${xValue.toFixed(1)},${yValue.toFixed(1)}`).join(" ");
				const area = `${line} L${width},${BOT} L${AXIS_W},${BOT} Z`;
				const last = coords[coords.length - 1];
				if (last === void 0) return null;
				return {
					kind: "line",
					line,
					area,
					last,
					ticks: follow ? [
						0,
						.5,
						1
					].map((fraction) => {
						const tickTime = t0 + (t1 - t0) * fraction;
						return {
							t: tickTime,
							x: x(tickTime)
						};
					}) : (() => {
						const tickCount = ordered.length <= 3 ? ordered.length : 3;
						return Array.from({ length: tickCount }, (_, i) => Math.round((ordered.length - 1) * i / (tickCount - 1))).map((index) => {
							const point = ordered[Math.max(0, Math.min(ordered.length - 1, index))];
							return {
								t: point.t,
								x: x(point.t)
							};
						});
					})(),
					yMax: max,
					yMid: max / 2,
					yMin: min,
					latest: ordered[ordered.length - 1]?.total ?? 0,
					coords: coords.map(([xValue, yValue], index) => ({
						x: xValue,
						y: yValue,
						value: ordered[index]?.total ?? 0,
						t: ordered[index]?.t ?? now
					}))
				};
			}, [
				points,
				width,
				height,
				now,
				plotW,
				TOP,
				BOT
			]);
			if (path === null) return (0, react_jsx_runtime.jsx)("div", {
				className: TokenHud_module_css_default.sparkEmpty,
				style: {
					width,
					height
				},
				children: t("waiting")
			});
			const yLabels = [
				{
					value: path.yMax,
					y: TOP
				},
				{
					value: path.yMid,
					y: (TOP + BOT) / 2
				},
				{
					value: path.yMin,
					y: BOT
				}
			];
			return (0, react_jsx_runtime.jsxs)("svg", {
				ref: svgRef,
				className: TokenHud_module_css_default.spark,
				viewBox: `0 0 ${width} ${height}`,
				width: "100%",
				height,
				preserveAspectRatio: "none",
				role: "img",
				"aria-label": t("token"),
				children: [
					(0, react_jsx_runtime.jsx)("defs", { children: (0, react_jsx_runtime.jsxs)("linearGradient", {
						id: "tokenSparkFill",
						x1: "0",
						y1: "0",
						x2: "0",
						y2: "1",
						children: [(0, react_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: "var(--dsw-alias-state-business-primary)",
							stopOpacity: "0.32"
						}), (0, react_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: "var(--dsw-alias-state-business-primary)",
							stopOpacity: "0.02"
						})]
					}) }),
					path.kind === "line" && yLabels.map((label) => (0, react_jsx_runtime.jsx)("line", {
						x1: AXIS_W,
						y1: label.y,
						x2: width,
						y2: label.y,
						stroke: "var(--dsw-alias-border-l2)",
						strokeWidth: "1",
						vectorEffect: "non-scaling-stroke",
						opacity: "0.5"
					}, label.y)),
					path.kind === "line" && (0, react_jsx_runtime.jsx)("path", {
						d: path.area,
						fill: "url(#tokenSparkFill)"
					}),
					path.kind === "line" && (0, react_jsx_runtime.jsx)("path", {
						d: path.line,
						fill: "none",
						stroke: "var(--dsw-alias-state-business-primary)",
						strokeWidth: "1.6",
						vectorEffect: "non-scaling-stroke",
						strokeLinejoin: "round",
						strokeLinecap: "round"
					}),
					(0, react_jsx_runtime.jsx)("circle", {
						cx: path.kind === "line" ? path.last[0] : path.x,
						cy: path.kind === "line" ? path.last[1] : path.y,
						r: "3",
						fill: "var(--dsw-alias-bg-module-platform)",
						stroke: "var(--dsw-alias-state-business-primary)",
						strokeWidth: "1.6"
					}),
					(path.kind === "line" || path.kind === "dot") && (() => {
						const cx = path.kind === "line" ? path.last[0] : path.x;
						const cy = path.kind === "line" ? path.last[1] : path.y;
						const text = formatAxisTick(path.latest ?? 0);
						const labelW = text.length * 5 + 8;
						const pillY = cy - 20 < 6 ? cy + 12 : cy - 20;
						const pillX = Math.min(Math.max(cx, AXIS_W + labelW / 2 + 4), width - labelW / 2 - 4);
						return (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							(0, react_jsx_runtime.jsx)("line", {
								x1: AXIS_W,
								y1: cy,
								x2: cx,
								y2: cy,
								stroke: "var(--dsw-alias-state-business-primary)",
								strokeWidth: "1",
								vectorEffect: "non-scaling-stroke",
								strokeDasharray: "3 3",
								opacity: "0.55"
							}),
							(0, react_jsx_runtime.jsx)("line", {
								x1: cx,
								y1: cy,
								x2: cx,
								y2: pillY + (pillY < cy ? 10 : -4),
								stroke: "var(--dsw-alias-state-business-primary)",
								strokeWidth: "1",
								vectorEffect: "non-scaling-stroke",
								strokeDasharray: "2 2",
								opacity: "0.4"
							}),
							(0, react_jsx_runtime.jsx)("rect", {
								x: pillX - labelW / 2,
								y: pillY,
								width: labelW,
								height: 13,
								rx: 6.5,
								fill: "var(--dsw-alias-state-business-primary)",
								opacity: "0.9"
							}),
							(0, react_jsx_runtime.jsx)("text", {
								x: pillX,
								y: pillY + 10,
								textAnchor: "middle",
								className: TokenHud_module_css_default.sparkCurrent,
								children: text
							})
						] });
					})(),
					yLabels.map((label) => (0, react_jsx_runtime.jsx)("text", {
						x: AXIS_W - 5,
						y: label.y + 3,
						textAnchor: "end",
						className: TokenHud_module_css_default.sparkYTick,
						children: formatAxisTick(label.value)
					}, label.y)),
					hover && path.coords.slice(0, -1).map((point, index) => (0, react_jsx_runtime.jsx)("circle", {
						cx: point.x,
						cy: point.y,
						r: 8,
						fill: "transparent",
						pointerEvents: "all",
						onPointerEnter: () => {
							setHovered(index);
						},
						onPointerLeave: () => {
							setHovered((current) => current === index ? null : current);
						}
					}, `hit-${index}`)),
					follow && path.kind === "line" && (0, react_jsx_runtime.jsx)("path", {
						d: path.line,
						fill: "none",
						stroke: "transparent",
						strokeWidth: 14,
						strokeLinecap: "round",
						strokeLinejoin: "round",
						pointerEvents: "all",
						onPointerMove: (event) => {
							const svgEl = svgRef.current;
							if (svgEl === null || path.coords.length === 0) return;
							const rect = svgEl.getBoundingClientRect();
							if (rect.width <= 0) return;
							const x = (event.clientX - rect.left) * (width / rect.width);
							let nearest = 0;
							let best = Infinity;
							for (let index = 0; index < path.coords.length; index++) {
								const distance = Math.abs(path.coords[index].x - x);
								if (distance < best) {
									best = distance;
									nearest = index;
								}
							}
							setHovered(nearest);
						},
						onPointerLeave: () => {
							setHovered(null);
						}
					}),
					(hover || follow) && hovered !== null && (follow || hovered < path.coords.length - 1) && path.coords[hovered] !== void 0 && (() => {
						const point = path.coords[hovered];
						const valueText = formatAxisTick(point.value);
						const labelW = Math.max(30, estimateTextW(valueText) + 14);
						const BUBBLE_H = 18;
						const fitsAbove = point.y - BUBBLE_H - 9 >= 6;
						const by = fitsAbove ? point.y - BUBBLE_H - 9 : Math.min(point.y + 9, height - BUBBLE_H - 2);
						const bx = Math.min(Math.max(point.x, AXIS_W + labelW / 2 + 2), width - labelW / 2 - 2);
						return (0, react_jsx_runtime.jsxs)("g", {
							pointerEvents: "none",
							children: [
								follow && (0, react_jsx_runtime.jsx)("line", {
									x1: point.x,
									y1: TOP,
									x2: point.x,
									y2: BOT,
									stroke: "var(--dsw-alias-state-business-primary)",
									strokeWidth: "1",
									vectorEffect: "non-scaling-stroke",
									strokeDasharray: "2 3",
									opacity: "0.18"
								}),
								(0, react_jsx_runtime.jsx)("line", {
									x1: point.x,
									y1: point.y,
									x2: point.x,
									y2: fitsAbove ? by + BUBBLE_H : by,
									stroke: "var(--dsw-alias-state-business-primary)",
									strokeWidth: "1",
									vectorEffect: "non-scaling-stroke",
									strokeDasharray: "2 2",
									opacity: "0.45"
								}),
								(0, react_jsx_runtime.jsx)("circle", {
									cx: point.x,
									cy: point.y,
									r: "3.5",
									fill: "var(--dsw-alias-bg-module-platform)",
									stroke: "var(--dsw-alias-state-business-primary)",
									strokeWidth: "1.6"
								}),
								(0, react_jsx_runtime.jsx)("rect", {
									x: bx - labelW / 2,
									y: by,
									width: labelW,
									height: BUBBLE_H,
									rx: 6,
									fill: "var(--dsw-alias-bg-module-platform)",
									stroke: "var(--dsw-alias-border-l2)",
									strokeWidth: "1"
								}),
								(0, react_jsx_runtime.jsx)("text", {
									x: bx,
									y: by + 13,
									textAnchor: "middle",
									style: {
										fill: "var(--dsw-alias-label-secondary)",
										fontSize: 10,
										fontWeight: 700,
										fontFamily: "var(--token-panel-mono)"
									},
									children: valueText
								})
							]
						});
					})(),
					(0, react_jsx_runtime.jsx)("text", {
						x: AXIS_W - 5,
						y: 2,
						textAnchor: "end",
						className: TokenHud_module_css_default.sparkUnit,
						children: "tok"
					}),
					path.ticks.map((tick) => (0, react_jsx_runtime.jsx)("text", {
						x: tick.x,
						y: height - 5,
						textAnchor: tick.x < 60 ? "start" : tick.x > width - 60 ? "end" : "middle",
						className: TokenHud_module_css_default.sparkTick,
						children: tickFormat(tick.t)
					}, tick.t))
				]
			});
		}
		/** A slim time scrubber under the live trend / stats curves. `offset` is how
		*  far back from the newest data (0 = live/latest, max = oldest available);
		*  the thumb sits on the right at 0, media-player style. */
		function Scrubber({ offset, max, onChange, t }) {
			if (max <= 0) return null;
			const clamped = Math.min(offset, max);
			return (0, react_jsx_runtime.jsx)("div", {
				className: TokenHud_module_css_default.scrubberWrap,
				children: (0, react_jsx_runtime.jsx)("input", {
					type: "range",
					className: TokenHud_module_css_default.scrubber,
					min: 0,
					max,
					step: max >= 6e4 ? 1e3 : 1,
					value: max - clamped,
					"aria-label": t("scrubLabel"),
					onChange: (event) => {
						onChange(max - Number(event.currentTarget.value));
					}
				})
			});
		}
		//#endregion
		//#region lib/client/SessionRow.js
		/** One session row inside the live view. */
		function SessionRow({ row, prices, modelPrices, rangeMs, now, t, onHint, onHintEnd }) {
			const [open, setOpen] = (0, react.useState)(false);
			const usage = row.usage;
			const cost = estimateRowCost(row, prices, modelPrices);
			const unpriced = row.unpricedModels ?? [];
			const costText = formatCostWithUnpriced(cost, unpriced, t);
			const costHint = unpriced.length > 0 ? unpricedHint(unpriced, t) : t("costTitle");
			const used = occupancy(row);
			const label = row.label !== "" ? row.label : row.sessionId.slice(-8);
			const history = toConsumption(filterRange(row.history ?? [], now, rangeMs));
			const cumulative = usage === void 0 ? void 0 : usage.uncachedInputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens;
			return (0, react_jsx_runtime.jsxs)("div", {
				className: TokenHud_module_css_default.row,
				"data-open": open,
				children: [(0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: TokenHud_module_css_default.rowHead,
					onClick: () => {
						setOpen((current) => !current);
					},
					"aria-expanded": open,
					children: [
						(0, react_jsx_runtime.jsxs)("span", {
							className: TokenHud_module_css_default.rowName,
							onPointerEnter: (event) => {
								onHint(`${row.title ?? ""} ${row.sessionId}`, event.currentTarget);
							},
							onPointerLeave: onHintEnd,
							children: [(0, react_jsx_runtime.jsx)("span", {
								className: TokenHud_module_css_default.rowTitle,
								children: label
							}), row.title !== void 0 && row.title !== "" && (0, react_jsx_runtime.jsx)("span", {
								className: TokenHud_module_css_default.rowSub,
								children: row.sessionId.slice(-8)
							})]
						}),
						(0, react_jsx_runtime.jsxs)("span", {
							className: TokenHud_module_css_default.rowTokensWrap,
							children: [
								(0, react_jsx_runtime.jsx)("span", {
									className: TokenHud_module_css_default.rowTokens,
									onPointerEnter: (event) => {
										onHint(t("currentPressure"), event.currentTarget);
									},
									onPointerLeave: onHintEnd,
									children: formatNumber(row.totalTokens)
								}),
								cumulative !== void 0 && (0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.rowCumulative,
									onPointerEnter: (event) => {
										onHint(t("cumulativeUsage"), event.currentTarget);
									},
									onPointerLeave: onHintEnd,
									children: [t("approx"), formatNumber(cumulative)]
								}),
								usage !== void 0 && (0, react_jsx_runtime.jsx)("span", {
									className: TokenHud_module_css_default.rowCost,
									onPointerEnter: (event) => {
										onHint(costHint, event.currentTarget);
									},
									onPointerLeave: onHintEnd,
									children: costText
								})
							]
						}),
						(0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.rowPulse,
							"data-live": row.live,
							"aria-hidden": true
						})
					]
				}), open && (0, react_jsx_runtime.jsxs)("div", {
					className: TokenHud_module_css_default.rowDetail,
					children: [
						history.length >= 2 && (0, react_jsx_runtime.jsx)(Sparkline, {
							points: history,
							now,
							follow: true,
							t
						}),
						(0, react_jsx_runtime.jsxs)("div", {
							className: TokenHud_module_css_default.detailLine,
							children: [
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("input")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: usage === void 0 ? "—" : formatNumber(usage.uncachedInputTokens)
									})]
								}),
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("output")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: usage === void 0 ? "—" : formatNumber(usage.outputTokens)
									})]
								}),
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("cacheRead")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: usage === void 0 ? "—" : formatNumber(usage.cacheReadTokens)
									})]
								}),
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("cacheWrite")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: usage === void 0 ? "—" : formatNumber(usage.cacheWriteTokens)
									})]
								})
							]
						}),
						(0, react_jsx_runtime.jsxs)("div", {
							className: TokenHud_module_css_default.detailLine,
							children: [
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("pressure")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: row.pressureTokens === void 0 ? "—" : formatNumber(row.pressureTokens)
									})]
								}),
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("projected")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: row.projectedTokens === void 0 ? "—" : formatNumber(row.projectedTokens)
									})]
								}),
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("capacity")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: row.contextWindow === void 0 ? "—" : formatNumber(row.contextWindow)
									})]
								}),
								(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.detailItem,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.detailLabel,
										children: t("cost")
									}), (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.mono,
										children: costText
									})]
								})
							]
						}),
						used !== void 0 && (0, react_jsx_runtime.jsx)("div", {
							className: TokenHud_module_css_default.barTrack,
							"aria-label": fill(t("contextBar"), { pct: used.toFixed(0) }),
							children: (0, react_jsx_runtime.jsx)("span", {
								className: TokenHud_module_css_default.barFill,
								style: { width: `${used}%` },
								"data-hot": used > 85
							})
						})
					]
				})]
			});
		}
		//#endregion
		//#region lib/client/StatsView.js
		/** One horizontal usage bar (day or month). */
		function StatBar({ label, value, max, input, output, cacheRead, cacheWrite, cost, unpricedModels, t }) {
			const width = max > 0 ? Math.max(2, value / max * 100) : 0;
			const costText = formatCostWithUnpriced(cost, unpricedModels, t);
			return (0, react_jsx_runtime.jsxs)("div", {
				className: TokenHud_module_css_default.statRow,
				children: [
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.statLabel,
						children: label
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.statBarTrack,
						children: (0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.statBarFill,
							style: { width: `${width}%` }
						})
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.statValue,
						children: formatNumber(value)
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.statCost,
						children: costText
					})
				]
			});
		}
		/** The stats view: summary, trend and daily/monthly bars (collapsible). */
		function StatsView({ stats, t, budgetMonthly, totalCost, effectiveBalance, officialBalance, balanceLoading, hasManualBalance, onRefreshBalance, onResetBalance, editing, setEditing, editDraft, setEditDraft, editInputRef, onSave, onHint, onHintEnd }) {
			const [subView, setSubView] = (0, react.useState)("days");
			/** Daily/monthly list collapsed by default; expand reveals everything. */
			const [listExpanded, setListExpanded] = (0, react.useState)(false);
			/** Time scrubber: how many days/months back from the newest the curve shows. */
			const [statOffset, setStatOffset] = (0, react.useState)(0);
			const dayPoints = (0, react.useMemo)(() => stats === null ? [] : [...stats.days].sort((a, b) => a.date.localeCompare(b.date)).map((day) => ({
				t: Date.parse(`${day.date}T12:00:00`),
				total: day.total
			})), [stats]);
			const monthPoints = (0, react.useMemo)(() => stats === null ? [] : [...stats.months].sort((a, b) => a.month.localeCompare(b.month)).map((month) => ({
				t: Date.parse(`${month.month}-15T12:00:00`),
				total: month.total
			})), [stats]);
			if (stats === null) return (0, react_jsx_runtime.jsx)("span", {
				className: TokenHud_module_css_default.empty,
				children: t("loading")
			});
			const DAY_WINDOW = 14;
			const MONTH_WINDOW = 6;
			const maxDayOffset = Math.max(0, dayPoints.length - DAY_WINDOW);
			const maxMonthOffset = Math.max(0, monthPoints.length - MONTH_WINDOW);
			const daySliceStart = maxDayOffset - Math.min(statOffset, maxDayOffset);
			const monthSliceStart = maxMonthOffset - Math.min(statOffset, maxMonthOffset);
			const windowDayPoints = dayPoints.slice(daySliceStart, daySliceStart + DAY_WINDOW);
			const windowMonthPoints = monthPoints.slice(monthSliceStart, monthSliceStart + MONTH_WINDOW);
			const prices = stats.prices ?? {
				input: 1,
				cacheRead: .02,
				output: 2
			};
			const modelPrices = stats.modelPrices;
			const maxMonth = Math.max(...stats.months.map((month) => month.total), 1);
			const maxDay = Math.max(...stats.days.map((day) => day.total), 1);
			const totalAll = stats.months.reduce((sum, month) => sum + month.total, 0);
			const hasData = stats.months.length > 0 || stats.days.length > 0;
			const nowDate = /* @__PURE__ */ new Date();
			const thisMonthKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, "0")}`;
			const thisMonthStat = stats.months.find((month) => month.month === thisMonthKey);
			const monthCost = thisMonthStat === void 0 ? 0 : estimateStatCost(thisMonthStat, prices, modelPrices);
			const monthCostText = formatCostWithUnpriced(monthCost, thisMonthStat?.unpricedModels, t);
			const unpricedModels = stats.unpricedModels ?? [];
			const search = stats.search;
			const official = officialBalance?.available === true && typeof officialBalance.value === "number" ? officialBalance.value : null;
			/** Render the editable value: compact box with hover hint, or input when editing. */
			const renderEditor = (kind, value, display) => {
				if (editing === kind) return (0, react_jsx_runtime.jsx)("input", {
					ref: editInputRef,
					className: TokenHud_module_css_default.editInput,
					type: "number",
					min: "0",
					step: "0.01",
					value: editDraft,
					"aria-label": kind === "budget" ? t("budgetInput") : t("balanceInput"),
					onChange: (event) => {
						setEditDraft(event.target.value);
					},
					onBlur: () => {
						onSave(kind, editDraft);
					},
					onKeyDown: (event) => {
						if (event.key === "Enter") event.currentTarget.blur();
						else if (event.key === "Escape") setEditing(null);
					}
				});
				return (0, react_jsx_runtime.jsx)("span", {
					className: TokenHud_module_css_default.editValue,
					"data-placeholder": value === null || void 0,
					onClick: () => {
						setEditDraft(value !== null ? String(value) : "");
						setEditing(kind);
					},
					onPointerEnter: (event) => {
						onHint(t("editHint"), event.currentTarget, true);
					},
					onPointerLeave: onHintEnd,
					children: display
				});
			};
			const listCount = subView === "months" ? stats.months.length : stats.days.length;
			const listItems = subView === "months" ? stats.months.map((month) => (0, react_jsx_runtime.jsx)(StatBar, {
				label: monthLabel(month.month, t),
				value: month.total,
				max: maxMonth,
				input: month.input,
				output: month.output,
				cacheRead: month.cacheRead,
				cacheWrite: month.cacheWrite,
				cost: estimateStatCost(month, prices, modelPrices),
				unpricedModels: month.unpricedModels,
				t
			}, month.month)) : stats.days.map((day) => (0, react_jsx_runtime.jsx)(StatBar, {
				label: dateLabel(day.date, t),
				value: day.total,
				max: maxDay,
				input: day.input,
				output: day.output,
				cacheRead: day.cacheRead,
				cacheWrite: day.cacheWrite,
				cost: estimateStatCost(day, prices, modelPrices),
				unpricedModels: day.unpricedModels,
				t
			}, day.date));
			return (0, react_jsx_runtime.jsxs)("div", {
				className: TokenHud_module_css_default.statsBody,
				children: [
					(0, react_jsx_runtime.jsxs)("section", {
						className: TokenHud_module_css_default.section,
						children: [
							(0, react_jsx_runtime.jsxs)("div", {
								className: TokenHud_module_css_default.statsTotal,
								children: [
									(0, react_jsx_runtime.jsxs)("div", {
										className: TokenHud_module_css_default.statsTotalRow,
										children: [
											(0, react_jsx_runtime.jsx)("span", {
												className: TokenHud_module_css_default.statsTotalLabel,
												children: t("totalLabel")
											}),
											(0, react_jsx_runtime.jsx)("span", {
												className: TokenHud_module_css_default.mono,
												children: formatNumber(totalAll)
											}),
											(0, react_jsx_runtime.jsxs)("span", {
												className: TokenHud_module_css_default.statsTotalSub,
												children: [
													t("totalSub"),
													" · ",
													t("approx"),
													formatCostWithUnpriced(totalCost, unpricedModels, t)
												]
											})
										]
									}),
									unpricedModels.length > 0 && (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.statsTotalSub,
										children: fill(t("unpricedNote"), { models: unpricedModels.join(", ") })
									}),
									search !== void 0 && (search.exactCalls > 0 || search.estimatedCalls > 0 || search.uncoveredCalls > 0) && (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.statsTotalSub,
										children: fill(t("searchUsageNote"), {
											exact: search.exactCalls,
											exactCost: formatCost(search.exactCost, t),
											estimated: search.estimatedCalls,
											estimatedCost: formatCost(search.estimatedCost, t),
											uncovered: search.uncoveredCalls
										})
									})
								]
							}),
							(0, react_jsx_runtime.jsxs)("div", {
								className: TokenHud_module_css_default.budgetWrap,
								children: [(0, react_jsx_runtime.jsxs)("div", {
									className: TokenHud_module_css_default.editRow,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.editLabel,
										children: t("budgetLabel")
									}), renderEditor("budget", budgetMonthly > 0 ? budgetMonthly : null, budgetMonthly > 0 ? `${monthCostText} / ${formatCost(budgetMonthly, t)}` : t("notSet"))]
								}), budgetMonthly > 0 && (0, react_jsx_runtime.jsx)("span", {
									className: TokenHud_module_css_default.budgetTrack,
									children: (0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.budgetFill,
										style: { width: `${Math.min(100, monthCost / budgetMonthly * 100)}%` },
										"data-over": monthCost > budgetMonthly
									})
								})]
							}),
							(0, react_jsx_runtime.jsxs)("div", {
								className: `${TokenHud_module_css_default.editRow} ${TokenHud_module_css_default.balanceApiRow}`,
								children: [
									(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.editLabel,
										title: t("balanceTitle"),
										children: t("balanceApiLabel")
									}),
									(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.balanceApiValue,
										"data-placeholder": official === null || void 0,
										children: official === null ? t("balanceUnavailable") : `¥${official.toFixed(2)}`
									}),
									(0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: TokenHud_module_css_default.balanceRefresh,
										onClick: onRefreshBalance,
										disabled: balanceLoading,
										"aria-label": t("balanceRefresh"),
										title: t("balanceRefresh"),
										children: balanceLoading ? "…" : "↻"
									})
								]
							}),
							(0, react_jsx_runtime.jsxs)("div", {
								className: `${TokenHud_module_css_default.editRow} ${TokenHud_module_css_default.balanceEditRow}`,
								children: [
									(0, react_jsx_runtime.jsx)("span", {
										className: TokenHud_module_css_default.editLabel,
										title: t("balanceLocalNote"),
										children: t("balanceLocalLabel")
									}),
									renderEditor("balance", effectiveBalance, effectiveBalance !== null ? `¥${effectiveBalance.toFixed(2)}` : t("notSet")),
									hasManualBalance && (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: TokenHud_module_css_default.balanceReset,
										onClick: onResetBalance,
										children: t("balanceUseOfficial")
									})
								]
							})
						]
					}),
					hasData && (0, react_jsx_runtime.jsxs)("section", {
						className: TokenHud_module_css_default.section,
						children: [
							(0, react_jsx_runtime.jsx)("div", {
								className: TokenHud_module_css_default.sectionLabel,
								children: (0, react_jsx_runtime.jsxs)("div", {
									className: TokenHud_module_css_default.viewBar,
									role: "group",
									"aria-label": t("granularity"),
									children: [(0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: TokenHud_module_css_default.viewButton,
										"data-active": subView === "days",
										onClick: () => {
											setListExpanded(false);
											setStatOffset(0);
											setSubView("days");
										},
										children: t("byDay")
									}), (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: TokenHud_module_css_default.viewButton,
										"data-active": subView === "months",
										onClick: () => {
											setListExpanded(false);
											setStatOffset(0);
											setSubView("months");
										},
										children: t("byMonth")
									})]
								})
							}),
							(0, react_jsx_runtime.jsx)("div", {
								className: TokenHud_module_css_default.statsSparkWrap,
								children: subView === "months" ? windowMonthPoints.length >= 1 && (0, react_jsx_runtime.jsx)(Sparkline, {
									points: windowMonthPoints,
									now: Date.now(),
									height: 80.5,
									hover: true,
									tickFormat: (value) => formatMonthTick(value, t),
									t
								}) : windowDayPoints.length >= 1 && (0, react_jsx_runtime.jsx)(Sparkline, {
									points: windowDayPoints,
									now: Date.now(),
									height: 80.5,
									hover: true,
									tickFormat: formatDateTick,
									t
								})
							}),
							(0, react_jsx_runtime.jsx)(Scrubber, {
								offset: subView === "months" ? Math.min(statOffset, maxMonthOffset) : Math.min(statOffset, maxDayOffset),
								max: subView === "months" ? maxMonthOffset : maxDayOffset,
								onChange: setStatOffset,
								t
							}),
							listCount > 0 && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [listExpanded && listItems, (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: TokenHud_module_css_default.moreButton,
								onClick: () => {
									setListExpanded((current) => !current);
								},
								children: [(0, react_jsx_runtime.jsx)("span", {
									className: TokenHud_module_css_default.moreCaret,
									children: listExpanded ? "▴" : "▾"
								}), listExpanded ? t("collapseList") : subView === "months" ? fill(t("expandMonths"), { count: listCount }) : fill(t("expandDays"), { count: listCount })]
							})] })
						]
					}),
					!hasData && (0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.empty,
						children: t("noStats")
					})
				]
			});
		}
		//#endregion
		//#region lib/client/TokenHud.js
		/**
		* TokenHud: the real-time token consumption dashboard.
		*
		* A compact panel pinned to the bottom-right of the viewport. Two views:
		*
		* - **实时 (live)**: polls the host snapshot route and renders per-session
		*   token usage with a live SVG history curve carrying real time ticks and
		*   a range switch (2m / 5m / 15m).
		* - **统计 (stats)**: polls the host stats route and renders per-day and
		*   per-month usage bars from durable JSONL logs.
		*
		* Colors follow the DSH design tokens, so the HUD matches the host theme
		* (light and dark) automatically.
		*
		* @module dsh-token-panel/client/hud
		*/
		/** Host routes. */
		const SNAPSHOT_URL = "/plugins/dsh-token-panel/snapshot";
		const STATS_URL = "/plugins/dsh-token-panel/stats";
		const BALANCE_URL = "/plugins/dsh-token-panel/balance";
		/** Poll cadence (ms); keep in sync with the host default. */
		const POLL_MS = 1500;
		/** Stats poll cadence (ms) — daily totals move slowly. */
		const STATS_POLL_MS = 1e4;
		/** Balance poll cadence (ms) — the host caches its own 5-min fetch. */
		const BALANCE_POLL_MS = 6e4;
		/** Version of the local cost basis a saved balance baseline belongs to.
		*  Bump when the pricing/ledger semantics change enough to invalidate old
		*  baselines (e.g. adding compaction calls or unpriced-model handling). */
		const BALANCE_BASIS_VERSION = 2;
		/** User-selectable HUD surface treatment; stored only in this browser. */
		const GLASS_STORAGE_KEY = "dsh-token-panel-glass";
		const GLASS_CHANGE_EVENT = "dsh-token-panel-glass-change";
		function readGlassStyle() {
			try {
				return window.localStorage.getItem(GLASS_STORAGE_KEY) === "frosted" ? "frosted" : "liquid";
			} catch {
				return "liquid";
			}
		}
		/** Shared SVG lenses. The maps encode a rounded-rect SDF as R/G offsets so
		*  backdrop-filter bends the view mostly at the curved edge (like a thick
		*  glass bevel), leaving the centre clearer. Foreground text stays crisp. */
		const GLASS_PANEL_LENS_ID = "dsh-token-panel-liquid-lens";
		const GLASS_CHIP_LENS_ID = "dsh-token-panel-liquid-chip-lens";
		const GLASS_POINTER_LENS_ID = "dsh-token-panel-liquid-pointer-lens";
		const PANEL_LENS = {
			width: 360,
			height: 280,
			radius: 24,
			edge: 44,
			shift: 38
		};
		const CHIP_LENS = {
			width: 200,
			height: 34,
			radius: 17,
			edge: 16,
			shift: 16
		};
		/** A tiny circular lens that follows the pointer inside the hover halo. */
		const POINTER_LENS = {
			width: 64,
			height: 64,
			radius: 32,
			edge: 32,
			shift: 18
		};
		const lensMapCache = /* @__PURE__ */ new Map();
		function buildLensMap(spec) {
			const key = `${spec.width}x${spec.height}:${spec.radius}:${spec.edge}:${spec.shift}`;
			const cached = lensMapCache.get(key);
			if (cached !== void 0) return cached;
			try {
				const canvas = document.createElement("canvas");
				canvas.width = spec.width;
				canvas.height = spec.height;
				const ctx = canvas.getContext("2d");
				if (ctx === null) return null;
				const image = ctx.createImageData(spec.width, spec.height);
				const data = image.data;
				const halfW = spec.width / 2;
				const halfH = spec.height / 2;
				const radius = Math.min(spec.radius, halfW, halfH);
				const bx = halfW - radius;
				const by = halfH - radius;
				for (let y = 0; y < spec.height; y++) for (let x = 0; x < spec.width; x++) {
					const px = x + .5 - halfW;
					const py = y + .5 - halfH;
					const qx = Math.abs(px) - bx;
					const qy = Math.abs(py) - by;
					const depth = -(Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - radius);
					let dx = 0;
					let dy = 0;
					if (depth > 0 && depth < spec.edge) {
						const t = 1 - depth / spec.edge;
						const amount = Math.pow(t, 1.8) * spec.shift;
						let gx = 0;
						let gy = 0;
						if (qx > 0 && qy > 0) {
							const length = Math.hypot(qx, qy) || 1;
							gx = Math.sign(px) * qx / length;
							gy = Math.sign(py) * qy / length;
						} else if (qx > qy) gx = Math.sign(px);
						else gy = Math.sign(py);
						dx = -gx * amount;
						dy = -gy * amount;
					}
					const i = (y * spec.width + x) * 4;
					data[i] = Math.round(127.5 + dx / spec.shift * 127.5);
					data[i + 1] = Math.round(127.5 + dy / spec.shift * 127.5);
					data[i + 2] = 128;
					data[i + 3] = 255;
				}
				ctx.putImageData(image, 0, 0);
				const url = canvas.toDataURL("image/png");
				lensMapCache.set(key, url);
				return url;
			} catch {
				return null;
			}
		}
		function GlassLensDefs() {
			const maps = (0, react.useMemo)(() => ({
				panel: buildLensMap(PANEL_LENS),
				chip: buildLensMap(CHIP_LENS),
				pointer: buildLensMap(POINTER_LENS)
			}), []);
			return (0, react_jsx_runtime.jsx)("svg", {
				className: TokenHud_module_css_default.glassDefs,
				width: "0",
				height: "0",
				"aria-hidden": "true",
				focusable: "false",
				children: (0, react_jsx_runtime.jsxs)("defs", { children: [
					(0, react_jsx_runtime.jsxs)("filter", {
						id: GLASS_PANEL_LENS_ID,
						x: "0",
						y: "0",
						width: "100%",
						height: "100%",
						colorInterpolationFilters: "sRGB",
						children: [maps.panel !== null && (0, react_jsx_runtime.jsx)("feImage", {
							href: maps.panel,
							x: "0",
							y: "0",
							width: "100%",
							height: "100%",
							preserveAspectRatio: "none",
							result: "lens"
						}), (0, react_jsx_runtime.jsx)("feDisplacementMap", {
							in: "SourceGraphic",
							in2: "lens",
							scale: PANEL_LENS.shift * 2,
							xChannelSelector: "R",
							yChannelSelector: "G"
						})]
					}),
					(0, react_jsx_runtime.jsxs)("filter", {
						id: GLASS_CHIP_LENS_ID,
						x: "0",
						y: "0",
						width: "100%",
						height: "100%",
						colorInterpolationFilters: "sRGB",
						children: [maps.chip !== null && (0, react_jsx_runtime.jsx)("feImage", {
							href: maps.chip,
							x: "0",
							y: "0",
							width: "100%",
							height: "100%",
							preserveAspectRatio: "none",
							result: "lens"
						}), (0, react_jsx_runtime.jsx)("feDisplacementMap", {
							in: "SourceGraphic",
							in2: "lens",
							scale: CHIP_LENS.shift * 2,
							xChannelSelector: "R",
							yChannelSelector: "G"
						})]
					}),
					(0, react_jsx_runtime.jsxs)("filter", {
						id: GLASS_POINTER_LENS_ID,
						x: "0",
						y: "0",
						width: "100%",
						height: "100%",
						colorInterpolationFilters: "sRGB",
						children: [maps.pointer !== null && (0, react_jsx_runtime.jsx)("feImage", {
							href: maps.pointer,
							x: "0",
							y: "0",
							width: "100%",
							height: "100%",
							preserveAspectRatio: "none",
							result: "pointerLens"
						}), (0, react_jsx_runtime.jsx)("feDisplacementMap", {
							in: "SourceGraphic",
							in2: "pointerLens",
							scale: POINTER_LENS.shift * 2,
							xChannelSelector: "R",
							yChannelSelector: "G"
						})]
					})
				] })
			});
		}
		/** Time-range options for the history curve. */
		const RANGES = [
			{
				label: "2m",
				ms: 2 * 6e4
			},
			{
				label: "5m",
				ms: 5 * 6e4
			},
			{
				label: "15m",
				ms: 15 * 6e4
			}
		];
		/** Preset corner → screen coordinates. Accepts the actual HUD size so the
		*  bottom corners land on the true bottom edge (not offset by a guess). */
		function presetCornerPosition(preset, size) {
			const margin = 12;
			const w = size?.width ?? 360;
			const h = size?.height ?? 520;
			const maxX = Math.max(margin, window.innerWidth - w - margin);
			const maxY = Math.max(margin, window.innerHeight - h - margin);
			switch (preset) {
				case "tl": return {
					x: margin,
					y: margin
				};
				case "tr": return {
					x: maxX,
					y: margin
				};
				case "bl": return {
					x: margin,
					y: maxY
				};
				case "br": return {
					x: maxX,
					y: maxY
				};
			}
		}
		/** Localized label for a preset corner id. */
		function cornerLabel(preset, t) {
			switch (preset) {
				case "tl": return t("cornerTL");
				case "tr": return t("cornerTR");
				case "bl": return t("cornerBL");
				case "br": return t("cornerBR");
			}
		}
		/** Small stroke icons for the long-press menu (match the DSH icon style). */
		function MenuIcon({ d }) {
			return (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: "13",
				height: "13",
				"aria-hidden": "true",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: (0, react_jsx_runtime.jsx)("path", { d })
			});
		}
		const ICON_CROSSHAIR = "M8 1.5v3m0 7v3M1.5 8h3m7 0h3M8 8l.01 0M8 5.8A2.2 2.2 0 1 0 8 10.2 2.2 2.2 0 0 0 8 5.8Z";
		const ICON_EYE_OFF = "M1.5 8s2.4-3.7 6.5-3.7S14.5 8 14.5 8s-2.4 3.7-6.5 3.7S1.5 8 1.5 8ZM3.5 3.5l9 9";
		const ICON_CORNER = {
			tl: "M1.5 6V1.5H6",
			tr: "M10 1.5h4.5V6",
			bl: "M1.5 10v4.5H6",
			br: "M14.5 10v4.5H10"
		};
		/** DSH settings page section: a visual "hide the HUD" switch. It reads and
		*  writes the same localStorage flag as the long-press menu item, so both
		*  stay in sync and the HUD picks the change up within a poll tick. */
		function TokenPanelSettingsSection({ t }) {
			const [hidden, setHidden] = (0, react.useState)(() => {
				try {
					return window.localStorage.getItem("dsh-token-panel-hidden") === "1";
				} catch {
					return false;
				}
			});
			const [glassStyle, setGlassStyle] = (0, react.useState)(readGlassStyle);
			const toggle = () => {
				const next = !hidden;
				try {
					window.localStorage.setItem("dsh-token-panel-hidden", next ? "1" : "0");
				} catch {}
				setHidden(next);
			};
			const chooseGlassStyle = (next) => {
				setGlassStyle(next);
				try {
					window.localStorage.setItem(GLASS_STORAGE_KEY, next);
				} catch {}
				try {
					window.dispatchEvent(new CustomEvent(GLASS_CHANGE_EVENT, { detail: next }));
				} catch {}
			};
			const [updateInfo, setUpdateInfo] = (0, react.useState)(null);
			const [updateState, setUpdateState] = (0, react.useState)("idle");
			const checkForUpdate = async () => {
				if (updateState === "checking") return;
				setUpdateState("checking");
				try {
					const response = await fetch("/plugins/dsh-token-panel/update?force=1", { cache: "no-store" });
					if (!response.ok) throw new Error(`HTTP ${response.status}`);
					const body = await response.json();
					if (typeof body.latestVersion !== "string") throw new Error("invalid update response");
					setUpdateInfo(body);
					setUpdateState("done");
				} catch {
					setUpdateInfo(null);
					setUpdateState("error");
				}
			};
			return (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				(0, react_jsx_runtime.jsxs)("div", {
					className: TokenHud_module_css_default.settingsRow,
					children: [(0, react_jsx_runtime.jsxs)("div", {
						className: TokenHud_module_css_default.settingsText,
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsTitle,
							children: t("showHud")
						}), (0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsDesc,
							children: t("showHudDesc")
						})]
					}), (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": hidden,
						className: TokenHud_module_css_default.settingsSwitch,
						"data-on": hidden,
						onClick: toggle,
						children: (0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsThumb,
							"aria-hidden": true
						})
					})]
				}),
				(0, react_jsx_runtime.jsxs)("div", {
					className: TokenHud_module_css_default.settingsRow,
					children: [(0, react_jsx_runtime.jsxs)("div", {
						className: TokenHud_module_css_default.settingsText,
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsTitle,
							children: t("glassStyle")
						}), (0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsDesc,
							children: t("glassStyleDesc")
						})]
					}), (0, react_jsx_runtime.jsxs)("div", {
						className: TokenHud_module_css_default.glassChoice,
						role: "group",
						"aria-label": t("glassStyle"),
						children: [(0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: TokenHud_module_css_default.glassChoiceButton,
							"data-active": glassStyle === "liquid",
							"aria-pressed": glassStyle === "liquid",
							onClick: () => {
								chooseGlassStyle("liquid");
							},
							children: t("glassLiquid")
						}), (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: TokenHud_module_css_default.glassChoiceButton,
							"data-active": glassStyle === "frosted",
							"aria-pressed": glassStyle === "frosted",
							onClick: () => {
								chooseGlassStyle("frosted");
							},
							children: t("glassFrosted")
						})]
					})]
				}),
				(0, react_jsx_runtime.jsxs)("div", {
					className: TokenHud_module_css_default.settingsRow,
					children: [(0, react_jsx_runtime.jsxs)("div", {
						className: TokenHud_module_css_default.settingsText,
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsTitle,
							children: t("updateCheckTitle")
						}), (0, react_jsx_runtime.jsx)("span", {
							className: TokenHud_module_css_default.settingsDesc,
							children: t("updateCheckDesc")
						})]
					}), (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: TokenHud_module_css_default.updateButton,
						disabled: updateState === "checking",
						onClick: () => {
							checkForUpdate();
						},
						children: updateState === "checking" ? t("updateChecking") : t("updateCheckButton")
					})]
				}),
				updateState === "error" && (0, react_jsx_runtime.jsx)("div", {
					className: TokenHud_module_css_default.updateStatus,
					children: t("updateCheckFailed")
				}),
				updateState === "done" && updateInfo !== null && (updateInfo.updateAvailable ? (0, react_jsx_runtime.jsxs)("div", {
					className: TokenHud_module_css_default.updateStatus,
					"data-available": "true",
					children: [fill(t("updateAvailable"), {
						latest: updateInfo.latestVersion,
						current: updateInfo.currentVersion
					}), updateInfo.releaseUrl !== void 0 && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [" · ", (0, react_jsx_runtime.jsx)("a", {
						className: TokenHud_module_css_default.updateLink,
						href: updateInfo.releaseUrl,
						target: "_blank",
						rel: "noreferrer noopener",
						children: t("updateViewRelease")
					})] })]
				}) : (0, react_jsx_runtime.jsx)("div", {
					className: TokenHud_module_css_default.updateStatus,
					children: fill(t("updateUpToDate"), { version: updateInfo.latestVersion })
				}))
			] });
		}
		/** Collapsed pill shown when the panel is closed. */
		function CollapsedChip({ total, cumulative, tps, t }) {
			return (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: TokenHud_module_css_default.chip,
				"aria-label": t("openPanel"),
				children: [
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.glassGlint,
						"aria-hidden": "true"
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.chipDot,
						"aria-hidden": true
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.chipLabel,
						children: "TOKEN"
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: TokenHud_module_css_default.chipValue,
						children: formatNumber(total)
					}),
					cumulative !== void 0 && (0, react_jsx_runtime.jsxs)("span", {
						className: TokenHud_module_css_default.chipCumulative,
						children: [t("approx"), formatNumber(cumulative)]
					}),
					tps !== void 0 && tps > 0 && (0, react_jsx_runtime.jsxs)("span", {
						className: TokenHud_module_css_default.chipTps,
						children: [tps >= 10 ? Math.round(tps) : tps.toFixed(1), " t/s"]
					})
				]
			});
		}
		/** The top-level HUD: polling, view switching and layout. */
		function TokenHud({ t, sessionsList }) {
			const [snapshot, setSnapshot] = (0, react.useState)(null);
			const [stats, setStats] = (0, react.useState)(null);
			const [balance, setBalance] = (0, react.useState)(null);
			const [balanceLoading, setBalanceLoading] = (0, react.useState)(false);
			const [glassStyle, setGlassStyle] = (0, react.useState)(readGlassStyle);
			(0, react.useEffect)(() => {
				const onChange = () => {
					setGlassStyle(readGlassStyle());
				};
				window.addEventListener(GLASS_CHANGE_EVENT, onChange);
				return () => {
					window.removeEventListener(GLASS_CHANGE_EVENT, onChange);
				};
			}, []);
			const [view, setView] = (0, react.useState)("live");
			const [open, setOpen] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)(null);
			const [rangeMs, setRangeMs] = (0, react.useState)(RANGES[1]?.ms ?? 5 * 6e4);
			/** Time scrubber: how far back (ms) from `now` the live trend window ends. */
			const [liveOffset, setLiveOffset] = (0, react.useState)(0);
			const [now, setNow] = (0, react.useState)(Date.now());
			const [showAll, setShowAll] = (0, react.useState)(false);
			const inFlight = (0, react.useRef)(false);
			/** User-defined monthly budget in CNY (overrides the host setting). */
			const [userBudget, setUserBudget] = (0, react.useState)(() => {
				try {
					const raw = window.localStorage.getItem("dsh-token-panel-budget");
					const parsed = raw === null ? null : Number(raw);
					return parsed !== null && Number.isFinite(parsed) && parsed > 0 ? parsed : null;
				} catch {
					return null;
				}
			});
			/** User-defined account balance: value + cumulative cost at save time.
			*  Effective balance = value − (current cumulative cost − baseline). */
			const [userBalance, setUserBalance] = (0, react.useState)(() => {
				try {
					const raw = window.localStorage.getItem("dsh-token-panel-balance");
					if (raw === null) return null;
					const parsed = JSON.parse(raw);
					if (parsed !== null && typeof parsed === "object" && typeof parsed.value === "number" && Number.isFinite(parsed.value) && typeof parsed.baseline === "number" && Number.isFinite(parsed.baseline) && parsed.basis === BALANCE_BASIS_VERSION) return {
						value: parsed.value,
						baseline: parsed.baseline,
						basis: BALANCE_BASIS_VERSION
					};
					return null;
				} catch {
					return null;
				}
			});
			/** A balance baseline saved under the old cost basis (no `basis` field). */
			const [balanceBasisReset] = (0, react.useState)(() => {
				try {
					const raw = window.localStorage.getItem("dsh-token-panel-balance");
					if (raw === null) return false;
					const parsed = JSON.parse(raw);
					return parsed !== null && typeof parsed === "object" && parsed.basis !== BALANCE_BASIS_VERSION;
				} catch {
					return false;
				}
			});
			/** User hid the HUD from the long-press menu (persists across reloads). */
			const [userHidden, setUserHidden] = (0, react.useState)(() => {
				try {
					return window.localStorage.getItem("dsh-token-panel-hidden") === "1";
				} catch {
					return false;
				}
			});
			/** Host-config hidden transitions true→false mean the user re-enabled the
			*  HUD from DSH settings — clear any menu-based hide so it reappears. Also
			*  re-read the localStorage flag each poll so the DSH settings-page switch
			*  (same flag) takes effect within a poll tick. */
			const prevHiddenRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				let lsHidden = false;
				try {
					lsHidden = window.localStorage.getItem("dsh-token-panel-hidden") === "1";
				} catch {}
				const hostHidden = snapshot?.hidden === true;
				if (prevHiddenRef.current === true && !hostHidden) {
					try {
						window.localStorage.removeItem("dsh-token-panel-hidden");
					} catch {}
					lsHidden = false;
				}
				prevHiddenRef.current = hostHidden;
				setUserHidden(lsHidden);
			}, [snapshot]);
			/** Which editable value is being edited: 'budget' | 'balance' | null. */
			const [editing, setEditing] = (0, react.useState)(null);
			const [editDraft, setEditDraft] = (0, react.useState)("");
			const editInputRef = (0, react.useRef)(null);
			const saveEdit = (kind, raw) => {
				const value = Number(raw.trim());
				if (!Number.isFinite(value) || value < 0) {
					setEditing(null);
					return;
				}
				if (kind === "budget") {
					if (value <= 0) {
						setEditing(null);
						return;
					}
					setUserBudget(value);
					window.localStorage.setItem("dsh-token-panel-budget", String(value));
				} else {
					setUserBalance({
						value,
						baseline: totalCostNow,
						basis: BALANCE_BASIS_VERSION
					});
					window.localStorage.setItem("dsh-token-panel-balance", JSON.stringify({
						value,
						baseline: totalCostNow,
						basis: BALANCE_BASIS_VERSION
					}));
				}
				setEditing(null);
				showToast(t("editSaved"));
			};
			/** Force one fresh official-balance read through the host (bypasses its 5-min cache). */
			const refreshBalance = async () => {
				if (balanceLoading) return;
				setBalanceLoading(true);
				try {
					const response = await fetch(`${BALANCE_URL}?refresh=1`, { cache: "no-store" });
					if (!response.ok) return;
					const body = await response.json();
					setBalance(body);
				} catch {} finally {
					setBalanceLoading(false);
				}
			};
			/** Drop the manual local baseline and fall back to the API-fetched balance. */
			const resetBalance = () => {
				setUserBalance(null);
				try {
					window.localStorage.removeItem("dsh-token-panel-balance");
				} catch {}
			};
			/** Focus the inline editor as soon as it mounts. */
			(0, react.useEffect)(() => {
				if (editing !== null) editInputRef.current?.focus();
			}, [editing, editInputRef]);
			/** User-defined initial position with its display label.
			*  `corner` = system bottom-right; `preset:<id>` = a preset corner;
			*  otherwise a custom dragged position. */
			const [defaultPos, setDefaultPos] = (0, react.useState)(() => {
				try {
					const raw = window.localStorage.getItem("dsh-token-panel-default-pos");
					if (raw === null) return null;
					const parsed = JSON.parse(raw);
					if (parsed !== null && typeof parsed === "object" && (parsed.kind === "corner" || parsed.kind === "preset" && typeof parsed.preset === "string" || parsed.kind === "custom" && typeof parsed.x === "number" && typeof parsed.y === "number")) return parsed;
					return null;
				} catch {
					return null;
				}
			});
			const [position, setPosition] = (0, react.useState)(() => {
				try {
					const raw = window.localStorage.getItem("dsh-token-panel-default-pos") ?? window.localStorage.getItem("dsh-token-panel-pos");
					if (raw === null) return null;
					const parsed = JSON.parse(raw);
					if (typeof parsed.x === "number" && typeof parsed.y === "number") return parsed;
					return null;
				} catch {
					return null;
				}
			});
			const dragState = (0, react.useRef)(null);
			/** Timestamp until which pill clicks are swallowed (drag/hold releases).
			*  Timestamp-based so a missed click can never wedge it permanently. */
			const suppressClickUntilRef = (0, react.useRef)(0);
			/** Set when the long-press timer fired (reliable across render closures). */
			const longPressTriggeredRef = (0, react.useRef)(false);
			/** Latest default position, mirrored from state for stale-closure-free reads. */
			const defaultPosRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				defaultPosRef.current = defaultPos;
			}, [defaultPos]);
			/** Long-press menu state (opened by holding the pill 600ms without moving). */
			const [pressMenu, setPressMenu] = (0, react.useState)(false);
			/** Position submenu expanded inside the long-press menu. */
			const [pressSubMenu, setPressSubMenu] = (0, react.useState)(false);
			/** "Set default position" capture mode: the next drag saves the position. */
			const [settingDefault, setSettingDefault] = (0, react.useState)(false);
			const settingDefaultRef = (0, react.useRef)(false);
			const setSettingDefaultBoth = (value) => {
				settingDefaultRef.current = value;
				setSettingDefault(value);
			};
			/** Transient confirmation toast text. */
			const [toast, setToast] = (0, react.useState)(null);
			const toastTimerRef = (0, react.useRef)(null);
			const showToast = (text) => {
				setToast(text);
				if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
				toastTimerRef.current = setTimeout(() => {
					setToast(null);
				}, 2200);
			};
			(0, react.useEffect)(() => {
				if (!balanceBasisReset) return;
				try {
					window.localStorage.removeItem("dsh-token-panel-balance");
				} catch {}
				showToast(t("balanceBasisReset"));
			}, []);
			const pressTimerRef = (0, react.useRef)(null);
			const panelRef = (0, react.useRef)(null);
			const hostRef = (0, react.useRef)(null);
			/** Hover hint bubble (JS-driven so it can float over the scrolling rows). */
			const [hint, setHint] = (0, react.useState)(null);
			const hintSeqRef = (0, react.useRef)(0);
			/** Bottom-right corner to preserve while toggling panel/pill size. */
			const positionAnchorRef = (0, react.useRef)(null);
			const setPanelOpen = (next) => {
				const host = hostRef.current;
				if (host !== null && position !== null) {
					const rect = host.getBoundingClientRect();
					positionAnchorRef.current = {
						right: rect.right,
						bottom: rect.bottom
					};
				} else positionAnchorRef.current = null;
				setOpen(next);
			};
			/** Show the auto-fading hint bubble under/above an element. */
			const showHint = (text, el, above = false) => {
				const host = hostRef.current;
				if (host === null) return;
				const hostRect = host.getBoundingClientRect();
				const rect = el.getBoundingClientRect();
				const cx = Math.min(Math.max(rect.left + rect.width / 2, 130), window.innerWidth - 130);
				hintSeqRef.current += 1;
				setHint({
					key: hintSeqRef.current,
					text,
					x: cx - hostRect.left,
					y: above ? rect.top - hostRect.top - 8 : rect.bottom - hostRect.top + 8,
					above
				});
			};
			/** Dismiss the hint bubble (pointer left, or the 2s animation ended). */
			const hideHint = () => {
				setHint(null);
			};
			(0, react.useLayoutEffect)(() => {
				const host = hostRef.current;
				if (host === null) return;
				const anchor = positionAnchorRef.current;
				if (anchor !== null) {
					positionAnchorRef.current = null;
					const rect = host.getBoundingClientRect();
					let x = anchor.right - rect.width;
					let y = anchor.bottom - rect.height;
					if (open && panelRef.current !== null) {
						const panelRect = panelRef.current.getBoundingClientRect();
						const maxX = Math.max(8, window.innerWidth - panelRect.width - 8);
						const maxY = Math.max(8, window.innerHeight - panelRect.height - 8);
						x = Math.min(Math.max(x, 8), maxX);
						y = Math.min(Math.max(y, 8), maxY);
					}
					setPosition({
						x,
						y
					});
					return;
				}
				if (!open || panelRef.current === null) return;
				const rect = panelRef.current.getBoundingClientRect();
				const maxX = Math.max(8, window.innerWidth - rect.width - 8);
				const maxY = Math.max(8, window.innerHeight - rect.height - 8);
				setPosition((current) => {
					if (current === null) return current;
					const x = Math.min(Math.max(current.x, 8), maxX);
					const y = Math.min(Math.max(current.y, 8), maxY);
					return x === current.x && y === current.y ? current : {
						x,
						y
					};
				});
			}, [open]);
			(0, react.useEffect)(() => {
				const clampToViewport = () => {
					const host = hostRef.current;
					if (host === null) return;
					const rect = host.getBoundingClientRect();
					if (rect.width <= 0) return;
					const maxX = Math.max(8, window.innerWidth - rect.width - 8);
					const maxY = Math.max(8, window.innerHeight - rect.height - 8);
					setPosition((current) => {
						if (current === null) return current;
						const x = Math.min(Math.max(current.x, 8), maxX);
						const y = Math.min(Math.max(current.y, 8), maxY);
						return x === current.x && y === current.y ? current : {
							x,
							y
						};
					});
				};
				clampToViewport();
				window.addEventListener("resize", clampToViewport);
				return () => {
					window.removeEventListener("resize", clampToViewport);
				};
			}, []);
			(0, react.useEffect)(() => {
				if (!pressMenu) return;
				const onOutside = (event) => {
					const target = event.target;
					if (target !== null && target.closest("[data-press-menu]") !== null) return;
					setPressMenu(false);
				};
				document.addEventListener("pointerdown", onOutside);
				return () => {
					document.removeEventListener("pointerdown", onOutside);
				};
			}, [pressMenu]);
			const onDragStart = (event) => {
				const rect = event.currentTarget.getBoundingClientRect();
				const baseX = position?.x ?? rect.left;
				const baseY = position?.y ?? rect.top;
				const hostEl = event.currentTarget.closest("[data-token-hud]");
				const hostRect = hostEl !== null ? hostEl.getBoundingClientRect() : rect;
				dragState.current = {
					startX: event.clientX,
					startY: event.clientY,
					pointerId: event.pointerId,
					baseX,
					baseY,
					width: hostRect.width,
					height: hostRect.height,
					moved: false,
					last: {
						x: baseX,
						y: baseY
					}
				};
				if (pressTimerRef.current !== null) clearTimeout(pressTimerRef.current);
				longPressTriggeredRef.current = false;
				pressTimerRef.current = setTimeout(() => {
					const drag = dragState.current;
					if (drag === null || drag.moved) return;
					longPressTriggeredRef.current = true;
					setPressMenu(true);
					suppressClickUntilRef.current = Date.now() + 600;
				}, 600);
			};
			/** Pill release: open the panel unless this was a drag or a long-press.
			*  Driven by pointerup (not click), which pointer capture cannot steal. */
			const onPillPointerUp = () => {
				const moved = dragState.current?.moved ?? false;
				const menuShown = longPressTriggeredRef.current;
				onDragEnd();
				if (!moved && !menuShown) setPanelOpen(true);
			};
			/** Feed the pointer position into the glass rim-light sheen. */
			const trackGlassPointer = (event) => {
				const host = hostRef.current;
				if (host !== null) {
					const rect = host.getBoundingClientRect();
					if (rect.width > 0 && rect.height > 0) {
						host.style.setProperty("--tp-glass-pointer-x", `${((event.clientX - rect.left) / rect.width * 100).toFixed(2)}%`);
						host.style.setProperty("--tp-glass-pointer-y", `${((event.clientY - rect.top) / rect.height * 100).toFixed(2)}%`);
					}
				}
			};
			const onDragMove = (event) => {
				trackGlassPointer(event);
				const drag = dragState.current;
				if (drag === null) return;
				const dx = event.clientX - drag.startX;
				const dy = event.clientY - drag.startY;
				if (!drag.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
				if (!drag.moved) {
					drag.moved = true;
					try {
						event.currentTarget.setPointerCapture(drag.pointerId);
					} catch {}
				}
				if (pressTimerRef.current !== null) {
					clearTimeout(pressTimerRef.current);
					pressTimerRef.current = null;
				}
				const rawX = drag.baseX + dx;
				const rawY = drag.baseY + dy;
				const HEADER_VISIBLE = 24;
				open ? drag.width : drag.width;
				const minX = open ? -(drag.width - HEADER_VISIBLE) : 0;
				const maxX = window.innerWidth - (open ? HEADER_VISIBLE : drag.width + 8);
				const handleH = open ? 46 : drag.height;
				const minY = open ? -(handleH - HEADER_VISIBLE) : 0;
				const maxY = window.innerHeight - (open ? HEADER_VISIBLE : drag.height + 8);
				drag.last = {
					x: Math.min(Math.max(rawX, minX), Math.max(maxX, minX)),
					y: Math.min(Math.max(rawY, minY), Math.max(maxY, minY))
				};
				setPosition(drag.last);
			};
			const onDragEnd = () => {
				if (pressTimerRef.current !== null) {
					clearTimeout(pressTimerRef.current);
					pressTimerRef.current = null;
				}
				const drag = dragState.current;
				if (drag === null) return;
				const moved = drag.moved;
				const final = drag.last;
				dragState.current = null;
				if (moved) {
					if (settingDefaultRef.current) {
						const next = {
							kind: "custom",
							x: final.x,
							y: final.y
						};
						setDefaultPos(next);
						setSettingDefaultBoth(false);
						showToast(t("defaultSaved"));
						try {
							window.localStorage.setItem("dsh-token-panel-default-pos", JSON.stringify(next));
						} catch {}
					}
					suppressClickUntilRef.current = Date.now() + 600;
					try {
						window.localStorage.setItem("dsh-token-panel-pos", JSON.stringify(final));
					} catch {}
				}
			};
			/** Back to the user-defined default position (preset or custom).
			*  When the panel is open, the target is clamped so it lands fully
			*  visible — otherwise an off-screen target looks like "nothing moved". */
			const goToDefault = () => {
				const def = defaultPosRef.current;
				let target;
				if (def === null || def.kind === "corner") target = null;
				else if (def.kind === "preset") target = presetCornerPosition(def.preset, hudSize());
				else target = {
					x: def.x,
					y: def.y
				};
				if (target !== null && open && panelRef.current !== null) {
					const rect = panelRef.current.getBoundingClientRect();
					const maxX = Math.max(8, window.innerWidth - rect.width - 8);
					const maxY = Math.max(8, window.innerHeight - rect.height - 8);
					target = {
						x: Math.min(Math.max(target.x, 8), maxX),
						y: Math.min(Math.max(target.y, 8), maxY)
					};
				}
				setPosition(target);
				setPressMenu(false);
				setSettingDefaultBoth(false);
				showToast(def === null || def.kind === "corner" ? t("backToCornerDone") : def.kind === "preset" ? fill(t("defaultSetTo"), { pos: cornerLabel(def.preset, t) }) : t("backToCustomDone"));
				try {
					window.localStorage.removeItem("dsh-token-panel-pos");
				} catch {}
			};
			/** Current HUD dimensions for preset math (panel when open, pill fallback). */
			const hudSize = () => {
				if (open && panelRef.current !== null) {
					const rect = panelRef.current.getBoundingClientRect();
					return {
						width: rect.width,
						height: rect.height
					};
				}
				const hostEl = document.querySelector("[data-token-hud]");
				if (hostEl !== null) {
					const rect = hostEl.getBoundingClientRect();
					if (rect.width > 0 && rect.height > 0) return {
						width: rect.width,
						height: rect.height
					};
				}
				return {
					width: 360,
					height: 520
				};
			};
			/** Apply a preset corner as the default position (and move there now). */
			const applyPreset = (preset) => {
				const next = {
					kind: "preset",
					preset
				};
				setDefaultPos(next);
				let target = presetCornerPosition(preset, hudSize());
				if (open && panelRef.current !== null) {
					const rect = panelRef.current.getBoundingClientRect();
					const maxX = Math.max(8, window.innerWidth - rect.width - 8);
					const maxY = Math.max(8, window.innerHeight - rect.height - 8);
					target = {
						x: Math.min(Math.max(target.x, 8), maxX),
						y: Math.min(Math.max(target.y, 8), maxY)
					};
				}
				setPosition(target);
				setPressMenu(false);
				setSettingDefaultBoth(false);
				showToast(fill(t("defaultSetTo"), { pos: cornerLabel(preset, t) }));
				try {
					window.localStorage.setItem("dsh-token-panel-default-pos", JSON.stringify(next));
					window.localStorage.removeItem("dsh-token-panel-pos");
				} catch {}
			};
			/** Enter capture mode: the next drag saves the position as the default. */
			const startSetDefault = () => {
				setPressMenu(false);
				setSettingDefaultBoth(true);
				showToast(t("setDefaultHint"));
			};
			const currentSessionId = (0, react.useSyncExternalStore)(sessionsList.subscribe, sessionsList.getSnapshot).current;
			(0, react.useEffect)(() => {
				let cancelled = false;
				const tick = async () => {
					if (inFlight.current || cancelled) return;
					inFlight.current = true;
					try {
						const response = await fetch(SNAPSHOT_URL, { cache: "no-store" });
						if (!response.ok) throw new Error(`HTTP ${response.status}`);
						const body = await response.json();
						if (!cancelled && Array.isArray(body.sessions)) {
							setSnapshot(body);
							setNow(Date.now());
							setError(null);
						}
					} catch (cause) {
						if (!cancelled) setError(cause instanceof Error ? cause.message : String(cause));
					} finally {
						inFlight.current = false;
					}
				};
				tick();
				const timer = setInterval(() => {
					tick();
				}, POLL_MS);
				return () => {
					cancelled = true;
					clearInterval(timer);
				};
			}, []);
			const statsInFlight = (0, react.useRef)(false);
			const fetchStats = async () => {
				if (statsInFlight.current) return;
				statsInFlight.current = true;
				try {
					const response = await fetch(STATS_URL, { cache: "no-store" });
					if (!response.ok) return;
					const body = await response.json();
					if (Array.isArray(body.days)) setStats(body);
				} catch {} finally {
					statsInFlight.current = false;
				}
			};
			(0, react.useEffect)(() => {
				let cancelled = false;
				fetchStats();
				const timer = setInterval(() => {
					if (!cancelled) fetchStats();
				}, STATS_POLL_MS);
				return () => {
					cancelled = true;
					clearInterval(timer);
				};
			}, []);
			(0, react.useEffect)(() => {
				let cancelled = false;
				const tick = async () => {
					try {
						const response = await fetch(BALANCE_URL, { cache: "no-store" });
						if (!response.ok) return;
						const body = await response.json();
						if (!cancelled) setBalance(body);
					} catch {}
				};
				tick();
				const timer = setInterval(() => {
					tick();
				}, BALANCE_POLL_MS);
				return () => {
					cancelled = true;
					clearInterval(timer);
				};
			}, []);
			const totals = (0, react.useMemo)(() => {
				if (snapshot === null) return {
					total: 0,
					output: 0,
					cumulative: 0
				};
				let total = 0;
				let output = 0;
				let cumulative = 0;
				for (const row of snapshot.sessions) {
					total += row.totalTokens;
					output += row.usage?.outputTokens ?? 0;
					cumulative += (row.usage?.uncachedInputTokens ?? 0) + (row.usage?.outputTokens ?? 0) + (row.usage?.cacheReadTokens ?? 0) + (row.usage?.cacheWriteTokens ?? 0);
				}
				return {
					total,
					output,
					cumulative
				};
			}, [snapshot]);
			const prices = snapshot?.prices ?? {
				input: 1,
				cacheRead: .02,
				output: 2
			};
			const modelPrices = snapshot?.modelPrices;
			const tps = snapshot?.tps ?? 0;
			const budgetMonthly = userBudget ?? snapshot?.budgetMonthly ?? 0;
			/** Cumulative estimated cost across all recorded months (local balance basis). */
			const totalCostNow = (0, react.useMemo)(() => {
				if (stats === null) return 0;
				const sp = stats.prices ?? {
					input: 1,
					cacheRead: .02,
					output: 2
				};
				return stats.months.reduce((sum, month) => sum + estimateStatCost(month, sp, stats.modelPrices), 0);
			}, [stats]);
			/** Footer cost: partial totals get `+`, all-unpriced shows "unpriced". */
			const totalCostText = formatCostWithUnpriced(totalCostNow, stats?.unpricedModels, t);
			/** Effective balance: user-defined value minus locally estimated spending. */
			const effectiveBalance = userBalance !== null ? Math.max(0, userBalance.value - Math.max(0, totalCostNow - userBalance.baseline)) : balance?.available === true && balance.value !== void 0 ? balance.value : null;
			/** Raw (unfiltered) history of the session the top trend follows. */
			const rawHistory = (0, react.useMemo)(() => {
				if (snapshot === null || snapshot.sessions.length === 0) return [];
				return ((currentSessionId !== void 0 ? snapshot.sessions.find((row) => row.sessionId === currentSessionId) : void 0) ?? snapshot.sessions[0])?.history ?? [];
			}, [snapshot, currentSessionId]);
			/** Furthest the live scrubber can go back while the window still has data. */
			const liveMaxOffset = (0, react.useMemo)(() => {
				if (rawHistory.length < 2) return 0;
				let minT = Infinity;
				let maxT = -Infinity;
				for (const point of rawHistory) {
					if (point.t < minT) minT = point.t;
					if (point.t > maxT) maxT = point.t;
				}
				return Math.max(0, maxT - minT - rangeMs);
			}, [rawHistory, rangeMs]);
			const liveOffsetClamped = Math.min(liveOffset, liveMaxOffset);
			const topHistory = (0, react.useMemo)(() => {
				if (snapshot === null || snapshot.sessions.length === 0) return [];
				const end = now - liveOffsetClamped;
				return toConsumption(filterRange(rawHistory, end, rangeMs, end));
			}, [
				rawHistory,
				now,
				liveOffsetClamped,
				rangeMs
			]);
			/** Peak consumption rate (tokens/second) inside the selected window. */
			const peakRate = (0, react.useMemo)(() => {
				if (topHistory.length < 2) return 0;
				let peak = 0;
				for (let i = 1; i < topHistory.length; i++) {
					const prev = topHistory[i - 1];
					const point = topHistory[i];
					if (prev === void 0 || point === void 0) continue;
					const dt = (point.t - prev.t) / 1e3;
					if (dt <= 0) continue;
					const rate = point.total / dt;
					if (rate > peak) peak = rate;
				}
				return peak;
			}, [topHistory]);
			const dragHandlers = {
				onPointerDown: onDragStart,
				onPointerMove: onDragMove,
				onPointerUp: onDragEnd,
				onPointerLeave: onDragEnd
			};
			const hostStyle = position !== null ? {
				right: "auto",
				bottom: "auto",
				left: position.x,
				top: position.y
			} : {};
			if (snapshot?.hidden === true || userHidden) return null;
			if (snapshot === null) return (0, react_jsx_runtime.jsxs)("div", {
				ref: hostRef,
				className: TokenHud_module_css_default.host,
				style: {
					...hostStyle,
					cursor: "grab"
				},
				"data-token-hud": true,
				"data-glass": glassStyle,
				...dragHandlers,
				onPointerUp: onPillPointerUp,
				children: [(0, react_jsx_runtime.jsx)(GlassLensDefs, {}), (0, react_jsx_runtime.jsx)(CollapsedChip, {
					total: 0,
					t
				})]
			});
			return (0, react_jsx_runtime.jsxs)("div", {
				ref: hostRef,
				className: TokenHud_module_css_default.host,
				style: hostStyle,
				onPointerMove: trackGlassPointer,
				"data-token-hud": true,
				"data-glass": glassStyle,
				children: [
					(0, react_jsx_runtime.jsx)(GlassLensDefs, {}),
					pressMenu && (0, react_jsx_runtime.jsxs)("div", {
						className: TokenHud_module_css_default.pressMenu,
						"data-press-menu": true,
						children: [
							(0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: TokenHud_module_css_default.pressMenuItem,
								onClick: () => {
									goToDefault();
									suppressClickUntilRef.current = 0;
								},
								children: (0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.pressMenuLabel,
									children: [(0, react_jsx_runtime.jsx)(MenuIcon, { d: defaultPos === null || defaultPos.kind === "corner" ? ICON_CORNER.br : defaultPos.kind === "preset" ? ICON_CORNER[defaultPos.preset] : ICON_CROSSHAIR }), defaultPos === null || defaultPos.kind === "corner" ? t("backToCorner") : defaultPos.kind === "preset" ? `${t("backToDefault")} · ${cornerLabel(defaultPos.preset, t)}` : t("backToCustom")]
								})
							}),
							(0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: TokenHud_module_css_default.pressMenuItem,
								onClick: () => {
									setPressSubMenu((current) => !current);
								},
								"aria-expanded": pressSubMenu,
								children: [(0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.pressMenuLabel,
									children: [(0, react_jsx_runtime.jsx)(MenuIcon, { d: ICON_CROSSHAIR }), t("positionMenu")]
								}), (0, react_jsx_runtime.jsx)("span", {
									className: TokenHud_module_css_default.pressMenuCaret,
									children: "▸"
								})]
							}),
							pressSubMenu && (0, react_jsx_runtime.jsxs)("div", {
								className: TokenHud_module_css_default.pressSubMenu,
								"data-press-menu": true,
								children: [[
									"tr",
									"tl",
									"bl",
									"br"
								].map((preset) => (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: TokenHud_module_css_default.pressMenuItem,
									onClick: () => {
										applyPreset(preset);
										suppressClickUntilRef.current = 0;
									},
									children: (0, react_jsx_runtime.jsxs)("span", {
										className: TokenHud_module_css_default.pressMenuLabel,
										children: [(0, react_jsx_runtime.jsx)(MenuIcon, { d: ICON_CORNER[preset] }), cornerLabel(preset, t)]
									})
								}, preset)), (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: TokenHud_module_css_default.pressMenuItem,
									onClick: () => {
										startSetDefault();
										suppressClickUntilRef.current = 0;
									},
									children: (0, react_jsx_runtime.jsxs)("span", {
										className: TokenHud_module_css_default.pressMenuLabel,
										children: [(0, react_jsx_runtime.jsx)(MenuIcon, { d: ICON_CROSSHAIR }), t("customPos")]
									})
								})]
							}),
							(0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: TokenHud_module_css_default.pressMenuItem,
								title: t("hideHudRestore"),
								onClick: () => {
									try {
										window.localStorage.setItem("dsh-token-panel-hidden", "1");
									} catch {}
									setUserHidden(true);
									setPressMenu(false);
									setPressSubMenu(false);
								},
								children: (0, react_jsx_runtime.jsxs)("span", {
									className: TokenHud_module_css_default.pressMenuLabel,
									children: [(0, react_jsx_runtime.jsx)(MenuIcon, { d: ICON_EYE_OFF }), t("hideHud")]
								})
							}),
							(0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: TokenHud_module_css_default.pressMenuItem,
								onClick: () => {
									setPressMenu(false);
									setPressSubMenu(false);
								},
								children: (0, react_jsx_runtime.jsx)("span", {
									className: TokenHud_module_css_default.pressMenuLabel,
									children: t("cancelMenu")
								})
							})
						]
					}),
					toast !== null && (0, react_jsx_runtime.jsx)("div", {
						className: TokenHud_module_css_default.toast,
						"data-toast": true,
						children: toast
					}),
					hint !== null && (0, react_jsx_runtime.jsx)("div", {
						className: TokenHud_module_css_default.rowHint,
						"data-above": hint.above || void 0,
						style: {
							left: hint.x,
							top: hint.y
						},
						onAnimationEnd: hideHint,
						children: hint.text
					}, hint.key),
					!open && (0, react_jsx_runtime.jsx)("div", {
						...dragHandlers,
						style: { cursor: "grab" },
						onPointerUp: onPillPointerUp,
						"data-hud-handle": true,
						"data-hud-hint": t("hoverHint"),
						children: (0, react_jsx_runtime.jsx)(CollapsedChip, {
							total: totals.total,
							cumulative: totals.cumulative,
							tps,
							t
						})
					}),
					open && (0, react_jsx_runtime.jsxs)("aside", {
						className: TokenHud_module_css_default.panel,
						"data-token-panel": true,
						ref: panelRef,
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: TokenHud_module_css_default.glassGlint,
								"aria-hidden": "true"
							}),
							(0, react_jsx_runtime.jsxs)("header", {
								className: TokenHud_module_css_default.head,
								...dragHandlers,
								"data-hud-handle": true,
								"data-hud-hint": t("hoverHint"),
								children: [
									(0, react_jsx_runtime.jsxs)("span", {
										className: TokenHud_module_css_default.title,
										children: [(0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.titleMark,
											"aria-hidden": true
										}), t("token")]
									}),
									(0, react_jsx_runtime.jsxs)("div", {
										className: TokenHud_module_css_default.viewBar,
										role: "group",
										"aria-label": t("viewSwitch"),
										onPointerDown: (event) => {
											event.stopPropagation();
										},
										children: [(0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: TokenHud_module_css_default.viewButton,
											"data-active": view === "live",
											onClick: () => {
												setView("live");
											},
											children: t("live")
										}), (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: TokenHud_module_css_default.viewButton,
											"data-active": view === "stats",
											onClick: () => {
												setView("stats");
											},
											children: t("stats")
										})]
									}),
									(0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: TokenHud_module_css_default.closeButton,
										onClick: () => {
											setPanelOpen(false);
										},
										onPointerDown: (event) => {
											event.stopPropagation();
										},
										"aria-label": t("close"),
										children: "✕"
									})
								]
							}),
							view === "live" ? (0, react_jsx_runtime.jsxs)("div", {
								className: TokenHud_module_css_default.body,
								children: [topHistory.length >= 2 && (0, react_jsx_runtime.jsxs)("section", {
									className: TokenHud_module_css_default.section,
									children: [
										(0, react_jsx_runtime.jsxs)("div", {
											className: TokenHud_module_css_default.sectionLabel,
											children: [(0, react_jsx_runtime.jsx)("span", { children: t("trendTitle") }), (0, react_jsx_runtime.jsx)("div", {
												className: TokenHud_module_css_default.rangeBar,
												role: "group",
												"aria-label": t("timeRange"),
												children: RANGES.map((range) => (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: TokenHud_module_css_default.rangeButton,
													"data-active": range.ms === rangeMs,
													onClick: () => {
														setRangeMs(range.ms);
													},
													children: range.label
												}, range.label))
											})]
										}),
										peakRate > 0 && (0, react_jsx_runtime.jsxs)("div", {
											className: TokenHud_module_css_default.peakRow,
											children: [
												(0, react_jsx_runtime.jsx)("span", {
													className: TokenHud_module_css_default.peakDot,
													"aria-hidden": true
												}),
												(0, react_jsx_runtime.jsx)("span", { children: t("peakLabel") }),
												(0, react_jsx_runtime.jsx)("span", {
													className: TokenHud_module_css_default.peakValue,
													children: peakRate >= 10 ? Math.round(peakRate) : peakRate.toFixed(1)
												}),
												(0, react_jsx_runtime.jsx)("span", {
													className: TokenHud_module_css_default.peakUnit,
													children: "t/s"
												})
											]
										}),
										(0, react_jsx_runtime.jsx)("div", {
											className: TokenHud_module_css_default.sparkWrap,
											children: (0, react_jsx_runtime.jsx)(Sparkline, {
												points: topHistory,
												now: now - liveOffsetClamped,
												follow: true,
												t
											})
										}),
										(0, react_jsx_runtime.jsx)(Scrubber, {
											offset: liveOffsetClamped,
											max: liveMaxOffset,
											onChange: setLiveOffset,
											t
										})
									]
								}), (0, react_jsx_runtime.jsxs)("section", {
									className: TokenHud_module_css_default.section,
									children: [(0, react_jsx_runtime.jsxs)("div", {
										className: TokenHud_module_css_default.sectionLabel,
										children: [(0, react_jsx_runtime.jsx)("span", { children: t("sessionTitle") }), (0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.sectionCount,
											children: fill(t("sessionsActive"), { count: snapshot.sessions.length })
										})]
									}), (() => {
										const current = currentSessionId !== void 0 ? snapshot.sessions.find((row) => row.sessionId === currentSessionId) : void 0;
										const others = snapshot.sessions.filter((row) => row.sessionId !== current?.sessionId);
										const rows = current !== void 0 ? [current, ...showAll ? others : []] : showAll ? snapshot.sessions : snapshot.sessions.slice(0, 1);
										if (rows.length === 0 && others.length === 0) return (0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.empty,
											children: t("noSessions")
										});
										return (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
											rows.map((row) => (0, react_jsx_runtime.jsx)(SessionRow, {
												row,
												prices,
												modelPrices,
												rangeMs,
												now,
												t,
												onHint: showHint,
												onHintEnd: hideHint
											}, row.sessionId)),
											!showAll && others.length > 0 && (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: TokenHud_module_css_default.moreButton,
												onClick: () => {
													setShowAll(true);
												},
												children: [(0, react_jsx_runtime.jsx)("span", {
													className: TokenHud_module_css_default.moreCaret,
													children: "▾"
												}), fill(t("expandAll"), { count: others.length })]
											}),
											showAll && others.length > 0 && (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: TokenHud_module_css_default.moreButton,
												onClick: () => {
													setShowAll(false);
												},
												children: [(0, react_jsx_runtime.jsx)("span", {
													className: TokenHud_module_css_default.moreCaret,
													children: "▴"
												}), t("collapseAll")]
											})
										] });
									})()]
								})]
							}) : (0, react_jsx_runtime.jsx)(StatsView, {
								stats,
								t,
								budgetMonthly,
								totalCost: totalCostNow,
								effectiveBalance,
								officialBalance: balance,
								balanceLoading,
								hasManualBalance: userBalance !== null,
								onRefreshBalance: () => {
									refreshBalance();
								},
								onResetBalance: resetBalance,
								editing,
								setEditing,
								editDraft,
								setEditDraft,
								editInputRef,
								onSave: saveEdit,
								onHint: showHint,
								onHintEnd: hideHint
							}),
							(0, react_jsx_runtime.jsxs)("footer", {
								className: TokenHud_module_css_default.foot,
								children: [
									(0, react_jsx_runtime.jsxs)("div", {
										className: TokenHud_module_css_default.footCol,
										children: [(0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.footHint,
											children: error !== null ? fill(t("disconnected"), { error }) : view === "live" ? fill(t("pollLive"), {
												total: formatNumber(totals.cumulative),
												out: formatNumber(totals.output)
											}) : t("pollStats")
										}), (0, react_jsx_runtime.jsxs)("span", {
											className: TokenHud_module_css_default.footSecond,
											children: [prices.mode !== void 0 && (0, react_jsx_runtime.jsx)("span", {
												className: TokenHud_module_css_default.footPrice,
												"data-mode": prices.mode,
												children: prices.mode === "peak" ? t("pricePeak") : prices.mode === "offpeak" ? t("priceOffpeak") : t("priceFlat")
											}), tps > 0 && (0, react_jsx_runtime.jsxs)("span", {
												className: TokenHud_module_css_default.footTps,
												children: [tps >= 10 ? Math.round(tps) : tps.toFixed(1), " t/s"]
											})]
										})]
									}),
									(0, react_jsx_runtime.jsxs)("div", {
										className: `${TokenHud_module_css_default.footCol} ${TokenHud_module_css_default.footRightCol}`,
										children: [(0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.footCost,
											children: t("costNow")
										}), (0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.footCost,
											children: (0, react_jsx_runtime.jsx)("b", { children: totalCostText })
										})]
									}),
									(0, react_jsx_runtime.jsxs)("div", {
										className: `${TokenHud_module_css_default.footCol} ${TokenHud_module_css_default.footRightCol}`,
										children: [(0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.footDate,
											children: formatDateShort(snapshot.generatedAt)
										}), (0, react_jsx_runtime.jsx)("span", {
											className: TokenHud_module_css_default.mono,
											children: new Date(snapshot.generatedAt).toLocaleTimeString()
										})]
									})
								]
							})
						]
					})
				]
			});
		}
		//#endregion
		//#region lib/client/index.js
		/** Locale namespace for the HUD copy. */
		const NS = "token-panel";
		/** Required client services. */
		const inject = [
			"slots",
			"locale",
			"sessions"
		];
		/**
		* Mount the token HUD through a body portal: a fixed glass panel showing
		* live token consumption across sessions, polling the host snapshot route.
		* Copy follows the DSH locale (en/zh) via `ctx.locale`.
		*/
		function apply(ctx) {
			const en = {
				token: "TOKEN HUD",
				live: "Live",
				stats: "Stats",
				close: "Close",
				byDay: "Daily",
				byMonth: "Monthly",
				all: "All",
				totalLabel: "Cumulative",
				totalSub: "token",
				approx: "≈",
				currentPressure: "Current context pressure",
				cumulativeUsage: "Cumulative usage",
				expandAll: "Show all {count} sessions",
				collapseAll: "Collapse to current session",
				noSessions: "No active sessions",
				waiting: "Waiting for data…",
				noStats: "No stats yet (recorded automatically once sessions run)",
				noDaily: "No daily data",
				noMonthly: "No monthly data",
				loading: "Loading stats…",
				input: "Input",
				output: "Output",
				cacheRead: "Cache read",
				cacheWrite: "Cache write",
				pressure: "Pressure",
				projected: "Projected",
				capacity: "Capacity",
				cost: "Cost",
				costTitle: "Estimated cost of this session",
				today: "Today",
				yesterday: "Yesterday",
				thisMonth: "This month",
				monthFmt: "{y}/{m}",
				pollLive: "Live · Cumulative {total} · Output {out}",
				pollStats: "Daily & monthly stats",
				pricePeak: "peak rate",
				priceOffpeak: "off-peak rate",
				priceFlat: "flat rate",
				balanceTitle: "DeepSeek account balance",
				balanceLabel: "Balance",
				balanceApiLabel: "API balance",
				balanceLocalLabel: "Local balance",
				balanceUnavailable: "Unavailable",
				balanceRefresh: "Refresh account balance",
				balanceUseOfficial: "Use API balance",
				budgetLabel: "Monthly budget",
				budgetOver: "over budget",
				disconnected: "Disconnected · {error}",
				timeRange: "Time range",
				viewSwitch: "View switch",
				granularity: "Granularity",
				openPanel: "Open Token panel",
				dragHint: "Drag to move the panel",
				hoverHint: "Click to open · Drag to move · Hold for position menu",
				backToDefault: "Back to default",
				backToCustom: "Back to custom position",
				backToCustomDone: "Back to custom position",
				backToCorner: "Bottom-right corner",
				backToCornerDone: "Reset to bottom-right",
				positionMenu: "Position",
				cornerTL: "Top-left corner",
				cornerTR: "Top-right corner",
				cornerBL: "Bottom-left corner",
				cornerBR: "Bottom-right corner",
				customPos: "Custom position…",
				setAsDefault: "Change default position",
				setDefaultHint: "Drag the panel to a new spot and release to save as default",
				defaultSaved: "Default position saved",
				defaultSetTo: "Default set to {pos}",
				cancelMenu: "Cancel",
				contextBar: "Context usage {pct}%",
				trendTitle: "Live trend",
				sessionTitle: "Sessions",
				summaryTitle: "Summary",
				peakLabel: "Peak",
				sessionsActive: "{count} active",
				daysCount: "{count} days",
				monthsCount: "{count} months",
				expandDays: "Expand all {count} days",
				expandMonths: "Expand all {count} months",
				collapseList: "Collapse",
				editHint: "Click to edit",
				editSaved: "Saved",
				balanceLocalNote: "Balance decreases locally by estimated token cost · Budget drives the monthly meter",
				costNow: "Current cost",
				budgetInput: "Edit monthly budget",
				balanceInput: "Edit local balance",
				notSet: "Not set",
				costTiny: "¥{yuan}",
				unpriced: "unpriced",
				unpricedHint: "Unpriced models: {models} — tokens counted, cost excluded",
				unpricedNote: "Unpriced (tokens counted, cost excluded): {models}",
				searchUsageNote: "Search: exact {exact} {exactCost} · estimated {estimated} {estimatedCost} · uncovered {uncovered}",
				balanceBasisReset: "Cost basis updated — local balance baseline reset; showing the API balance again",
				scrubLabel: "Scrub through time",
				hideHud: "Hide HUD",
				hideHudRestore: "Hidden — restore from DSH settings",
				showHud: "Hide Token HUD",
				showHudDesc: "Turn on to hide the whole HUD (pill included).",
				settingsTitle: "Token Panel",
				glassStyle: "Glass effect",
				glassStyleDesc: "Liquid glass adds refractive highlights; Frosted is calmer and cheaper to render.",
				glassLiquid: "Liquid glass",
				glassFrosted: "Frosted",
				updateCheckTitle: "Updates",
				updateCheckDesc: "Check GitHub Releases for a newer version of this plugin",
				updateCheckButton: "Check for updates",
				updateChecking: "Checking…",
				updateAvailable: "New version v{latest} available (current v{current})",
				updateUpToDate: "Up to date · v{version}",
				updateCheckFailed: "Update check failed — try again later",
				updateViewRelease: "Release page",
				imagePasted: "🖼 User sent an image: {path}"
			};
			const zh = {
				token: "TOKEN HUD",
				live: "实时",
				stats: "统计",
				close: "收起",
				byDay: "按日",
				byMonth: "按月",
				all: "全部",
				totalLabel: "累计消耗",
				totalSub: "token",
				approx: "≈",
				currentPressure: "当前上下文压力",
				cumulativeUsage: "累计消耗",
				expandAll: "展开全部 {count} 个会话",
				collapseAll: "收起，只看当前会话",
				noSessions: "无活动会话",
				waiting: "等待数据…",
				noStats: "暂无统计数据（使用会话后自动记录）",
				noDaily: "暂无按日数据",
				noMonthly: "暂无按月数据",
				loading: "统计数据加载中…",
				input: "输入",
				output: "输出",
				cacheRead: "缓存读",
				cacheWrite: "缓存写",
				pressure: "压力",
				projected: "预计",
				capacity: "容量",
				cost: "成本",
				costTitle: "本会话估算花费",
				today: "今天",
				yesterday: "昨天",
				thisMonth: "本月",
				monthFmt: "{y}/{m}",
				pollLive: "实时 · 累计 {total} · 输出 {out}",
				pollStats: "按日按月统计",
				pricePeak: "高峰价",
				priceOffpeak: "空闲价",
				priceFlat: "标准价",
				balanceTitle: "DeepSeek 账户余额",
				balanceLabel: "余额",
				balanceApiLabel: "官网余额",
				balanceLocalLabel: "本地余额",
				balanceUnavailable: "未获取",
				balanceRefresh: "刷新账户余额",
				balanceUseOfficial: "使用官网余额",
				budgetLabel: "本月预算",
				budgetOver: "超支",
				disconnected: "连接中断 · {error}",
				timeRange: "时间范围",
				viewSwitch: "视图切换",
				granularity: "统计粒度",
				openPanel: "打开 Token 面板",
				dragHint: "拖拽标题可移动面板",
				hoverHint: "单击打开 · 拖动移动 · 长按位置菜单",
				backToDefault: "回到默认位置",
				backToCustom: "回到自定义位置",
				backToCustomDone: "已回到自定义位置",
				backToCorner: "右下角",
				backToCornerDone: "已回到右下角",
				positionMenu: "位置",
				cornerTL: "左上角",
				cornerTR: "右上角",
				cornerBL: "左下角",
				cornerBR: "右下角",
				customPos: "自定义位置…",
				setAsDefault: "更改默认位置",
				setDefaultHint: "把面板拖到新位置，松手保存为默认",
				defaultSaved: "默认位置已更新",
				defaultSetTo: "默认位置已设为 {pos}",
				cancelMenu: "取消",
				contextBar: "上下文占用 {pct}%",
				trendTitle: "实时趋势",
				sessionTitle: "会话",
				summaryTitle: "汇总",
				peakLabel: "峰值",
				sessionsActive: "{count} 活跃",
				daysCount: "{count} 天",
				monthsCount: "{count} 个月",
				expandDays: "展开全部 {count} 天",
				expandMonths: "展开全部 {count} 个月",
				collapseList: "收起",
				editHint: "点击修改",
				editSaved: "已保存",
				balanceLocalNote: "余额随 token 消耗本地估算递减 · 预算用于本月进度条",
				costNow: "当前花费",
				budgetInput: "修改本月预算",
				balanceInput: "修改本地余额",
				notSet: "未设置",
				costTiny: "¥{yuan}",
				unpriced: "未定价",
				unpricedHint: "未定价模型：{models}（token 已计入，费用未计入）",
				unpricedNote: "未定价（token 已计入，费用未计入）：{models}",
				searchUsageNote: "搜索：精确 {exact} 次 {exactCost} · 估算 {estimated} 次 {estimatedCost} · 未覆盖 {uncovered} 次",
				balanceBasisReset: "计费口径已更新，本地余额基线已重置，已恢复显示官网余额",
				scrubLabel: "拖动查看更早时间",
				hideHud: "隐藏 HUD",
				hideHudRestore: "已隐藏 — 可在 DSH 设置中恢复",
				showHud: "隐藏Token HUD",
				showHudDesc: "开启后隐藏整个 HUD（含右下角胶囊）。",
				settingsTitle: "Token 面板",
				glassStyle: "玻璃效果",
				glassStyleDesc: "液态玻璃带折射高光；普通磨砂更克制，渲染开销也更低。",
				glassLiquid: "液态玻璃",
				glassFrosted: "普通磨砂",
				updateCheckTitle: "检测更新",
				updateCheckDesc: "从 GitHub Releases 检查插件是否有新版本",
				updateCheckButton: "检查更新",
				updateChecking: "检测中…",
				updateAvailable: "发现新版本 v{latest}（当前 v{current}）",
				updateUpToDate: "已是最新版本 v{version}",
				updateCheckFailed: "检查失败，请稍后再试",
				updateViewRelease: "查看发布页",
				imagePasted: "🖼 用户发来图片：{path}"
			};
			ctx.effect(() => ctx.locale.register(NS, {
				en,
				zh
			}), "token-panel: locale");
			const t = ctx.locale.bind(NS);
			const host = document.createElement("div");
			host.dataset.tokenPanelHost = "";
			document.body.appendChild(host);
			const root = (0, react_dom_client.createRoot)(host);
			root.render((0, react_jsx_runtime.jsx)(TokenHud, {
				t,
				sessionsList: ctx.sessions.list
			}));
			ctx.effect(() => () => {
				root.unmount();
				host.remove();
			}, "token-panel: hud");
			ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "token-panel",
				order: 100,
				label: () => t("settingsTitle"),
				inject: () => ({ t })
			}, TokenPanelSettingsSection)), "token-panel: settings section");
			ctx.effect(() => {
				const sendImage = (file) => {
					sendPastedImage(file, ctx.sessions, t);
				};
				const onPaste = (event) => {
					const items = event.clipboardData?.items;
					if (items === void 0) return;
					for (const item of items) {
						if (item.kind !== "file" || !item.type.startsWith("image/")) continue;
						const file = item.getAsFile();
						if (file === null) continue;
						event.preventDefault();
						event.stopPropagation();
						sendImage(file);
						break;
					}
				};
				const onDrop = (event) => {
					const files = event.dataTransfer?.files;
					if (files === void 0 || files.length === 0) return;
					const file = Array.from(files).find((f) => f.type.startsWith("image/"));
					if (file === void 0) return;
					event.preventDefault();
					sendImage(file);
				};
				document.addEventListener("paste", onPaste, true);
				document.addEventListener("drop", onDrop, true);
				return () => {
					document.removeEventListener("paste", onPaste, true);
					document.removeEventListener("drop", onDrop, true);
				};
			}, "token-panel: image bridge");
		}
		/** Save a pasted image via the host route, then send it to the conversation:
		*  an image block (renders like a multimodal attachment) plus the modlens
		*  description as text; when no description is available, falls back to a
		*  text message carrying the file path so the vision skill can read it. */
		async function sendPastedImage(file, sessions, t) {
			try {
				const result = await (await fetch("/plugins/dsh-token-panel/image-paste", {
					method: "POST",
					body: file,
					headers: { "content-type": file.type }
				})).json();
				if (result.path === void 0) {
					console.warn("token-panel: image paste rejected", result.error);
					return;
				}
				const current = sessions.list.getSnapshot().current;
				const session = current !== void 0 ? sessions.binding(current)?.session : void 0;
				if (session === void 0) {
					console.warn("token-panel: no active session for the pasted image");
					return;
				}
				const mediaType = file.type;
				if (result.description !== void 0 && result.description.length > 0) {
					const dataUrl = await readAsDataURL(file);
					const data = dataUrl.slice(dataUrl.indexOf(",") + 1);
					await session.prompt([{
						type: "image",
						mediaType,
						data,
						name: file.name
					}, {
						type: "text",
						text: result.description
					}], "queue");
				} else await session.prompt([{
					type: "text",
					text: t("imagePasted").replace("{path}", result.path)
				}], "queue");
			} catch (error) {
				console.warn("token-panel: image paste failed", error);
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
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map