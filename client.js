// Generated from ui/ and terminal/ by ui/build.mjs. Do not edit the output.
window.__ModuleLoader__.load({ id: '@local/dsh-ssh', factory(require) {
'use strict'
const React = require('react')
const css = "/* Theme surfaces are shared with DSH. No separate pane, muted card fills or zebra rows. */\n.ss,.ss-trigger {\n  --ss-bg:var(--dsw-alias-bg-base); --ss-paper:var(--ss-bg);\n  --ss-text:var(--dsw-alias-label-primary); --ss-muted:var(--dsw-alias-label-secondary);\n  --ss-accent:var(--dsw-alias-brand-primary); --ss-ok:var(--dsw-alias-state-success-primary);\n  --ss-warn:var(--dsw-alias-state-warn-primary); --ss-bad:var(--dsw-alias-state-error-primary);\n  --ss-edge:var(--dsw-alias-border-l1); --ss-edge2:var(--dsw-alias-border-l2);\n  --ss-tint:color-mix(in srgb,var(--ss-ok) 6%,transparent);\n  --ss-active:color-mix(in srgb,var(--ss-ok) 11%,transparent);\n  --ss-ink:color-mix(in srgb,var(--ss-ok) 53%,var(--ss-text));\n  --ss-focus:color-mix(in srgb,var(--ss-ok) 76%,var(--ss-text));\n  --ss-mono:ui-monospace,'Cascadia Mono',Consolas,'SFMono-Regular',monospace;\n  font:inherit; font-size:13px; line-height:1.45; color:var(--ss-text); box-sizing:border-box;\n  pointer-events:auto; -webkit-app-region:no-drag; min-width:0;\n}\n.ss * {box-sizing:border-box; min-width:0}\n.ss :is(button,input,textarea) {font:inherit; color:inherit}\n.ss svg,.ss-trigger svg {flex:none; display:block}\n.ss :is(p,h2,h3,pre,ul,li) {margin:0; padding:0; overflow-wrap:anywhere}\n.ss :is(ul,li) {list-style:none}\n.ss h2 {font-size:16px; font-weight:620; line-height:1.4}\n.ss h3,.ss strong {font-size:13px; font-weight:560}\n.ss .ss-hint,.ss small {font-size:12px; line-height:1.45; color:var(--ss-muted); overflow-wrap:anywhere}\n.ss code,.ss pre,.ss textarea.ss-control {font:12px/1.5 var(--ss-mono); white-space:pre-wrap; overflow-wrap:anywhere; user-select:text}\n.ss :is(.ss-row,.ss-check,.ss-tools,.ss-hgroup,.ss-itemTools,.ss-folderTools,.ss-alias,.ss-itemEnd,.ss-profileMeta,.ss-auth,.ss-quickFoot,.ss-connections,.ss-filters) {display:flex; gap:6px; align-items:center}\n.ss .ss-row,.ss .ss-check {flex-wrap:wrap}\n.ss :is(.ss-field,.ss-stack,.ss-listPane,.ss-locked,.ss-noMatch,.ss-empty) {display:flex; flex-direction:column; gap:10px}\n.ss .ss-field {gap:4px}\n.ss .ss-field>span {font-weight:520; font-size:12px}\n.ss .ss-between,.ss .ss-quickFoot {justify-content:space-between}\n.ss .ss-check {cursor:pointer; font-size:12px}\n.ss .ss-check input {margin:0; width:14px; height:14px; accent-color:var(--ss-focus)}\n.ss button,.ss-trigger {display:inline-flex; align-items:center; justify-content:center; flex:none; gap:5px; min-height:30px; white-space:nowrap; cursor:pointer; border:1px solid var(--ss-edge2); border-radius:7px; padding:0 10px; background:transparent; transition:background-color .12s,color .12s,border-color .12s}\n.ss button:disabled {cursor:not-allowed; opacity:.45}\n.ss button:hover:not(:disabled),.ss-trigger:hover {background:var(--ss-tint); color:var(--ss-ink)}\n.ss :is(.ss-icon,.ss-ghost,.ss-text,.ss-id,.ss-tab,.ss-folder,.ss-entry,.ss-filter,.ss-connect) {border-color:transparent}\n.ss .ss-icon {width:28px; height:28px; min-height:28px; padding:0; color:var(--ss-muted); border-radius:6px}\n.ss .ss-small {font-size:12px; min-height:26px; padding-inline:8px}\n.ss :is(.ss-text,.ss-id) {font-size:12px; color:var(--ss-muted); min-height:23px; padding:0 4px}\n.ss .ss-id {font:11px var(--ss-mono); user-select:text}\n.ss .ss-primary {background:var(--ss-ink); color:var(--ss-bg); border-color:transparent; font-weight:550}\n.ss .ss-primary:hover:not(:disabled) {background:color-mix(in srgb,var(--ss-ink) 80%,var(--ss-text)); color:var(--ss-bg)}\n.ss :is(.ss-bad,.ss-danger) {color:var(--ss-bad)}\n.ss .ss-danger:hover:not(:disabled),.ss .ss-folderTools .ss-icon:last-child:hover:not(:disabled) {color:var(--ss-bad); background:color-mix(in srgb,var(--ss-bad) 8%,transparent)}\n.ss .ss-warn {color:var(--ss-warn)}\n.ss .ss-accent {color:var(--ss-ink)}\n.ss .ss-success {color:var(--ss-ok); font-size:12px}\n.ss .ss-feedback {padding-block:3px}\n.ss .ss-response {position:sticky; top:0; z-index:2; background:var(--ss-bg); padding-block:3px}\n.ss-dialog .ss-response {background:var(--ss-paper); top:-4px}\n.ss .ss-dim {color:var(--ss-muted); overflow-wrap:anywhere}\n.ss .ss-selected,.ss .ss-filter[aria-pressed=true] {background:transparent; color:var(--ss-ink); border-color:transparent; font-weight:600; position:relative}\n.ss :is(.ss-filter[aria-pressed=true],.ss-selected)::after {content:''; position:absolute; height:2px; bottom:0; inset-inline:7px; border-radius:2px; background:var(--ss-ok)}\n/* Keep the ring local to plugin controls, not the terminal's helper textarea.\n   Resolve it again on fields so that an invalid field uses its own color. */\n.ss,.ss-trigger,.ss .ss-control {--ss-focus-ring:0 0 0 2px color-mix(in srgb,var(--ss-focus) 16%,transparent)}\n.ss :is(.ss-btn,.ss-log,summary):focus,.ss-trigger:focus {outline:2px solid transparent; outline-offset:-2px}\n.ss :is(.ss-btn,.ss-log,summary):focus-visible,.ss-trigger:focus-visible {outline-color:var(--ss-focus)}\n.ss :is(.ss-primary,.ss-connect,summary):focus-visible {outline-offset:1px}\n.ss .ss-check input:focus-visible {outline:2px solid var(--ss-focus); outline-offset:2px}\n.ss .ss-control {min-width:0; width:100%; min-height:32px; border:1px solid var(--ss-edge2); border-radius:7px; background:var(--ss-bg); padding:5px 9px; color:var(--ss-text); user-select:text}\n.ss .ss-control:enabled:hover,.ss :where(.ss-choiceBox):hover>.ss-control:enabled {border-color:color-mix(in srgb,var(--ss-focus) 45%,var(--ss-edge2))}\n.ss .ss-control:enabled:is(:focus,[aria-expanded=true]),.ss-trigger[aria-expanded=true] {border-color:var(--ss-focus); box-shadow:var(--ss-focus-ring)}\n.ss .ss-control:focus {outline:1px solid transparent; outline-offset:0}\n.ss .ss-control:focus-visible {outline-color:var(--ss-focus)}\n@media (forced-colors:none) {\n  .ss .ss-control:is(:user-invalid,[aria-invalid=true]:not(:placeholder-shown)) {--ss-focus:var(--ss-bad); border-color:var(--ss-focus)}\n}\n@media (forced-colors:active) {\n  .ss,.ss-trigger,.ss .ss-control {--ss-focus:Highlight; --ss-focus-ring:none}\n}\n.ss .ss-control::placeholder {color:var(--ss-muted); opacity:.78}\n.ss .ss-control::file-selector-button {font:inherit; padding:3px 7px; border:0; outline-color:var(--ss-focus); color:var(--ss-ink); border-radius:4px; background:var(--ss-tint); cursor:pointer}\n.ss .ss-control[type=file] {padding:4px; font-size:12px}\n.ss fieldset {margin:0; padding:0; border:none}\n.ss .ss-grid2,.ss .ss-gridPort {display:grid; grid-template-columns:1fr 1fr; gap:10px}\n.ss .ss-gridPort {grid-template-columns:1fr 86px}\n.ss .ss-card {border-inline-start:2px solid var(--ss-accent); padding:4px 10px}\n.ss .ss-alert {color:var(--ss-bad); font-size:12px; padding:6px 9px; border-radius:6px; background:color-mix(in srgb,var(--ss-bad) 7%,transparent); overflow-wrap:anywhere}\n.ss .ss-alert>span {flex:1 1 0; min-width:0}\n.ss .ss-progress {display:flex; align-items:center; gap:8px; flex:1; min-height:25px}\n.ss .ss-progress>i {flex:none; width:13px; height:13px; border:2px solid var(--ss-edge2); border-top-color:var(--ss-focus);\n  border-inline-end-color:var(--ss-focus); border-radius:50%; animation:ss-progress-spin .85s linear infinite}\n@keyframes ss-progress-spin {to {transform:rotate(1turn)}}\n.ss .ss-connectionStatus {position:relative; display:grid; grid-template-columns:auto minmax(0,1fr) auto;\n  align-items:center; gap:10px; padding:9px 10px 11px; background:var(--ss-tint); border-radius:10px;\n  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ss-ok) 16%,transparent); overflow:hidden}\n.ss .ss-connectionGlyph {width:32px; height:32px; border-radius:9px; display:grid; place-items:center;\n  background:var(--ss-active); color:var(--ss-ink)}\n.ss .ss-connectionText {display:grid; gap:1px; line-height:1.35}\n.ss .ss-connectionText strong {white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:600; text-align:start}\n.ss .ss-connectionText small {font-size:11.5px; color:var(--ss-ink)}\n.ss .ss-cancelConnect {gap:3px; border-color:var(--ss-edge2); background:var(--ss-paper); color:var(--ss-text);\n  min-height:27px; padding:0 8px 0 6px; border-radius:7px; font-size:12px; font-weight:500}\n.ss .ss-cancelConnect:hover:not(:disabled) {border-color:var(--ss-focus); background:var(--ss-paper)}\n.ss .ss-connectionTrack {position:absolute; inset:auto 0 0; height:3px; overflow:hidden;\n  background:color-mix(in srgb,var(--ss-ok) 14%,transparent)}\n.ss .ss-connectionTrack::after {content:''; display:block; width:44%; height:100%; border-radius:3px;\n  background:linear-gradient(90deg,transparent,var(--ss-focus) 45%,var(--ss-ok) 70%,transparent);\n  animation:ss-connection-slide 1.55s ease-in-out infinite}\n@keyframes ss-connection-slide {from {transform:translateX(-100%)} to {transform:translateX(230%)}}\n@media (prefers-reduced-motion:reduce) {\n  .ss .ss-progress>i,.ss .ss-connectionTrack::after {animation:none}\n  .ss .ss-connectionTrack::after {width:100%; background:repeating-linear-gradient(120deg,var(--ss-focus) 0 6px,transparent 6px 10px)}\n}\n@media (forced-colors:active) {\n  .ss .ss-connectionStatus {outline:1px solid CanvasText; outline-offset:-1px}\n  .ss .ss-connectionTrack::after {background:Highlight; forced-color-adjust:none}\n}\n.ss .ss-search {display:flex; align-items:center; position:relative; flex:1; color:var(--ss-muted)}\n.ss .ss-search>svg {position:absolute; inset-inline-start:10px; pointer-events:none}\n.ss .ss-search .ss-control {padding-inline:31px 8px; min-height:30px; font-size:12px}\n.ss .ss-settings {border-block-start:1px solid var(--ss-edge); padding:7px 0 0}\n.ss .ss-settings>summary {display:flex; gap:7px; align-items:center; padding-block:2px; cursor:pointer; list-style:none; font-size:13px; font-weight:530}\n.ss .ss-settings>summary::-webkit-details-marker {display:none}\n.ss .ss-settings>summary>svg:first-child {color:var(--ss-ink)}\n.ss .ss-settings>summary>small {margin-inline-start:auto; font-weight:400}\n.ss .ss-settings>summary>svg:last-child {color:var(--ss-muted); transition:transform .15s}\n.ss .ss-settings[open]>summary {margin-bottom:8px; color:var(--ss-ink)}\n.ss .ss-settings[open]>summary>svg:last-child {transform:rotate(90deg)}\n.ss .ss-settings .ss-stack {gap:8px}\n.ss .ss-settings .ss-card {padding:3px 0 3px 10px; border-color:var(--ss-edge2)}\n.ss .ss-stack>.ss-settings+.ss-settings {margin-top:-3px}\n.ss fieldset>.ss-row:last-child {border-top:1px solid var(--ss-edge); padding-top:11px}\n.ss .ss-submitTools {justify-content:flex-end}\n.ss fieldset>.ss-row:last-child .ss-primary:first-child:not(:last-child) {background:transparent; color:var(--ss-ink); border-color:var(--ss-edge2)}\n.ss fieldset>.ss-row:last-child .ss-primary:first-child:not(:last-child):hover {background:var(--ss-tint)}\n/* Main library */\n.ss-page {container-type:inline-size; width:100%; height:100%; min-height:0; padding:0 clamp(12px,3vw,36px); overflow:auto; background:var(--ss-bg); scrollbar-width:thin}\n.ss-page .ss-shell {max-width:1060px; margin-inline:auto; padding:clamp(15px,3vh,30px) 0 36px}\n.ss .ss-pageHead,.ss .ss-toolbar {display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap}\n.ss .ss-pageHead {margin-bottom:16px}\n.ss .ss-pageHead h2 {font-size:20px; font-weight:620; letter-spacing:-.025em; white-space:nowrap; flex:none}\n.ss .ss-hgroup {gap:8px; flex:1}\n.ss .ss-tools {gap:3px}\n.ss .ss-tools .ss-primary {margin-inline-start:5px}\n.ss .ss-divider {height:16px; border-inline-start:1px solid var(--ss-edge); margin-inline:7px}\n.ss .ss-locked {width:min(335px,100%); margin:clamp(30px,14vh,136px) auto; gap:14px}\n.ss .ss-locked>svg {color:var(--ss-ink)}\n.ss .ss-locked h3 {font-size:17px}\n.ss .ss-empty,.ss .ss-noMatch {align-items:center; text-align:center; justify-content:center; gap:10px}\n.ss .ss-noMatch {padding:24px 0}\n.ss .ss-empty {min-height:min(52dvh,490px); padding:32px 0; gap:14px}\n.ss .ss-empty>.ss-row {justify-content:center; gap:8px}\n.ss .ss-empty .ss-ghost {color:var(--ss-muted); margin-top:-7px}\n.ss .ss-emptyArt {width:116px; height:80px; display:grid; place-items:center; border-radius:50%; position:relative; color:var(--ss-ink); background:radial-gradient(ellipse at center,var(--ss-active),transparent 70%)}\n.ss .ss-emptyArt>svg:first-child {stroke-width:1.15; transform:translateX(-7px)}\n.ss .ss-emptyArt>svg:last-child {position:absolute; right:18px; bottom:10px; background:var(--ss-bg); border-radius:5px; color:var(--ss-ok)}\n.ss .ss-toolbar {padding-bottom:10px; border-bottom:1px solid var(--ss-edge)}\n.ss .ss-toolbar .ss-tools {flex:0 1 325px}\n.ss .ss-toolbar .ss-search {margin-inline-end:4px}\n.ss .ss-filters {gap:3px; flex-wrap:wrap}\n.ss .ss-tagChoice {margin-inline-start:6px; max-width:min(180px,42cqi)}\n.ss .ss-tagChoice .ss-choice>label {position:absolute; width:1px; height:1px; clip-path:inset(50%); overflow:hidden}\n.ss .ss-tagChoice .ss-choiceButton {width:auto; min-height:28px; padding:0 7px; gap:7px; font-size:12px; color:var(--ss-muted)}\n.ss .ss-clipboard {position:sticky; top:0; z-index:1; padding:4px 8px; border-radius:7px; border:1px solid var(--ss-edge); background:var(--ss-bg); color:var(--ss-ink); font-size:12px}\n.ss .ss-clipboard>span {white-space:nowrap; text-overflow:ellipsis; overflow:hidden; flex:1}\n.ss .ss-filter {color:var(--ss-muted); padding:0 9px; min-height:29px; font-size:12px}\n.ss .ss-filter small,.ss .ss-folder small {font-size:11px; font-variant-numeric:tabular-nums; color:inherit; opacity:.75; font-weight:450}\n.ss .ss-connections {flex-wrap:wrap; gap:5px; max-height:106px; overflow:auto; scrollbar-width:thin}\n.ss .ss-live {font-size:12px; min-height:27px; max-width:100%; padding:0 8px; border-radius:7px; gap:6px; border-color:var(--ss-edge)}\n.ss .ss-live>svg {color:var(--ss-muted); transform:rotate(-45deg)}\n.ss .ss-live span,.ss .ss-alias strong {white-space:pre-wrap; overflow-wrap:anywhere; text-align:start}\n.ss :is(.ss-address,.ss-folder>span,.ss-path,.ss-tab span),.ss-trigger .ss-current {overflow:hidden; white-space:nowrap; text-overflow:ellipsis}\n/* A single aligned tree, not two competing folder and card panes. */\n.ss .ss-library {--ss-indent:19px; --ss-line:color-mix(in srgb,var(--ss-accent) 14%,var(--ss-edge)); margin:0; padding:0; display:block}\n.ss .ss-children {position:relative}\n.ss .ss-children::before {content:''; position:absolute; left:calc(13px + var(--ss-depth) * var(--ss-indent)); top:0; bottom:5px; width:1px; background:var(--ss-line); pointer-events:none}\n.ss .ss-profile,.ss .ss-folderRow {display:flex; align-items:center; gap:6px; border-radius:7px; padding:0 5px 0 calc(5px + var(--ss-depth) * var(--ss-indent)); position:relative; transition:background .12s}\n.ss .ss-folderRow {min-height:32px; margin-top:2px}\n.ss .ss-profile {min-height:32px; flex-wrap:nowrap; padding-block:0}\n.ss :is(.ss-folderRow,.ss-profile):is(:hover,:focus-within) {background:var(--ss-tint)}\n.ss .ss-profile[draggable=true] .ss-entry {cursor:grab}\n.ss .ss-profile[draggable=true] .ss-entry:active,.ss .ss-grip:active {cursor:grabbing}\n.ss .ss-grip {min-height:26px; width:15px; padding:0; border:0; color:var(--ss-muted); cursor:grab; margin-inline-end:-4px}\n.ss .ss-grip svg {stroke-width:3}\n.ss :is(.ss-folderRow,.ss-filter)[data-drop=true] {background:var(--ss-active); box-shadow:inset 0 0 0 1px var(--ss-ok); color:var(--ss-ink)}\n.ss .ss-folder,.ss .ss-entry {display:flex; align-items:center; flex:1; justify-content:flex-start; text-align:start; gap:7px; padding:0 2px; border:0; min-height:30px; border-radius:5px}\n.ss .ss-folder {font-weight:570; gap:6px}\n.ss .ss-folder>svg:first-child,.ss .ss-folder>small {color:var(--ss-muted)}\n.ss .ss-folder>svg:nth-child(2) {color:color-mix(in srgb,var(--ss-ok) 76%,var(--ss-text)); fill:var(--ss-active)}\n.ss .ss-folder small {margin-inline-start:1px}\n.ss .ss-entry {min-height:32px; flex-wrap:wrap; gap:0 9px; padding-block:4px}\n.ss .ss-entry:hover:not(:disabled),.ss .ss-folder:hover:not(:disabled) {background:transparent}\n.ss .ss-alias {max-width:100%; text-align:start; gap:7px}\n.ss .ss-alias strong {font-size:13px; font-weight:600; line-height:18px}\n.ss .ss-hostIcon {position:relative; flex:none; color:var(--ss-muted)}\n.ss .ss-entry:hover .ss-hostIcon {color:var(--ss-ink)}\n.ss .ss-hostIcon .ss-dot {position:absolute; right:-2px; bottom:-1px; box-shadow:0 0 0 1.5px var(--ss-bg)}\n.ss .ss-address {flex:0 1 auto; min-width:0; color:var(--ss-muted); font:12px/17px var(--ss-mono); text-align:left; user-select:text}\n.ss .ss-itemEnd {flex:none; margin-inline-start:auto; gap:4px; color:var(--ss-muted); white-space:nowrap}\n.ss .ss-profile:hover .ss-itemEnd {color:var(--ss-ink)}\n.ss .ss-profileMeta {flex:none; font-size:12px; color:var(--ss-muted); gap:10px; margin-inline-end:7px}\n.ss .ss-auth {width:68px; font-size:12px; gap:5px; white-space:nowrap; overflow:hidden}\n.ss .ss-auth.ss-unsaved {width:auto}\n.ss .ss-path {max-width:95px}\n.ss .ss-itemTools,.ss .ss-folderTools {gap:1px; flex:none}\n.ss .ss-itemTools .ss-icon,.ss .ss-folderTools .ss-icon {width:26px; min-height:26px; height:26px}\n.ss .ss-folderTools .ss-icon {color:var(--ss-muted)}\n.ss .ss-emptyFolder {padding-inline-start:calc(24px + var(--ss-depth) * var(--ss-indent)); padding-bottom:3px}\n.ss .ss-connect {font-size:12px; font-weight:550; min-height:26px; padding:0 8px; margin-inline-start:5px; color:var(--ss-ink); background:transparent}\n.ss .ss-connect:hover:not(:disabled) {color:var(--ss-bg); background:var(--ss-ink)}\n@media (hover:hover) and (pointer:fine) {\n  .ss .ss-folderTools {opacity:0; transition:opacity .1s}\n  .ss .ss-folderRow:is(:hover,:focus-within) .ss-folderTools {opacity:1}\n  .ss .ss-profile:not(:hover,:focus-within) :is(.ss-grip,.ss-itemTools .ss-icon) {opacity:.64}\n}\n/* Dialogs and compact composer selector */\n.ss-trigger {flex:none; height:28px; min-height:28px; padding:0 5px; gap:4px; color:var(--ss-muted); font-size:12px; font-weight:550; border-color:transparent}\n.ss-trigger[aria-expanded=true],.ss-showBoard {background:transparent; color:var(--ss-ink)}\n.ss-current {max-width:96px}\n.ss-dot {display:inline-block; flex:none; width:7px; height:7px; border-radius:50%; background:var(--dsw-alias-state-success-primary)}\n.ss-dot.ss-busy {background:var(--dsw-alias-state-warn-primary)}\n.ss.ss-dialog {position:fixed; inset:0; margin:auto; max-width:none; max-height:calc(100dvh - 56px); width:min(455px,calc(100vw - 24px)); border:1px solid var(--ss-edge); border-radius:14px; background:var(--ss-paper); padding:16px 18px; overflow:auto; scrollbar-width:thin; overscroll-behavior:contain; box-shadow:0 16px 64px color-mix(in srgb,var(--ss-ink) 12%,transparent),0 4px 18px color-mix(in srgb,var(--ss-text) 8%,transparent)}\n.ss-dialog[open] {display:flex; flex-direction:column; gap:12px}\n.ss-dialog[open]>* {flex-shrink:0}\n.ss.ss-dialog:has(>.ss-profileEditor) {width:min(500px,calc(100vw - 24px)); scroll-padding-block:12px 64px}\n.ss .ss-profileEditor .ss-submitTools {position:sticky; bottom:-1px; z-index:1; padding:10px 0 1px; background:var(--ss-paper)}\n.ss .ss-profileEditor fieldset {min-inline-size:0}\n.ss-dialog[open]>.ss-row:first-child svg:not(button svg) {color:var(--ss-ink)}\n/* A live terminal behind the dialog should not force a full-window blur\n   for every input, caret blink or line of output. Keep the same theme veil. */\n.ss-dialog::backdrop {background:color-mix(in srgb,var(--ss-bg) 36%,transparent); backdrop-filter:none}\n.ss.ss-dialog.ss-popover {inset:auto; margin:0; width:min(380px,calc(100vw - 20px)); max-height:min(490px,calc(100dvh - 45px)); padding:11px 13px; gap:8px; border-radius:12px}\n.ss-popover h2 {font-size:14px}\n.ss-popover::backdrop {background:transparent; backdrop-filter:none}\n.ss-popover .ss-quickList {min-height:32px; max-height:290px; overflow:auto; overflow-x:hidden; flex-shrink:1; overscroll-behavior:contain; scrollbar-width:thin}\n.ss-popover .ss-library {--ss-indent:11px}\n.ss-popover .ss-folderRow {margin:0; min-height:28px}\n.ss-popover .ss-folder {min-height:28px; font-size:12px}\n.ss-popover .ss-emptyFolder {padding:0}\n.ss-popover .ss-filter {padding:0 7px; min-height:26px}\n.ss-popover .ss-connections {max-height:64px}\n.ss-popover .ss-entry {column-gap:8px}\n/* In narrow pickers, let the name wrap above the key and tag columns. */\n.ss-popover .ss-profile {container-type:inline-size}\n@container (max-width:265px) {\n  .ss-popover .ss-profile .ss-entry>.ss-alias {grid-column:1 / -1}\n}\n.ss-popover .ss-address {font-size:11px}\n.ss-popover .ss-quickList+.ss-quickFoot {border-top:1px solid var(--ss-edge); padding-top:8px}\n.ss-popover .ss-quickFoot .ss-ghost {color:var(--ss-muted); padding-inline:4px}\n.ss-popover .ss-quickFoot {flex-wrap:wrap}\n/* Names use their intrinsic width; addresses follow them even on a wide page. */\n@container (max-width:820px) {\n  .ss .ss-profileMeta {display:none}\n  .ss .ss-library {--ss-indent:15px}\n  .ss .ss-toolbar .ss-tools {flex:1; min-width:184px}\n}\n@container (max-width:660px) {\n  .ss .ss-entry {column-gap:7px}\n  .ss .ss-address {font-size:11px}\n  .ss .ss-pageHead {margin-bottom:10px; gap:4px}\n  .ss .ss-pageHead h2 {font-size:17px}\n  .ss .ss-toolbar {gap:6px; padding-bottom:7px}\n  .ss .ss-filter {padding:0 6px}\n}\n@container (max-width:510px) {\n  .ss .ss-tools {flex-wrap:wrap}\n  .ss .ss-pageHead>.ss-tools {width:100%; justify-content:flex-end}\n  .ss .ss-pageHead>.ss-hgroup:only-child {flex:1}\n  .ss .ss-pageHead .ss-plain {margin-inline-start:auto}\n  .ss .ss-pageHead .ss-divider,.ss .ss-itemTools .ss-icon:nth-child(2),.ss .ss-connect svg {display:none}\n  .ss .ss-library {--ss-indent:10px}\n  .ss .ss-connect {margin:0; padding:0 4px}\n  .ss .ss-folderTools {gap:0}\n  .ss .ss-filter {padding-inline:5px}\n}\n@container (max-width:390px) {\n  .ss .ss-profile {gap:3px}\n  .ss .ss-grip {display:none}\n  .ss .ss-profile .ss-entry {column-gap:5px}\n  .ss .ss-library {--ss-indent:7px}\n  .ss .ss-folderTools .ss-icon {width:23px}\n}\n@media (max-width:570px) {\n  .ss-current {display:none}\n  .ss-trigger {padding:0 3px}\n  .ss .ss-grid2 {gap:7px}\n  .ss.ss-dialog {padding:13px}\n}\n@media (max-width:380px) {\n  .ss .ss-grid2 {grid-template-columns:1fr}\n}\n@media (prefers-reduced-motion:reduce) {\n  .ss *,.ss-trigger {transition:none!important}\n}\n\n.ss .ss-choice>label {font-size:12px; font-weight:520; overflow-wrap:anywhere}\n.ss .ss-choiceBox {position:relative}\n.ss .ss-choice .ss-control,.ss .ss-choiceList {background:var(--ss-bg); color:var(--ss-text); animation:none; transition:none}\n.ss .ss-choiceButton {justify-content:space-between; text-align:start; user-select:none}\n.ss .ss-choiceButton>span {white-space:nowrap; overflow:hidden; text-overflow:ellipsis}\n.ss .ss-choiceBox .ss-control {padding-inline-end:32px}\n.ss .ss-choiceBox button {position:absolute; inset-block:1px; inset-inline-end:1px; width:30px; min-height:0; padding:0; border:0; background:var(--ss-bg); transition:none}\n.ss .ss-choice button>svg {color:var(--ss-ink)}\n.ss .ss-choice button:hover:not(:disabled) {color:var(--ss-text); background:var(--ss-bg)}\n.ss .ss-choiceBox button:hover:not(:disabled) {background:var(--ss-tint)}\n.ss .ss-choiceBox button:focus-visible,.ss .ss-choiceList:focus-visible {outline:2px solid var(--ss-focus); outline-offset:-2px}\n.ss .ss-choice input:disabled {cursor:not-allowed; opacity:.45}\n.ss .ss-choiceList {position:relative; inset:auto; margin:0; width:100%; max-height:248px; padding:4px; border:1px solid color-mix(in srgb,var(--ss-focus) 28%,var(--ss-edge2)); border-radius:9px; box-shadow:0 5px 18px color-mix(in srgb,var(--ss-ink) 12%,transparent); font:inherit; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; pointer-events:auto; user-select:none}\n.ss .ss-choiceList:popover-open {position:fixed; height:auto}\n.ss .ss-choiceList[hidden] {display:none}\n.ss .ss-choiceList::backdrop {background:transparent; pointer-events:none}\n.ss .ss-choiceOption {display:flex; align-items:center; gap:8px; min-height:30px; padding:5px 8px; border-radius:5px; cursor:pointer; white-space:pre-wrap; overflow-wrap:anywhere}\n.ss .ss-choiceOption>.ss-choiceCaption {display:block}\n.ss .ss-choiceOption[aria-selected=true] {color:var(--ss-ink); font-weight:560}\n.ss .ss-choiceOption>.ss-choiceTick {margin-inline-start:auto; flex:none; color:var(--ss-ok)}\n.ss .ss-choiceOption:hover {background:var(--ss-tint)}\n.ss .ss-choiceOption.ss-cursor {background:var(--ss-active); outline:1px solid var(--ss-focus); outline-offset:-1px}\n.ss .ss-choice:has(.ss-control:focus-visible) .ss-cursor {outline-width:2px; outline-offset:-2px}\n\n/* Tag hues come from validated profile data. Text and focus use theme tokens. */\n.ss .ss-tagDot {display:inline-block; flex:none; width:9px; height:9px; border-radius:50%; forced-color-adjust:none;\n  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ss-text) 21%,transparent)}\n.ss .ss-tagBadges,.ss .ss-tagBadge,.ss .ss-tagMarks,.ss .ss-choiceCaption {display:inline-flex; align-items:center; gap:5px; min-width:0}\n.ss .ss-tagMarks {flex:none; gap:0; padding-inline-start:1px}\n.ss .ss-tagMarks.ss-tagDot {margin-inline-start:1px; padding:0}\n.ss .ss-tagMarks .ss-tagDot+.ss-tagDot {margin-inline-start:-2px; outline:1px solid var(--ss-bg)}\n.ss .ss-choiceCaption {gap:8px; vertical-align:middle}\n.ss .ss-choiceButton .ss-choiceCaption {display:inline-flex}\n.ss .ss-choiceButton .ss-choiceCaption>span:last-child {text-overflow:ellipsis; overflow:hidden; white-space:nowrap}\n.ss .ss-choiceOption .ss-choiceCaption {font-size:12px}\n.ss .ss-tagChoice .ss-choiceButton {height:28px; color:var(--ss-text); padding-inline:9px; min-width:96px}\n.ss .ss-tagChoice .ss-choiceButton:has(.ss-tagMarks) {background:var(--ss-tint)}\n.ss .ss-tagBadges,.ss .ss-tagBadge {max-width:100%; flex:0 1 auto; overflow:hidden; white-space:nowrap; font-size:11px; line-height:17px}\n.ss .ss-tagBadge,.ss .ss-tagChip {border:1px solid color-mix(in srgb,var(--ss-tag-color) 29%,var(--ss-edge));\n  background:color-mix(in srgb,var(--ss-tag-color) 10%,var(--ss-bg)); color:var(--ss-text); border-radius:6px}\n.ss .ss-tagBadge {padding:0 6px; gap:5px}\n.ss .ss-tagBadge .ss-tagDot {width:7px; height:7px}\n.ss .ss-tagBadge [dir],.ss .ss-tagEditor button>[dir] {min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}\n.ss .ss-tagMore {flex:none; color:var(--ss-muted); font-variant-numeric:tabular-nums}\n.ss .ss-entry .ss-tagBadges[data-compact=true] {max-width:24%; flex-shrink:.35}\n.ss .ss-tagBadges[data-compact=true] .ss-tagBadge {border:none; padding:0; background:transparent}\n\n/* Let the tag control sit next to the endpoint instead of adding a fixed\n   address column. Keep a separate, keyboard-accessible action, not a nested button. */\n.ss-page .ss-profile .ss-entry {flex:0 1 auto; min-width:0; max-width:100%}\n.ss .ss-rowTags {flex:0 1 auto; min-height:25px; max-width:min(26%,203px); min-width:26px; padding:2px 4px; gap:4px;\n  border-color:transparent; color:var(--ss-muted); font-size:11.5px; margin-inline-end:auto}\n.ss .ss-rowTags .ss-tagBadge {max-width:90px}\n.ss .ss-rowTags:hover:not(:disabled) {background:var(--ss-active); color:var(--ss-ink)}\n.ss .ss-rowTags:hover .ss-tagBadge {border-color:color-mix(in srgb,var(--ss-tag-color) 55%,var(--ss-edge))}\n.ss .ss-rowTags>span:not(.ss-tagBadges) {overflow:hidden; text-overflow:ellipsis}\n.ss .ss-rowTags:has(>.ss-tagBadges) {min-width:35px}\n.ss .ss-rowTags:has(>svg) {border-style:dashed; border-color:var(--ss-edge); padding-inline:6px}\n@container (max-width:660px) {\n  .ss .ss-rowTags {max-width:70px; gap:0}\n  .ss .ss-rowTags>span:not(.ss-tagBadges),.ss .ss-rowTags .ss-tagBadge [dir] {display:none}\n  .ss .ss-rowTags .ss-tagBadge {border:none; background:transparent; padding:0}\n  .ss .ss-rowTags:has(>svg) {padding:0; border:none}\n}\n@container (max-width:390px) {\n  .ss .ss-rowTags {max-width:42px; padding-inline:2px}\n  .ss .ss-rowTags .ss-tagMore {display:none}\n}\n\n/* One compact picker for the full profile and the row shortcut. */\n.ss.ss-dialog.ss-tagDialog {width:min(398px,calc(100vw - 24px)); padding:14px; gap:10px; max-height:min(530px,calc(100dvh - 24px))}\n.ss .ss-tagEditor,.ss .ss-tagPicker {display:flex; flex-direction:column; gap:7px; container:ss-tags / inline-size}\n.ss .ss-tagPicker[popover] {inset:auto; margin:0; height:auto; padding:10px; border:1px solid var(--ss-edge2); border-radius:11px;\n  background:var(--ss-paper); color:var(--ss-text); pointer-events:auto; overflow:auto; overscroll-behavior:contain;\n  scrollbar-width:thin; box-shadow:0 6px 24px color-mix(in srgb,var(--ss-text) 14%,transparent)}\n.ss .ss-tagPicker:popover-open {position:fixed}\n.ss .ss-tagPicker::backdrop {background:transparent; pointer-events:none}\n.ss .ss-tagPicker>:not(.ss-tagOptions) {flex-shrink:0}\n.ss .ss-tagPicker .ss-tagOptions {min-height:28px}\n.ss .ss-tagAdd {gap:4px; color:var(--ss-ink); border-style:dashed}\n.ss .ss-tagAdd:is(:hover,[aria-expanded=true]):not(:disabled) {border-color:var(--ss-focus); background:var(--ss-tint)}\n.ss .ss-tagHead,.ss .ss-tagLine,.ss .ss-tagChips,.ss .ss-tagOptions,.ss .ss-tagChip,.ss .ss-tagPalette,.ss .ss-tagCustom {display:flex; align-items:center; gap:6px}\n.ss .ss-tagHead {justify-content:space-between; font-weight:520; font-size:12px; line-height:18px}\n.ss .ss-tagHead small {font-size:11px; font-weight:400; font-variant-numeric:tabular-nums}\n.ss .ss-tagChips,.ss .ss-tagOptions {flex-wrap:wrap; align-content:flex-start; gap:5px; max-height:121px; overflow:auto; padding:1px; scrollbar-width:thin; overscroll-behavior:contain}\n.ss .ss-tagOptions[data-expanded=true] {max-height:min(208px,30dvh)}\n.ss .ss-tagDialog .ss-tagHead {font-weight:450; color:var(--ss-muted)}\n.ss .ss-tagHead>span {overflow:hidden; text-overflow:ellipsis; white-space:nowrap}\n.ss .ss-tagHead>small {flex:none}\n.ss .ss-tagChip {max-width:100%; gap:0; overflow:hidden; border-radius:7px}\n.ss .ss-tagChip[data-editing=true] {border-color:var(--ss-focus); background:var(--ss-active)}\n.ss .ss-tagChip button {min-height:24px; height:24px; background:transparent; border:none; border-radius:5px; font-size:12px; padding:0 4px}\n.ss .ss-tagChip .ss-tagName {flex:0 1 auto; padding-inline-start:8px; font-weight:530; gap:6px}\n.ss .ss-tagChip .ss-tagClear {color:var(--ss-muted); width:22px}\n.ss .ss-tagChip button:hover:not(:disabled) {background:color-mix(in srgb,var(--ss-tag-color) 12%,transparent); color:var(--ss-text)}\n.ss .ss-tagChip .ss-tagClear:hover:not(:disabled) {color:var(--ss-bad)}\n.ss .ss-tagChip[data-editing=true] button {opacity:1}\n.ss .ss-tagText {position:relative; display:flex; align-items:center; flex:1; color:var(--ss-muted)}\n.ss .ss-tagText>svg,.ss .ss-tagText>.ss-tagDot {position:absolute; inset-inline-start:9px; pointer-events:none}\n.ss .ss-tagText>.ss-tagDot {inset-inline-start:11px; width:10px; height:10px}\n.ss .ss-tagText>.ss-control {min-height:31px; padding:4px 30px 4px 30px; font-size:12.5px}\n.ss .ss-tagText>.ss-icon {position:absolute; inset-inline-end:4px; min-height:23px; height:23px; width:23px}\n.ss .ss-tagLine .ss-tagNew {height:31px; color:var(--ss-ink); border-color:var(--ss-edge2); padding:0 9px; gap:4px}\n.ss .ss-tagLine .ss-tagNew:hover:not(:disabled) {border-color:var(--ss-focus)}\n.ss .ss-tagLine .ss-tagAccept {background:var(--ss-active); color:var(--ss-ink)}\n.ss .ss-tagLine .ss-tagAccept:hover:not(:disabled) {background:var(--ss-ink); color:var(--ss-bg)}\n.ss .ss-tagOption,.ss .ss-tagCreate {max-width:100%; min-height:26px; padding:0 7px; font-size:12px; line-height:1.35; border-radius:7px; gap:6px}\n.ss .ss-tagOption {border-color:var(--ss-edge); color:var(--ss-text)}\n.ss .ss-tagOption svg {color:var(--ss-muted)}\n.ss .ss-tagOption:is(:hover,:focus-visible,[data-cursor=true]):not(:disabled) {background:color-mix(in srgb,var(--ss-tag-color) 10%,var(--ss-bg)); border-color:color-mix(in srgb,var(--ss-tag-color) 35%,var(--ss-edge)); color:var(--ss-text)}\n.ss .ss-tagOption[data-cursor=true] {outline:2px solid var(--ss-focus); outline-offset:-2px}\n.ss .ss-tagExpand {align-self:flex-start; color:var(--ss-ink); padding-inline:1px}\n.ss .ss-tagCreate {justify-content:flex-start; color:var(--ss-ink); border:none; background:var(--ss-tint); min-height:30px}\n.ss .ss-tagCreate kbd {margin-inline-start:auto; color:var(--ss-muted); font:inherit}\n.ss .ss-tagEdit {display:grid; gap:7px}\n.ss .ss-tagError {color:var(--ss-bad)}\n.ss .ss-tagPalette {flex-wrap:wrap; gap:5px 9px}\n.ss .ss-tagPresets {display:grid; grid-template-columns:repeat(10,1fr); flex:1 1 236px}\n.ss .ss-tagPresets label {position:relative; display:grid; place-items:center; height:29px; border-radius:6px; cursor:pointer}\n.ss .ss-tagPresets input {position:absolute; inset:0; margin:0; width:100%; height:100%; cursor:pointer; opacity:0}\n.ss .ss-tagPresets .ss-tagDot {width:16px; height:16px; pointer-events:none}\n.ss .ss-tagPresets input:checked+.ss-tagDot {outline:2px solid var(--ss-focus); outline-offset:2px}\n.ss .ss-tagPresets label:hover,.ss .ss-tagCustom:hover {background:var(--ss-tint)}\n.ss .ss-tagCustom {height:28px; padding-inline:7px; border-radius:6px; font-size:12px; white-space:nowrap; cursor:pointer; border:1px solid var(--ss-edge2)}\n.ss .ss-tagCustom input {appearance:none; width:16px; height:16px; margin:0; padding:0; border:none; background:transparent; cursor:pointer}\n.ss .ss-tagCustom input::-webkit-color-swatch-wrapper {padding:0}\n.ss .ss-tagCustom input::-webkit-color-swatch {border:1px solid var(--ss-edge); border-radius:4px}\n.ss .ss-tagCustom input:focus {outline:none; box-shadow:none}\n.ss .ss-tagCustom:is(:focus-within,[data-selected=true]) {border-color:var(--ss-focus); box-shadow:var(--ss-focus-ring)}\n.ss .ss-tagPresets label:has(input:focus-visible) {outline:2px solid var(--ss-focus); outline-offset:-1px}\n@container ss-tags (max-width:255px) {\n  .ss .ss-tagPresets {grid-template-columns:repeat(5,1fr)}\n}\n@media (forced-colors:active) {\n  .ss .ss-tagCustom:focus-within,.ss .ss-tagOption[data-cursor=true],.ss .ss-tagPresets label:has(input:focus-visible) {outline:2px solid Highlight}\n}\n\n/* Group the key library with the page title so it stays visible even before\n   creating the first profile, and keep its label on narrow layouts. */\n.ss .ss-pageHead>.ss-hgroup {flex:1 0 auto; max-width:100%; flex-wrap:wrap}\n.ss .ss-pageHead>.ss-tools {flex-wrap:wrap; margin-inline-start:auto}\n.ss .ss-keyLaunch {margin-inline-start:6px; color:var(--ss-ink); font-weight:540; border-color:var(--ss-edge2)}\n.ss .ss-keyLaunch:hover:not(:disabled) {border-color:var(--ss-focus)}\n@container (max-width:660px) {\n  .ss .ss-keyLaunch {margin-inline-start:auto; padding-inline:8px; font-size:12px}\n  .ss .ss-pageHead>.ss-tools {justify-content:flex-end}\n}\n\n.ss.ss-dialog:has(>.ss-keyManager) {width:min(506px,calc(100vw - 24px))}\n.ss .ss-keyManager {container:ss-keys / inline-size}\n.ss .ss-keyManager .ss-search {flex:auto}\n.ss .ss-keyManager .ss-noMatch {color:var(--ss-muted)}\n.ss .ss-keyList,.ss .ss-keyLinks {overflow:auto; scrollbar-width:thin; overscroll-behavior:contain}\n.ss .ss-keyList {max-height:min(47dvh,410px); border-top:1px solid var(--ss-edge)}\n.ss .ss-keyRow {padding:9px 0; border-bottom:1px solid var(--ss-edge)}\n.ss .ss-keyLine,.ss .ss-keyLinks li {display:flex; align-items:center; gap:6px}\n.ss .ss-boundKey {padding:6px 8px; border:1px solid var(--ss-edge2); border-radius:7px; background:var(--ss-bg)}\n.ss .ss-boundKey strong {overflow-wrap:anywhere}\n.ss .ss-profileEditor .ss-field>.ss-row>label,.ss .ss-keyLogin .ss-field>label {font-size:12px; font-weight:520}\n.ss .ss-passwordBox {position:relative; display:flex; align-items:center}\n.ss .ss-passwordBox>.ss-control {padding-inline-end:38px}\n.ss .ss-passwordBox>.ss-control::-ms-reveal {display:none}\n.ss .ss-passwordBox>.ss-control[title]::placeholder {letter-spacing:2px; color:var(--ss-text); opacity:.85}\n.ss textarea.ss-keyText {resize:vertical; min-height:78px; max-height:35dvh; overflow-wrap:anywhere; white-space:pre-wrap}\n.ss .ss-passwordBox>.ss-eye {position:absolute; inset-inline-end:3px; height:26px; min-height:26px; padding:0}\n.ss .ss-eye[aria-pressed=true] {color:var(--ss-ink); background:var(--ss-active)}\n.ss .ss-eye[aria-busy=true] {cursor:progress}\n.ss .ss-keyLine>svg {color:var(--ss-ink); margin-inline:3px}\n.ss .ss-keyMeta {display:flex; flex-direction:column; flex:1; gap:1px}\n.ss .ss-keyMeta strong {overflow-wrap:anywhere}\n.ss .ss-keyType {display:inline-flex; align-items:center; flex:none; background:var(--ss-active); color:var(--ss-ink); padding:1px 6px; border-radius:5px; font:550 11px/16px var(--ss-mono); white-space:nowrap}\n.ss .ss-publicKey {display:grid; gap:3px; min-width:0}\n.ss .ss-keyRow>.ss-publicKey {margin:3px 0 0 28px}\n.ss .ss-publicBar {display:flex; flex-wrap:wrap; gap:3px 7px; align-items:center; line-height:1.35}\n.ss .ss-publicBar>code {font-size:11px; color:var(--ss-muted); overflow-wrap:anywhere; white-space:normal}\n.ss .ss-publicBar>.ss-text {margin-inline-start:auto}\n.ss .ss-publicKey .ss-publicFull {display:block; max-height:125px; overflow:auto; overflow-wrap:anywhere; white-space:pre-wrap; user-select:all; border:1px solid var(--ss-edge2); border-radius:7px; padding:7px 9px; background:var(--ss-bg); scrollbar-width:thin}\n.ss .ss-publicFull:focus-visible {outline:2px solid var(--ss-focus); outline-offset:-2px}\n.ss .ss-publicKey .ss-row>.ss-control {flex:1 1 180px; font-size:12px}\n.ss .ss-publicKey .ss-row>.ss-btn {margin-inline-start:auto}\n.ss .ss-entry>.ss-keyType {display:none}\n.ss .ss-auth.ss-authKey {width:auto; min-width:68px}\n.ss .ss-entry>.ss-keyType[data-compact=true] {display:inline-flex; padding-inline:4px; font-size:10px}\n.ss .ss-entry:has(>.ss-keyType) .ss-alias {flex-shrink:1}\n.ss .ss-entry:has(>.ss-keyType[data-compact=true]) {display:grid; grid-template-columns:minmax(0,1fr) auto auto auto; grid-template-rows:auto auto; gap:0 5px; height:auto; padding-block:4px}\n.ss .ss-entry:has(>.ss-keyType[data-compact=true]) .ss-alias {max-width:none}\n.ss .ss-entry:has(>.ss-keyType[data-compact=true]) .ss-address {grid-area:2/1/3/-1; padding-inline-start:22px; font-size:11px}\n.ss .ss-entry:has(>.ss-keyType[data-compact=true]) .ss-tagBadges {max-width:45px}\n.ss .ss-profile:has(.ss-keyType[data-compact=true]) {height:auto}\n@container (max-width:820px) {\n  .ss-page .ss-entry>.ss-keyType {display:inline-flex; padding-inline:4px; font-size:10px}\n}\n.ss .ss-keyCount {font-variant-numeric:tabular-nums; margin-inline-end:3px}\n.ss .ss-keyLine>span:last-child {display:flex}\n.ss .ss-keyLine>span:last-child .ss-icon:hover:not(:disabled) {color:var(--ss-bad)}\n.ss .ss-keyLinks {max-height:min(24dvh,165px); border-inline-start:2px solid var(--ss-edge2); padding-inline-start:9px}\n.ss .ss-keyLinks li {gap:4px 7px; padding-block:3px; flex-wrap:wrap; color:var(--ss-muted); font-size:12px}\n.ss .ss-keyLinks li span {color:var(--ss-text); flex:1 1 110px}\n.ss .ss-keyLinks code {font-size:11.5px; overflow-wrap:anywhere}\n.ss .ss-keyRow .ss-keyLinks,.ss .ss-keyRow .ss-hint {margin:6px 4px 0 28px}\n.ss .ss-keyManager .ss-check,.ss .ss-keyLogin .ss-check {display:grid; grid-template-columns:14px 1fr; align-items:start}\n.ss .ss-keyManager .ss-check input,.ss .ss-keyLogin .ss-check input {margin-top:2px}\n.ss .ss-keyLogin .ss-check+.ss-check {margin-top:-3px}\n@container ss-keys (max-width:335px) {\n  .ss .ss-keyLine {display:grid; grid-template-columns:1fr auto auto; gap:3px}\n  .ss .ss-keyLine>svg {display:none}\n  .ss .ss-keyCount {grid-area:2 / 1 / 3 / -1; justify-self:start; padding:0}\n  .ss .ss-keyRow .ss-keyLinks,.ss .ss-keyRow .ss-hint,.ss .ss-keyRow>.ss-publicKey {margin-inline:0}\n  .ss .ss-keyManager>.ss-row {gap:6px; align-items:stretch}\n}\n\n.ss.ss-dialog:has(>.ss-import) {width:min(620px,calc(100vw - 24px))}\n.ss .ss-import {container:ss-import / inline-size}\n.ss .ss-import fieldset {min-inline-size:0}\n.ss .ss-importText {resize:vertical; min-height:96px; max-height:35dvh}\n.ss .ss-importRows {overflow:auto; max-height:min(44dvh,420px); scrollbar-width:thin; overscroll-behavior:contain; border-block:1px solid var(--ss-edge)}\n.ss .ss-importRow {padding:10px 3px; display:grid; grid-template-columns:1fr; gap:8px}\n.ss .ss-importRow+.ss-importRow {border-top:1px solid var(--ss-edge)}\n.ss .ss-importRow[data-selected=true] {grid-template-columns:minmax(0,1fr) minmax(190px,43%)}\n.ss .ss-importSource>.ss-check {align-items:start; flex-wrap:nowrap; gap:9px; align-self:start}\n.ss .ss-importSource>.ss-check input {flex:none; margin-top:3px}\n.ss .ss-importSource>.ss-publicKey {margin:5px 0 0 23px}\n.ss .ss-importDetail {display:grid; gap:1px; overflow-wrap:anywhere}\n.ss .ss-importLogin {gap:6px}\n.ss .ss-importLogin .ss-row {flex-wrap:wrap}\n.ss .ss-importLogin .ss-choiceButton {font-size:12px}\n.ss .ss-importLogin .ss-choiceButton>span {overflow:hidden; text-overflow:ellipsis}\n@container ss-import (max-width:465px) {\n  .ss .ss-importRow[data-selected=true] {grid-template-columns:1fr}\n  .ss .ss-importLogin {margin-inline-start:22px}\n}\n\n/* DSH owns the pane, title, fullscreen and floating chrome. */\n.ss.ss-workbench {display:flex; flex-direction:column; height:100%; width:100%; flex:1; min-height:0; overflow:hidden; background:var(--ss-bg); color:var(--ss-text); container:ss-workbench / inline-size; padding:0 7px 5px; user-select:none}\n.ss-workbench :is(.ss-consoleBar,.ss-paneHead,.ss-modeBar,.ss-tabs,.ss-target,.ss-command,.ss-statusLine,.ss-blankBar) {display:flex; align-items:center; gap:5px; flex:none}\n.ss-workbench .ss-consoleBar {min-height:35px; border-block-end:1px solid var(--ss-edge); padding-inline:2px}\n.ss-workbench .ss-tabs {flex:1; overflow-x:auto; gap:2px; scrollbar-width:thin; overscroll-behavior-x:contain}\n.ss-workbench .ss-tabsLabel {color:var(--ss-muted); font-size:12px; font-weight:550; padding:0 7px}\n.ss-workbench .ss-tab {font-size:12px; border-radius:5px 5px 0 0; border:0; border-bottom:2px solid transparent; line-height:1.3; padding-inline:8px; max-width:162px; min-height:30px; color:var(--ss-muted)}\n.ss-workbench .ss-tab[aria-pressed=true] {color:var(--ss-ink); font-weight:570; border-bottom-color:var(--ss-ok)}\n.ss-workbench .ss-icon {height:26px; min-height:26px; width:26px; padding:0; border:none; border-radius:5px}\n.ss-workbench .ss-tools {gap:0; flex:none}\n.ss-workbench .ss-tools>.ss-icon:first-child {color:var(--ss-ink)}\n.ss-workbench .ss-panes {display:grid; flex:1; min-height:0; grid-template: minmax(0,1fr) / minmax(0,1fr); overflow:auto; scrollbar-width:thin}\n.ss-workbench .ss-panes.ss-rows {--ss-min-pane:216px;\n  grid-template-rows:clamp(var(--ss-min-pane),calc(var(--ss-ratio) - 3px),calc(100% - var(--ss-min-pane) - 6px)) 6px minmax(var(--ss-min-pane),1fr)}\n.ss-workbench .ss-panes.ss-columns {grid-template-columns:clamp(200px,calc(var(--ss-ratio) - 3px),calc(100% - 206px)) 6px minmax(200px,1fr)}\n.ss-workbench .ss-sash {display:grid; place-items:center; touch-action:none; position:relative; z-index:1}\n.ss-workbench .ss-sash::before {content:''; background:var(--ss-edge2); width:100%; height:1px}\n.ss-workbench .ss-rows>.ss-sash {cursor:row-resize}\n.ss-workbench .ss-columns>.ss-sash {cursor:col-resize}\n.ss-workbench .ss-columns>.ss-sash::before {width:1px; height:100%}\n.ss-workbench .ss-sash:is(:hover,:active,:focus-visible)::before {background:var(--ss-focus); min-height:3px; min-width:3px}\n.ss-workbench .ss-sash:focus-visible {outline:1px solid var(--ss-focus); outline-offset:-2px}\n.ss-workbench .ss-pane {display:flex; flex-direction:column; min-height:0; overflow:auto; scrollbar-width:thin; padding:0 3px; container:ss-pane / inline-size; position:relative}\n.ss-workbench .ss-paneHead {min-height:32px; gap:1px; flex-wrap:wrap; padding-inline:3px 0; border-top:2px solid transparent}\n.ss-workbench .ss-split .ss-currentPane .ss-paneHead {border-top-color:var(--ss-ok)}\n.ss-workbench .ss-target {flex:1; padding:0 3px; gap:6px; overflow:hidden; min-width:70px; font:12px/1.45 var(--ss-mono)}\n.ss-workbench .ss-target>span {overflow:hidden; text-overflow:ellipsis; white-space:nowrap; user-select:text}\n.ss-workbench .ss-target b {color:var(--ss-ink); font-weight:550; flex:none}\n.ss-workbench .ss-tabBody {display:flex; flex-direction:column; height:100%; min-height:175px; gap:3px}\n.ss-workbench .ss-tabBody>.ss-progress,.ss-workbench>.ss-progress {flex:none; min-height:22px}\n.ss-workbench .ss-modeBar {gap:2px; padding-block-end:3px; border-bottom:1px solid var(--ss-edge); flex-wrap:wrap}\n.ss-workbench .ss-modeBar .ss-filter {padding:0 7px; min-height:25px; border-radius:4px}\n.ss-workbench .ss-modeBar .ss-filter[aria-pressed=true] {color:var(--ss-ink)}\n.ss-workbench .ss-modeBar .ss-icon {margin-inline-start:auto}\n.ss-workbench .ss-confirm {display:flex; flex:none; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:5px; padding:6px; border-bottom:1px solid var(--ss-edge)}\n.ss-workbench .ss-confirm>.ss-row {margin-inline-start:auto}\n.ss-workbench :is(.ss-portView,.ss-logbox,.lssh-pty) {position:relative; flex:1; width:100%; min-height:62px; overflow:hidden; background:var(--ss-bg); color:var(--ss-text); user-select:text}\n.ss-workbench .ss-portView {padding:4px 2px 8px; overflow:auto; scrollbar-width:thin; overscroll-behavior:contain}\n.ss-workbench .ss-recovery {padding:5px 4px; gap:5px; max-height:52%; overflow:auto; scrollbar-width:thin}\n.ss-workbench .ss-recovery>* {flex:none}\n.ss-workbench .ss-logArea {display:flex; flex-direction:column; flex:1; min-height:62px}\n.ss-workbench .ss-logArea.ss-withCommand {min-height:calc(62px + 22px + 32px)}\n.ss-workbench .ss-logbox>.ss-icon {position:absolute; right:6px; top:4px; background:var(--ss-bg); z-index:1}\n.ss-workbench .ss-log {height:100%; width:100%; overflow:auto; padding:6px 32px 6px 6px; overscroll-behavior:contain; scrollbar-width:thin; user-select:text; font-size:13px; line-height:1.5}\n.ss-workbench .ss-commandGrip {display:flex; flex:none; height:22px; align-items:center; gap:6px; cursor:ns-resize; touch-action:none; outline:none}\n.ss-workbench .ss-commandGrip::before,.ss-workbench .ss-commandGrip::after {content:''; flex:1; height:1px; background:var(--ss-edge)}\n.ss-workbench .ss-commandGrip>span {display:grid; place-content:center; pointer-events:none; width:44px; height:14px; border-radius:8px; color:var(--ss-ink);\n  background:var(--ss-tint); border:1px solid var(--ss-edge2); transition:background-color .12s,border-color .12s}\n.ss-workbench .ss-commandGrip svg {transform:rotate(90deg); stroke-width:3}\n.ss-workbench .ss-commandGrip:is(:hover,:active,:focus-visible)>span {border-color:var(--ss-focus); background:var(--ss-active)}\n.ss-workbench .ss-commandGrip:focus-visible>span {outline:2px solid var(--ss-focus); outline-offset:1px}\n/* Let flex shrink the row even before ResizeObserver reports a smaller pane. */\n.ss-workbench .ss-command {flex:0 1 auto; min-height:32px; gap:6px; align-items:flex-end}\n.ss-workbench .ss-command textarea {flex:1; height:100%; min-height:32px; resize:none; overflow:auto; scrollbar-width:thin; padding:6px 8px}\n.ss-workbench .ss-command button {font-size:12px; padding-inline:8px; height:32px}\n.ss-workbench .ss-command button:disabled {color:var(--ss-ink); border-color:var(--ss-edge2); background:transparent; opacity:.8}\n.ss-workbench .ss-statusLine {flex-wrap:wrap; justify-content:space-between; border-top:1px solid var(--ss-edge); padding:4px; color:var(--ss-muted); font-size:11px; font-variant-numeric:tabular-nums}\n.ss-workbench .ss-statusLine>span:first-child {font-family:var(--ss-mono); user-select:text}\n.ss-workbench .ss-blankBar {justify-content:flex-end; height:26px}\n.ss .ss-picker {display:flex; flex-direction:column; gap:8px; padding:6px 3px; overflow:auto; scrollbar-width:thin; overscroll-behavior:contain}\n.ss-dialog .ss-picker {max-height:min(65dvh,530px)}\n.ss .ss-picker>* {flex:none}\n.ss .ss-picker .ss-library {--ss-indent:10px}\n.ss .ss-picker .ss-search {flex:none}\n@container ss-workbench (max-width:352px) {\n  .ss-workbench .ss-panes.ss-rows {--ss-min-pane:240px}\n}\n@container ss-pane (max-width:345px) {\n  .ss-workbench .ss-modeBar .ss-filter {padding-inline:5px; font-size:11.5px}\n  .ss-workbench .ss-command button svg,.ss-workbench .ss-filters button svg {display:none}\n  .ss-workbench .ss-statusLine>span:nth-child(2) {display:none}\n  .ss-workbench .ss-target {min-width:100%; min-height:24px}\n  .ss-workbench .ss-paneHead {justify-content:flex-end}\n  .ss-workbench .ss-picker .ss-filter {padding-inline:4px}\n}\n@container ss-pane (max-width:245px) {\n  .ss-workbench .ss-modeBar .ss-filter {padding-inline:3px; font-size:11px}\n  .ss-workbench .ss-statusLine>span:last-child {display:none}\n  .ss-workbench .ss-paneHead {gap:0}\n  .ss-workbench .ss-command button {padding-inline:6px}\n  .ss-workbench .ss-picker .ss-library {--ss-indent:6px}\n  .ss-workbench .ss-picker :is(.ss-entry,.ss-alias) {gap:4px}\n}\n\n/* These are fields in the profile editor, not disclosure buttons. */\n.ss .ss-proxy {container:ss-proxy / inline-size; display:flex; flex-direction:column; gap:8px}\n.ss .ss-proxyHead {display:grid; grid-template-columns:auto minmax(0,1fr); align-items:center; gap:12px}\n.ss .ss-proxyHead h3,.ss .ss-portHead h3 {display:flex; align-items:center; gap:7px; font-size:13px; font-weight:560}\n.ss .ss-proxyHead h3 svg,.ss .ss-portHead h3 svg {color:var(--ss-ink)}\n.ss .ss-proxyModes {display:grid; grid-template-columns:repeat(3,1fr); gap:2px; padding:2px; border:1px solid var(--ss-edge2); border-radius:8px}\n.ss .ss-proxyUrl {font:12.5px/1.5 var(--ss-mono)}\n.ss .ss-proxyModes label {position:relative; display:grid; font-size:12px; text-align:center; overflow-wrap:anywhere}\n.ss .ss-proxyModes input {position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer}\n.ss .ss-proxyModes span {display:grid; place-items:center; min-height:27px; border:1px solid transparent; border-radius:5px; color:var(--ss-muted)}\n.ss .ss-proxyModes input:enabled:not(:checked):hover+span {background:var(--ss-tint); color:var(--ss-text)}\n.ss .ss-proxyModes input:checked+span {background:var(--ss-active); color:var(--ss-ink); font-weight:600; border-color:var(--ss-focus)}\n.ss .ss-proxyModes input:focus-visible+span {outline:2px solid var(--ss-focus); outline-offset:1px}\n.ss .ss-proxyModes input:disabled {cursor:not-allowed}\n.ss .ss-proxyModes input:disabled+span {opacity:.6}\n.ss .ss-proxyOptions,.ss .ss-proxyLogin {display:flex; align-items:center; flex-wrap:wrap; gap:3px 14px; font-size:12px}\n.ss .ss-proxyOptions:empty {display:none}\n.ss .ss-proxyLogin>span {font-weight:520}\n.ss .ss-proxy .ss-check {min-height:24px}\n.ss .ss-proxy .ss-check input {cursor:inherit}\n@media (forced-colors:active) { .ss .ss-proxyModes input:checked+span {text-decoration:underline} }\n@media (pointer:coarse) { .ss .ss-proxyModes span {min-height:36px} }\n@container ss-proxy (max-width:360px) {\n  .ss .ss-proxyHead {grid-template-columns:1fr; gap:6px}\n}\n@container ss-proxy (max-width:330px) {\n  .ss .ss-proxyLogin>span {flex-basis:100%}\n  .ss .ss-proxy .ss-grid2 {grid-template-columns:1fr}\n}\n\n/* One surface for the port list and editor. The containing sidebar owns scrolling. */\n.ss .ss-ports {container:ss-ports / inline-size; width:100%; font-size:12px; overflow-wrap:anywhere}\n.ss .ss-portHead button {margin-inline-start:auto; max-width:100%; white-space:normal}\n.ss .ss-portPanel {background:var(--ss-bg)}\n.ss .ss-ports .ss-hint {padding-block-start:4px}\n.ss .ss-ports :is(button,input) {transition:none}\n.ss .ss-ports .ss-icon {width:24px; height:24px; min-height:24px; border-radius:4px}\n.ss .ss-ports .ss-portAdd {display:flex; justify-content:flex-start; width:100%; min-height:30px; padding:3px;\n  border-color:transparent; border-radius:0; color:var(--ss-ink); white-space:normal; text-align:start}\n.ss .ss-portTable,.ss .ss-portTable :is(thead,tbody) {display:block; margin:0; width:100%; border:none; font:inherit; color:inherit}\n.ss .ss-portLine {display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(145px,1.15fr) 50px;\n  gap:7px; align-items:center; min-height:31px; padding:2px 3px; border-bottom:1px solid var(--ss-edge)}\n.ss .ss-portLine :is(th,td),.ss .ss-portError td {padding:0; border:0; text-align:start; font-weight:400; background:transparent}\n.ss .ss-portTable thead .ss-portLine {min-height:26px; color:var(--ss-muted)}\n.ss .ss-portLine th {font-weight:520}\n.ss .ss-portTable tbody .ss-portLine:is(:hover,:focus-within) {background:var(--ss-tint)}\n.ss .ss-portLine:has(+.ss-portError) {border-bottom-color:transparent}\n.ss .ss-portError:not(:has(+.ss-portError)) {border-bottom:1px solid var(--ss-edge)}\n.ss .ss-portTarget code>span {color:var(--ss-muted)}\n.ss .ss-portTarget b {font-weight:600}\n.ss .ss-portMeta {display:grid; grid-template-columns:1.15fr 1fr; align-items:center; gap:5px; color:var(--ss-muted)}\n.ss .ss-portPhase,.ss .ss-portTools,.ss .ss-portError div {display:flex; align-items:center; gap:5px}\n.ss .ss-portPhase i {flex:none; width:7px; height:7px; border:1px solid currentColor; border-radius:50%}\n.ss .ss-portPhase[data-phase=listening] i {background:var(--ss-ok); border-color:var(--ss-ok)}\n.ss .ss-portPhase:is([data-phase=starting],[data-phase=stopping],[data-phase=pending]) i {background:var(--ss-warn); border-color:var(--ss-warn)}\n.ss .ss-portTools {justify-content:flex-end; gap:1px}\n.ss .ss-portError,.ss .ss-portError td {display:block}\n.ss .ss-portError div {color:var(--ss-warn); padding:3px; align-items:baseline}\n.ss .ss-portError svg {align-self:flex-start; margin-top:2px}\n\n/* Remote port first: entering just that number uses IPv4 loopback and an assigned port. */\n.ss .ss-portEdit {padding-block:6px; border-bottom:1px solid var(--ss-edge)}\n.ss .ss-portBtns {display:flex; align-items:center; flex-wrap:wrap; justify-content:flex-end; gap:4px; padding-top:5px}\n.ss .ss-portBtns .ss-btn {min-height:26px; padding-inline:8px; border-radius:5px; white-space:normal; max-width:100%}\n.ss .ss-portFields {display:grid; grid-template-columns:1fr .95fr minmax(108px,1.35fr); align-items:end; gap:6px}\n.ss .ss-ports .ss-field {gap:3px}\n.ss .ss-ports .ss-field>:is(span,label):first-child {font-weight:500; color:var(--ss-muted)}\n.ss .ss-portFields .ss-control {font:12px/1.4 var(--ss-mono); padding:3px 6px; border-radius:5px; min-height:27px; gap:3px}\n.ss .ss-portSaved {display:grid; grid-template-columns:minmax(0,1fr) 28px; align-items:end; gap:6px; padding-block:5px}\n.ss .ss-ports:has(.ss-portOptions small) .ss-portSaved {grid-template-columns:minmax(0,1fr) 78px}\n.ss .ss-portSaved+.ss-portSaved {border-block-start:1px solid var(--ss-edge)}\n.ss .ss-portSaved:last-child {padding-block-end:0}\n.ss .ss-portSaved>small {grid-column:1/-1; color:var(--ss-ink)}\n.ss .ss-portSaved:is(:hover,:focus-within) {background:var(--ss-tint)}\n.ss .ss-portOptions {display:flex; gap:4px; align-items:center; justify-content:flex-end}\n.ss .ss-portOptions .ss-icon {width:28px; height:28px}\n.ss .ss-portOptions .ss-icon:hover:not(:disabled) {color:var(--ss-bad)}\n@container ss-ports (min-width:535px) {\n  .ss .ss-portEdit fieldset {display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:end; column-gap:8px}\n}\n@container ss-ports (max-width:459px) {\n  .ss .ss-portLine {grid-template-columns:1fr 1fr minmax(73px,.6fr) 49px; gap:5px}\n  .ss .ss-portMeta {grid-template-columns:1fr; gap:0}\n  .ss .ss-portTable th.ss-portMeta span+span {display:none}\n}\n@container ss-ports (min-width:390px) {\n  /* Keep the labels available to assistive technology on every editable row. */\n  .ss .ss-portSaved+.ss-portSaved .ss-field>:is(span,label):first-child {\n    position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap}\n}\n@container ss-ports (max-width:355px) {\n  .ss .ss-ports:has(.ss-portOptions small) .ss-portSaved {grid-template-columns:1fr; gap:2px}\n  .ss .ss-portSaved .ss-portFields {grid-template-columns:1fr 1fr}\n  .ss .ss-portSaved .ss-portFields .ss-field:last-child {grid-column:1/-1}\n}\n@container ss-ports (width < 380px) {\n  .ss .ss-portLine {grid-template-columns:1fr 1fr; gap:0 6px; padding-block:4px}\n  .ss .ss-portTable th:is(.ss-portMeta,.ss-portTools) {display:none}\n  .ss .ss-portMeta {display:flex; gap:0 8px; flex-wrap:wrap}\n}\n@container ss-ports (240px <= width < 380px) {\n  .ss .ss-portLine td.ss-portMeta {grid-area:2/1/3/-1; padding-inline-end:54px}\n  .ss .ss-portLine td.ss-portTools {grid-area:2/2; justify-self:end}\n}\n@container ss-ports (max-width:279px) {\n  .ss .ss-portHead {gap:4px}\n  .ss .ss-portHead button {padding-inline:5px}\n  .ss .ss-portFields {grid-template-columns:1fr 1fr}\n  .ss .ss-portFields .ss-field:last-child {grid-column:1/-1}\n}\n@container ss-ports (width < 240px) {\n  .ss .ss-portHead svg {display:none}\n  .ss .ss-portTable thead {display:none}\n  .ss .ss-portLine {grid-template-columns:1fr auto}\n  .ss .ss-portLine td[data-label] {grid-column:1/-1; display:flex; flex-wrap:wrap; gap:0 8px; justify-content:space-between}\n  .ss .ss-portLine td[data-label]::before {content:attr(data-label); color:var(--ss-muted)}\n}\n@container ss-ports (max-width:168px) {\n  .ss .ss-portFields {grid-template-columns:1fr}\n  .ss .ss-portOptions {flex-wrap:wrap}\n}\n@media (pointer:coarse) {\n  .ss .ss-proxy .ss-check,.ss .ss-portHead button,.ss .ss-portFields .ss-control,\n  .ss .ss-portOptions .ss-icon {min-height:36px}\n  .ss .ss-portOptions .ss-icon {width:32px}\n}\n\n/**\n * Copyright (c) 2014 The xterm.js authors. All rights reserved.\n * Copyright (c) 2012-2013, Christopher Jeffrey (MIT License)\n * https://github.com/chjj/term.js\n * @license MIT\n *\n * Permission is hereby granted, free of charge, to any person obtaining a copy\n * of this software and associated documentation files (the \"Software\"), to deal\n * in the Software without restriction, including without limitation the rights\n * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell\n * copies of the Software, and to permit persons to whom the Software is\n * furnished to do so, subject to the following conditions:\n *\n * The above copyright notice and this permission notice shall be included in\n * all copies or substantial portions of the Software.\n *\n * THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\n * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\n * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\n * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\n * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\n * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\n * THE SOFTWARE.\n *\n * Originally forked from (with the author's permission):\n *   Fabrice Bellard's javascript vt100 for jslinux:\n *   http://bellard.org/jslinux/\n *   Copyright (c) 2011 Fabrice Bellard\n *   The original design remains. The terminal itself\n *   has been extended to include xterm CSI codes, among\n *   other features.\n */\n\n/**\n *  Default styles for xterm.js\n */\n\n.lssh-pty .xterm {\n    cursor: text;\n    position: relative;\n    user-select: none;\n    -ms-user-select: none;\n    -webkit-user-select: none;\n}\n\n.lssh-pty .xterm.focus,\n.lssh-pty .xterm:focus {\n    outline: none;\n}\n\n.lssh-pty .xterm .xterm-helpers {\n    position: absolute;\n    top: 0;\n    /**\n     * The z-index of the helpers must be higher than the canvases in order for\n     * IMEs to appear on top.\n     */\n    z-index: 5;\n}\n\n.lssh-pty .xterm .xterm-helper-textarea {\n    padding: 0;\n    border: 0;\n    margin: 0;\n    /* Move textarea out of the screen to the far left, so that the cursor is not visible */\n    position: absolute;\n    opacity: 0;\n    left: -9999em;\n    top: 0;\n    width: 0;\n    height: 0;\n    z-index: -5;\n    /** Prevent wrapping so the IME appears against the textarea at the correct position */\n    white-space: nowrap;\n    overflow: hidden;\n    resize: none;\n}\n\n.lssh-pty .xterm .composition-view {\n    /* TODO: Composition position got messed up somewhere */\n    background: var(--dsw-alias-bg-base);\n    color: var(--dsw-alias-label-primary);\n    display: none;\n    position: absolute;\n    white-space: nowrap;\n    z-index: 1;\n}\n\n.lssh-pty .xterm .composition-view.active {\n    display: block;\n}\n\n.lssh-pty .xterm .xterm-viewport {\n    /* On OS X this is required in order for the scroll bar to appear fully opaque */\n    background-color: var(--dsw-alias-bg-base);\n    overflow-y: scroll;\n    cursor: default;\n    position: absolute;\n    right: 0;\n    left: 0;\n    top: 0;\n    bottom: 0;\n}\n\n.lssh-pty .xterm .xterm-screen {\n    position: relative;\n}\n\n.lssh-pty .xterm .xterm-screen canvas {\n    position: absolute;\n    left: 0;\n    top: 0;\n}\n\n.lssh-pty .xterm-char-measure-element {\n    display: inline-block;\n    visibility: hidden;\n    position: absolute;\n    top: 0;\n    left: -9999em;\n    line-height: normal;\n}\n\n.lssh-pty .xterm.enable-mouse-events {\n    /* When mouse events are enabled (eg. tmux), revert to the standard pointer cursor */\n    cursor: default;\n}\n\n.lssh-pty .xterm.xterm-cursor-pointer,\n.lssh-pty .xterm .xterm-cursor-pointer {\n    cursor: pointer;\n}\n\n.lssh-pty .xterm.column-select.focus {\n    /* Column selection mode */\n    cursor: crosshair;\n}\n\n.lssh-pty .xterm .xterm-accessibility:not(.debug),\n.lssh-pty .xterm .xterm-message {\n    position: absolute;\n    left: 0;\n    top: 0;\n    bottom: 0;\n    right: 0;\n    z-index: 10;\n    color: transparent;\n    pointer-events: none;\n}\n\n.lssh-pty .xterm .xterm-accessibility-tree:not(.debug) *::selection {\n  color: transparent;\n}\n\n.lssh-pty .xterm .xterm-accessibility-tree {\n  font-family: monospace;\n  user-select: text;\n  white-space: pre;\n}\n\n.lssh-pty .xterm .xterm-accessibility-tree > div {\n  transform-origin: left;\n  width: fit-content;\n}\n\n.lssh-pty .xterm .live-region {\n    position: absolute;\n    left: -9999px;\n    width: 1px;\n    height: 1px;\n    overflow: hidden;\n}\n\n.lssh-pty .xterm-dim {\n    /* Dim should not apply to background, so the opacity of the foreground color is applied\n     * explicitly in the generated class and reset to 1 here */\n    opacity: 1 !important;\n}\n\n.lssh-pty .xterm-underline-1 { text-decoration: underline; }\n.lssh-pty .xterm-underline-2 { text-decoration: double underline; }\n.lssh-pty .xterm-underline-3 { text-decoration: wavy underline; }\n.lssh-pty .xterm-underline-4 { text-decoration: dotted underline; }\n.lssh-pty .xterm-underline-5 { text-decoration: dashed underline; }\n\n.lssh-pty .xterm-overline {\n    text-decoration: overline;\n}\n\n.lssh-pty .xterm-overline.xterm-underline-1 { text-decoration: overline underline; }\n.lssh-pty .xterm-overline.xterm-underline-2 { text-decoration: overline double underline; }\n.lssh-pty .xterm-overline.xterm-underline-3 { text-decoration: overline wavy underline; }\n.lssh-pty .xterm-overline.xterm-underline-4 { text-decoration: overline dotted underline; }\n.lssh-pty .xterm-overline.xterm-underline-5 { text-decoration: overline dashed underline; }\n\n.lssh-pty .xterm-strikethrough {\n    text-decoration: line-through;\n}\n\n.lssh-pty .xterm-screen .xterm-decoration-container .xterm-decoration {\n\tz-index: 6;\n\tposition: absolute;\n}\n\n.lssh-pty .xterm-screen .xterm-decoration-container .xterm-decoration.xterm-decoration-top-layer {\n\tz-index: 7;\n}\n\n.lssh-pty .xterm-decoration-overview-ruler {\n    z-index: 8;\n    position: absolute;\n    top: 0;\n    right: 0;\n    pointer-events: none;\n}\n\n.lssh-pty .xterm-decoration-top {\n    z-index: 2;\n    position: relative;\n}\n\n\n\n/* Derived from vs/base/browser/ui/scrollbar/media/scrollbar.css */\n\n/* xterm.js customization: Override xterm's cursor style */\n.lssh-pty .xterm .xterm-scrollable-element > .scrollbar {\n    cursor: default;\n}\n\n/* Arrows */\n.lssh-pty .xterm .xterm-scrollable-element > .scrollbar > .scra {\n\tcursor: pointer;\n\tfont-size: 11px !important;\n}\n\n.lssh-pty .xterm .xterm-scrollable-element > .visible {\n\topacity: 1;\n\n\t/* Background rule added for IE9 - to allow clicks on dom node */\n\tbackground:transparent;\n\n\ttransition: opacity 100ms linear;\n\t/* In front of peek view */\n\tz-index: 11;\n}\n.lssh-pty .xterm .xterm-scrollable-element > .invisible {\n\topacity: 0;\n\tpointer-events: none;\n}\n.lssh-pty .xterm .xterm-scrollable-element > .invisible.fade {\n\ttransition: opacity 800ms linear;\n}\n\n/* Scrollable Content Inset Shadow */\n.lssh-pty .xterm .xterm-scrollable-element > .shadow {\n\tposition: absolute;\n\tdisplay: none;\n}\n.lssh-pty .xterm .xterm-scrollable-element > .shadow.top {\n\tdisplay: block;\n\ttop: 0;\n\tleft: 3px;\n\theight: 3px;\n\twidth: 100%;\n\tbox-shadow: var(--dsw-alias-border-l2) 0 6px 6px -6px inset;\n}\n.lssh-pty .xterm .xterm-scrollable-element > .shadow.left {\n\tdisplay: block;\n\ttop: 3px;\n\tleft: 0;\n\theight: 100%;\n\twidth: 3px;\n\tbox-shadow: var(--dsw-alias-border-l2) 6px 0 6px -6px inset;\n}\n.lssh-pty .xterm .xterm-scrollable-element > .shadow.top-left-corner {\n\tdisplay: block;\n\ttop: 0;\n\tleft: 0;\n\theight: 3px;\n\twidth: 3px;\n}\n.lssh-pty .xterm .xterm-scrollable-element > .shadow.top.left {\n\tbox-shadow: var(--dsw-alias-border-l2) 6px 0 6px -6px inset;\n}\n\n/* Local: contain the viewport and override generic form/editor sizing. */\n.lssh-pty {\n    position: relative;\n    isolation: isolate;\n    min-width: 0;\n    min-height: 0;\n    overflow: hidden;\n    overscroll-behavior: contain;\n    background: var(--dsw-alias-bg-base);\n    color: var(--dsw-alias-label-primary);\n}\n.lssh-pty .xterm { height: 100%; direction: ltr; text-align: left; letter-spacing: normal; }\n.lssh-pty .xterm .xterm-helpers textarea.xterm-helper-textarea {\n    min-width: 0; min-height: 0; max-height: none;\n    padding: 0; margin: 0; border: 0; border-radius: 0;\n    outline: none; resize: none; opacity: 0;\n    background: transparent; color: transparent;\n    white-space: nowrap; overflow: hidden; overflow-wrap: normal;\n}\n.lssh-pty .xterm .xterm-rows { white-space: pre; overflow-wrap: normal; word-break: normal; }\n.lssh-pty .xterm .xterm-char-measure-element { white-space: pre; }\n"
function terminalClass() {
/* @xterm/xterm 6.0.0 (local, scoped ESM adaptation; see audit/XTERM.md)
Copyright (c) 2017-2019, The xterm.js authors (https://github.com/xtermjs/xterm.js)
Copyright (c) 2014-2016, SourceLair Private Company (https://www.sourcelair.com)
Copyright (c) 2012-2013, Christopher Jeffrey (https://github.com/chjj/)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
const Terminal = (() => {
"use strict";
const console = Object.freeze({ log() {}, warn() {}, info() {}, error() {}, debug() {}, trace() {} });
/**
 * Copyright (c) 2014-2024 The xterm.js authors. All rights reserved.
 * @license MIT
 *
 * Copyright (c) 2012-2013, Christopher Jeffrey (MIT License)
 * @license MIT
 *
 * Originally forked from (with the author's permission):
 *   Fabrice Bellard's javascript vt100 for jslinux:
 *   http://bellard.org/jslinux/
 *   Copyright (c) 2011 Fabrice Bellard
 */
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var zs=Object.defineProperty;var Rl=Object.getOwnPropertyDescriptor;var Ll=(s,t)=>{for(var e in t)zs(s,e,{get:t[e],enumerable:!0})};var M=(s,t,e,i)=>{for(var r=i>1?void 0:i?Rl(t,e):t,n=s.length-1,o;n>=0;n--)(o=s[n])&&(r=(i?o(t,e,r):o(r))||r);return i&&r&&zs(t,e,r),r},S=(s,t)=>(e,i)=>t(e,i,s);var Gs="Terminal input",mi={get:()=>Gs,set:s=>Gs=s},$s="Too much output to announce, navigate to rows manually to read",_i={get:()=>$s,set:s=>$s=s};function Al(s){return s.replace(/\r?\n/g,"\r")}function kl(s,t){return t?"\x1B[200~"+s+"\x1B[201~":s}function Vs(s,t){s.clipboardData&&s.clipboardData.setData("text/plain",t.selectionText),s.preventDefault()}function qs(s,t,e,i){if(s.stopPropagation(),s.clipboardData){let r=s.clipboardData.getData("text/plain");Cn(r,t,e,i)}}function Cn(s,t,e,i){s=Al(s),s=kl(s,e.decPrivateModes.bracketedPasteMode&&i.rawOptions.ignoreBracketedPasteMode!==!0),e.triggerDataEvent(s,!0),t.value=""}function Mn(s,t,e){let i=e.getBoundingClientRect(),r=s.clientX-i.left-10,n=s.clientY-i.top-10;t.style.width="20px",t.style.height="20px",t.style.left=`${r}px`,t.style.top=`${n}px`,t.style.zIndex="1000",t.focus()}function Pn(s,t,e,i,r){Mn(s,t,e),r&&i.rightClickSelect(s),t.value=i.selectionText,t.select()}function Ce(s){return s>65535?(s-=65536,String.fromCharCode((s>>10)+55296)+String.fromCharCode(s%1024+56320)):String.fromCharCode(s)}function It(s,t=0,e=s.length){let i="";for(let r=t;r<e;++r){let n=s[r];n>65535?(n-=65536,i+=String.fromCharCode((n>>10)+55296)+String.fromCharCode(n%1024+56320)):i+=String.fromCharCode(n)}return i}var er=class{constructor(){this._interim=0}clear(){this._interim=0}decode(t,e){let i=t.length;if(!i)return 0;let r=0,n=0;if(this._interim){let o=t.charCodeAt(n++);56320<=o&&o<=57343?e[r++]=(this._interim-55296)*1024+o-56320+65536:(e[r++]=this._interim,e[r++]=o),this._interim=0}for(let o=n;o<i;++o){let l=t.charCodeAt(o);if(55296<=l&&l<=56319){if(++o>=i)return this._interim=l,r;let a=t.charCodeAt(o);56320<=a&&a<=57343?e[r++]=(l-55296)*1024+a-56320+65536:(e[r++]=l,e[r++]=a);continue}l!==65279&&(e[r++]=l)}return r}},tr=class{constructor(){this.interim=new Uint8Array(3)}clear(){this.interim.fill(0)}decode(t,e){let i=t.length;if(!i)return 0;let r=0,n,o,l,a,u=0,h=0;if(this.interim[0]){let _=!1,p=this.interim[0];p&=(p&224)===192?31:(p&240)===224?15:7;let m=0,f;for(;(f=this.interim[++m]&63)&&m<4;)p<<=6,p|=f;let A=(this.interim[0]&224)===192?2:(this.interim[0]&240)===224?3:4,R=A-m;for(;h<R;){if(h>=i)return 0;if(f=t[h++],(f&192)!==128){h--,_=!0;break}else this.interim[m++]=f,p<<=6,p|=f&63}_||(A===2?p<128?h--:e[r++]=p:A===3?p<2048||p>=55296&&p<=57343||p===65279||(e[r++]=p):p<65536||p>1114111||(e[r++]=p)),this.interim.fill(0)}let c=i-4,d=h;for(;d<i;){for(;d<c&&!((n=t[d])&128)&&!((o=t[d+1])&128)&&!((l=t[d+2])&128)&&!((a=t[d+3])&128);)e[r++]=n,e[r++]=o,e[r++]=l,e[r++]=a,d+=4;if(n=t[d++],n<128)e[r++]=n;else if((n&224)===192){if(d>=i)return this.interim[0]=n,r;if(o=t[d++],(o&192)!==128){d--;continue}if(u=(n&31)<<6|o&63,u<128){d--;continue}e[r++]=u}else if((n&240)===224){if(d>=i)return this.interim[0]=n,r;if(o=t[d++],(o&192)!==128){d--;continue}if(d>=i)return this.interim[0]=n,this.interim[1]=o,r;if(l=t[d++],(l&192)!==128){d--;continue}if(u=(n&15)<<12|(o&63)<<6|l&63,u<2048||u>=55296&&u<=57343||u===65279)continue;e[r++]=u}else if((n&248)===240){if(d>=i)return this.interim[0]=n,r;if(o=t[d++],(o&192)!==128){d--;continue}if(d>=i)return this.interim[0]=n,this.interim[1]=o,r;if(l=t[d++],(l&192)!==128){d--;continue}if(d>=i)return this.interim[0]=n,this.interim[1]=o,this.interim[2]=l,r;if(a=t[d++],(a&192)!==128){d--;continue}if(u=(n&7)<<18|(o&63)<<12|(l&63)<<6|a&63,u<65536||u>1114111)continue;e[r++]=u}}return r}};var ir="";var we=" ";var De=class s{constructor(){this.fg=0;this.bg=0;this.extended=new rt}static toColorRGB(t){return[t>>>16&255,t>>>8&255,t&255]}static fromColorRGB(t){return(t[0]&255)<<16|(t[1]&255)<<8|t[2]&255}clone(){let t=new s;return t.fg=this.fg,t.bg=this.bg,t.extended=this.extended.clone(),t}isInverse(){return this.fg&67108864}isBold(){return this.fg&134217728}isUnderline(){return this.hasExtendedAttrs()&&this.extended.underlineStyle!==0?1:this.fg&268435456}isBlink(){return this.fg&536870912}isInvisible(){return this.fg&1073741824}isItalic(){return this.bg&67108864}isDim(){return this.bg&134217728}isStrikethrough(){return this.fg&2147483648}isProtected(){return this.bg&536870912}isOverline(){return this.bg&1073741824}getFgColorMode(){return this.fg&50331648}getBgColorMode(){return this.bg&50331648}isFgRGB(){return(this.fg&50331648)===50331648}isBgRGB(){return(this.bg&50331648)===50331648}isFgPalette(){return(this.fg&50331648)===16777216||(this.fg&50331648)===33554432}isBgPalette(){return(this.bg&50331648)===16777216||(this.bg&50331648)===33554432}isFgDefault(){return(this.fg&50331648)===0}isBgDefault(){return(this.bg&50331648)===0}isAttributeDefault(){return this.fg===0&&this.bg===0}getFgColor(){switch(this.fg&50331648){case 16777216:case 33554432:return this.fg&255;case 50331648:return this.fg&16777215;default:return-1}}getBgColor(){switch(this.bg&50331648){case 16777216:case 33554432:return this.bg&255;case 50331648:return this.bg&16777215;default:return-1}}hasExtendedAttrs(){return this.bg&268435456}updateExtended(){this.extended.isEmpty()?this.bg&=-268435457:this.bg|=268435456}getUnderlineColor(){if(this.bg&268435456&&~this.extended.underlineColor)switch(this.extended.underlineColor&50331648){case 16777216:case 33554432:return this.extended.underlineColor&255;case 50331648:return this.extended.underlineColor&16777215;default:return this.getFgColor()}return this.getFgColor()}getUnderlineColorMode(){return this.bg&268435456&&~this.extended.underlineColor?this.extended.underlineColor&50331648:this.getFgColorMode()}isUnderlineColorRGB(){return this.bg&268435456&&~this.extended.underlineColor?(this.extended.underlineColor&50331648)===50331648:this.isFgRGB()}isUnderlineColorPalette(){return this.bg&268435456&&~this.extended.underlineColor?(this.extended.underlineColor&50331648)===16777216||(this.extended.underlineColor&50331648)===33554432:this.isFgPalette()}isUnderlineColorDefault(){return this.bg&268435456&&~this.extended.underlineColor?(this.extended.underlineColor&50331648)===0:this.isFgDefault()}getUnderlineStyle(){return this.fg&268435456?this.bg&268435456?this.extended.underlineStyle:1:0}getUnderlineVariantOffset(){return this.extended.underlineVariantOffset}},rt=class s{constructor(t=0,e=0){this._ext=0;this._urlId=0;this._ext=t,this._urlId=e}get ext(){return this._urlId?this._ext&-469762049|this.underlineStyle<<26:this._ext}set ext(t){this._ext=t}get underlineStyle(){return this._urlId?5:(this._ext&469762048)>>26}set underlineStyle(t){this._ext&=-469762049,this._ext|=t<<26&469762048}get underlineColor(){return this._ext&67108863}set underlineColor(t){this._ext&=-67108864,this._ext|=t&67108863}get urlId(){return this._urlId}set urlId(t){this._urlId=t}get underlineVariantOffset(){let t=(this._ext&3758096384)>>29;return t<0?t^4294967288:t}set underlineVariantOffset(t){this._ext&=536870911,this._ext|=t<<29&3758096384}clone(){return new s(this._ext,this._urlId)}isEmpty(){return this.underlineStyle===0&&this._urlId===0}};var q=class s extends De{constructor(){super(...arguments);this.content=0;this.fg=0;this.bg=0;this.extended=new rt;this.combinedData=""}static fromCharData(e){let i=new s;return i.setFromCharData(e),i}isCombined(){return this.content&2097152}getWidth(){return this.content>>22}getChars(){return this.content&2097152?this.combinedData:this.content&2097151?Ce(this.content&2097151):""}getCode(){return this.isCombined()?this.combinedData.charCodeAt(this.combinedData.length-1):this.content&2097151}setFromCharData(e){this.fg=e[0],this.bg=0;let i=!1;if(e[1].length>2)i=!0;else if(e[1].length===2){let r=e[1].charCodeAt(0);if(55296<=r&&r<=56319){let n=e[1].charCodeAt(1);56320<=n&&n<=57343?this.content=(r-55296)*1024+n-56320+65536|e[2]<<22:i=!0}else i=!0}else this.content=e[1].charCodeAt(0)|e[2]<<22;i&&(this.combinedData=e[1],this.content=2097152|e[2]<<22)}getAsCharData(){return[this.fg,this.getChars(),this.getWidth(),this.getCode()]}};var js="di$target",Hn="di$dependencies",Fn=new Map;function Xs(s){return s[Hn]||[]}function ie(s){if(Fn.has(s))return Fn.get(s);let t=function(e,i,r){if(arguments.length!==3)throw new Error("@IServiceName-decorator can only be used to decorate a parameter");Pl(t,e,r)};return t._id=s,Fn.set(s,t),t}function Pl(s,t,e){t[js]===t?t[Hn].push({id:s,index:e}):(t[Hn]=[{id:s,index:e}],t[js]=t)}var F=ie("BufferService"),rr=ie("CoreMouseService"),ge=ie("CoreService"),Zs=ie("CharsetService"),xt=ie("InstantiationService");var nr=ie("LogService"),H=ie("OptionsService"),sr=ie("OscLinkService"),Js=ie("UnicodeService"),Be=ie("DecorationService");var wt=class{constructor(t,e,i){this._bufferService=t;this._optionsService=e;this._oscLinkService=i}provideLinks(t,e){let i=this._bufferService.buffer.lines.get(t-1);if(!i){e(void 0);return}let r=[],n=this._optionsService.rawOptions.linkHandler,o=new q,l=i.getTrimmedLength(),a=-1,u=-1,h=!1;for(let c=0;c<l;c++)if(!(u===-1&&!i.hasContent(c))){if(i.loadCell(c,o),o.hasExtendedAttrs()&&o.extended.urlId)if(u===-1){u=c,a=o.extended.urlId;continue}else h=o.extended.urlId!==a;else u!==-1&&(h=!0);if(h||u!==-1&&c===l-1){let d=this._oscLinkService.getLinkData(a)?.uri;if(d){let _={start:{x:u+1,y:t},end:{x:c+(!h&&c===l-1?1:0),y:t}},p=!1;if(!n?.allowNonHttpProtocols)try{let m=new URL(d);["http:","https:"].includes(m.protocol)||(p=!0)}catch{p=!0}p||r.push({text:d,range:_,activate:(m,f)=>n?n.activate(m,f,_):Ol(m,f),hover:(m,f)=>n?.hover?.(m,f,_),leave:(m,f)=>n?.leave?.(m,f,_)})}h=!1,o.hasExtendedAttrs()&&o.extended.urlId?(u=c,a=o.extended.urlId):(u=-1,a=-1)}}e(r)}};wt=M([S(0,F),S(1,H),S(2,sr)],wt);function Ol(){}var nt=ie("CharSizeService"),ae=ie("CoreBrowserService"),Dt=ie("MouseService"),ce=ie("RenderService"),Qs=ie("SelectionService"),or=ie("CharacterJoinerService"),Re=ie("ThemeService"),lr=ie("LinkProviderService");var Wn=class{constructor(){this.listeners=[],this.unexpectedErrorHandler=function(t){setTimeout(()=>{throw t.stack?ar.isErrorNoTelemetry(t)?new ar(t.message+`

`+t.stack):new Error(t.message+`

`+t.stack):t},0)}}addListener(t){return this.listeners.push(t),()=>{this._removeListener(t)}}emit(t){this.listeners.forEach(e=>{e(t)})}_removeListener(t){this.listeners.splice(this.listeners.indexOf(t),1)}setUnexpectedErrorHandler(t){this.unexpectedErrorHandler=t}getUnexpectedErrorHandler(){return this.unexpectedErrorHandler}onUnexpectedError(t){this.unexpectedErrorHandler(t),this.emit(t)}onUnexpectedExternalError(t){this.unexpectedErrorHandler(t)}},Bl=new Wn;function Lt(s){Nl(s)||Bl.onUnexpectedError(s)}var Un="Canceled";function Nl(s){return s instanceof bi?!0:s instanceof Error&&s.name===Un&&s.message===Un}var bi=class extends Error{constructor(){super(Un),this.name=this.message}};function eo(s){return s?new Error(`Illegal argument: ${s}`):new Error("Illegal argument")}var ar=class s extends Error{constructor(t){super(t),this.name="CodeExpectedError"}static fromError(t){if(t instanceof s)return t;let e=new s;return e.message=t.message,e.stack=t.stack,e}static isErrorNoTelemetry(t){return t.name==="CodeExpectedError"}},Rt=class s extends Error{constructor(t){super(t||"An unexpected bug occurred."),Object.setPrototypeOf(this,s.prototype)}};function Fl(s,t,e=0,i=s.length){let r=e,n=i;for(;r<n;){let o=Math.floor((r+n)/2);t(s[o])?r=o+1:n=o}return r-1}var cr=class cr{constructor(t){this._array=t;this._findLastMonotonousLastIdx=0}findLastMonotonous(t){if(cr.assertInvariants){if(this._prevFindLastPredicate){for(let i of this._array)if(this._prevFindLastPredicate(i)&&!t(i))throw new Error("MonotonousArray: current predicate must be weaker than (or equal to) the previous predicate.")}this._prevFindLastPredicate=t}let e=Fl(this._array,t,this._findLastMonotonousLastIdx);return this._findLastMonotonousLastIdx=e+1,e===-1?void 0:this._array[e]}};cr.assertInvariants=!1;var to=cr;function Se(s,t=0){return s[s.length-(1+t)]}var ro;(l=>{function s(a){return a<0}l.isLessThan=s;function t(a){return a<=0}l.isLessThanOrEqual=t;function e(a){return a>0}l.isGreaterThan=e;function i(a){return a===0}l.isNeitherLessOrGreaterThan=i,l.greaterThan=1,l.lessThan=-1,l.neitherLessOrGreaterThan=0})(ro||={});function no(s,t){return(e,i)=>t(s(e),s(i))}var so=(s,t)=>s-t;var At=class At{constructor(t){this.iterate=t}forEach(t){this.iterate(e=>(t(e),!0))}toArray(){let t=[];return this.iterate(e=>(t.push(e),!0)),t}filter(t){return new At(e=>this.iterate(i=>t(i)?e(i):!0))}map(t){return new At(e=>this.iterate(i=>e(t(i))))}some(t){let e=!1;return this.iterate(i=>(e=t(i),!e)),e}findFirst(t){let e;return this.iterate(i=>t(i)?(e=i,!1):!0),e}findLast(t){let e;return this.iterate(i=>(t(i)&&(e=i),!0)),e}findLastMaxBy(t){let e,i=!0;return this.iterate(r=>((i||ro.isGreaterThan(t(r,e)))&&(i=!1,e=r),!0)),e}};At.empty=new At(t=>{});var io=At;function co(s,t){let e=Object.create(null);for(let i of s){let r=t(i),n=e[r];n||(n=e[r]=[]),n.push(i)}return e}var lo,ao,oo=class{constructor(t,e){this.toKey=e;this._map=new Map;this[lo]="SetWithKey";for(let i of t)this.add(i)}get size(){return this._map.size}add(t){let e=this.toKey(t);return this._map.set(e,t),this}delete(t){return this._map.delete(this.toKey(t))}has(t){return this._map.has(this.toKey(t))}*entries(){for(let t of this._map.values())yield[t,t]}keys(){return this.values()}*values(){for(let t of this._map.values())yield t}clear(){this._map.clear()}forEach(t,e){this._map.forEach(i=>t.call(e,i,i,this))}[(ao=Symbol.iterator,lo=Symbol.toStringTag,ao)](){return this.values()}};var ur=class{constructor(){this.map=new Map}add(t,e){let i=this.map.get(t);i||(i=new Set,this.map.set(t,i)),i.add(e)}delete(t,e){let i=this.map.get(t);i&&(i.delete(e),i.size===0&&this.map.delete(t))}forEach(t,e){let i=this.map.get(t);i&&i.forEach(e)}get(t){let e=this.map.get(t);return e||new Set}};function Kn(s,t){let e=this,i=!1,r;return function(){if(i)return r;if(i=!0,t)try{r=s.apply(e,arguments)}finally{t()}else r=s.apply(e,arguments);return r}}var zn;(O=>{function s(I){return I&&typeof I=="object"&&typeof I[Symbol.iterator]=="function"}O.is=s;let t=Object.freeze([]);function e(){return t}O.empty=e;function*i(I){yield I}O.single=i;function r(I){return s(I)?I:i(I)}O.wrap=r;function n(I){return I||t}O.from=n;function*o(I){for(let k=I.length-1;k>=0;k--)yield I[k]}O.reverse=o;function l(I){return!I||I[Symbol.iterator]().next().done===!0}O.isEmpty=l;function a(I){return I[Symbol.iterator]().next().value}O.first=a;function u(I,k){let P=0;for(let oe of I)if(k(oe,P++))return!0;return!1}O.some=u;function h(I,k){for(let P of I)if(k(P))return P}O.find=h;function*c(I,k){for(let P of I)k(P)&&(yield P)}O.filter=c;function*d(I,k){let P=0;for(let oe of I)yield k(oe,P++)}O.map=d;function*_(I,k){let P=0;for(let oe of I)yield*k(oe,P++)}O.flatMap=_;function*p(...I){for(let k of I)yield*k}O.concat=p;function m(I,k,P){let oe=P;for(let Me of I)oe=k(oe,Me);return oe}O.reduce=m;function*f(I,k,P=I.length){for(k<0&&(k+=I.length),P<0?P+=I.length:P>I.length&&(P=I.length);k<P;k++)yield I[k]}O.slice=f;function A(I,k=Number.POSITIVE_INFINITY){let P=[];if(k===0)return[P,I];let oe=I[Symbol.iterator]();for(let Me=0;Me<k;Me++){let Pe=oe.next();if(Pe.done)return[P,O.empty()];P.push(Pe.value)}return[P,{[Symbol.iterator](){return oe}}]}O.consume=A;async function R(I){let k=[];for await(let P of I)k.push(P);return Promise.resolve(k)}O.asyncToArray=R})(zn||={});var Wl=!1,dt=null,hr=class hr{constructor(){this.livingDisposables=new Map}getDisposableData(t){let e=this.livingDisposables.get(t);return e||(e={parent:null,source:null,isSingleton:!1,value:t,idx:hr.idx++},this.livingDisposables.set(t,e)),e}trackDisposable(t){let e=this.getDisposableData(t);e.source||(e.source=new Error().stack)}setParent(t,e){let i=this.getDisposableData(t);i.parent=e}markAsDisposed(t){this.livingDisposables.delete(t)}markAsSingleton(t){this.getDisposableData(t).isSingleton=!0}getRootParent(t,e){let i=e.get(t);if(i)return i;let r=t.parent?this.getRootParent(this.getDisposableData(t.parent),e):t;return e.set(t,r),r}getTrackedDisposables(){let t=new Map;return[...this.livingDisposables.entries()].filter(([,i])=>i.source!==null&&!this.getRootParent(i,t).isSingleton).flatMap(([i])=>i)}computeLeakingDisposables(t=10,e){let i;if(e)i=e;else{let a=new Map,u=[...this.livingDisposables.values()].filter(c=>c.source!==null&&!this.getRootParent(c,a).isSingleton);if(u.length===0)return;let h=new Set(u.map(c=>c.value));if(i=u.filter(c=>!(c.parent&&h.has(c.parent))),i.length===0)throw new Error("There are cyclic diposable chains!")}if(!i)return;function r(a){function u(c,d){for(;c.length>0&&d.some(_=>typeof _=="string"?_===c[0]:c[0].match(_));)c.shift()}let h=a.source.split(`
`).map(c=>c.trim().replace("at ","")).filter(c=>c!=="");return u(h,["Error",/^trackDisposable \(.*\)$/,/^DisposableTracker.trackDisposable \(.*\)$/]),h.reverse()}let n=new ur;for(let a of i){let u=r(a);for(let h=0;h<=u.length;h++)n.add(u.slice(0,h).join(`
`),a)}i.sort(no(a=>a.idx,so));let o="",l=0;for(let a of i.slice(0,t)){l++;let u=r(a),h=[];for(let c=0;c<u.length;c++){let d=u[c];d=`(shared with ${n.get(u.slice(0,c+1).join(`
`)).size}/${i.length} leaks) at ${d}`;let p=n.get(u.slice(0,c).join(`
`)),m=co([...p].map(f=>r(f)[c]),f=>f);delete m[u[c]];for(let[f,A]of Object.entries(m))h.unshift(`    - stacktraces of ${A.length} other leaks continue with ${f}`);h.unshift(d)}o+=`


==================== Leaking disposable ${l}/${i.length}: ${a.value.constructor.name} ====================
${h.join(`
`)}
============================================================

`}return i.length>t&&(o+=`


... and ${i.length-t} more leaking disposables

`),{leaks:i,details:o}}};hr.idx=0;var uo=hr;function Ul(s){dt=s}if(Wl){let s="__is_disposable_tracked__";Ul(new class{trackDisposable(t){let e=new Error("Potentially leaked disposable").stack;setTimeout(()=>{t[s]||console.log(e)},3e3)}setParent(t,e){if(t&&t!==D.None)try{t[s]=!0}catch{}}markAsDisposed(t){if(t&&t!==D.None)try{t[s]=!0}catch{}}markAsSingleton(t){}})}function fr(s){return dt?.trackDisposable(s),s}function pr(s){dt?.markAsDisposed(s)}function vi(s,t){dt?.setParent(s,t)}function Kl(s,t){if(dt)for(let e of s)dt.setParent(e,t)}function Gn(s){return dt?.markAsSingleton(s),s}function Ne(s){if(zn.is(s)){let t=[];for(let e of s)if(e)try{e.dispose()}catch(i){t.push(i)}if(t.length===1)throw t[0];if(t.length>1)throw new AggregateError(t,"Encountered errors while disposing of store");return Array.isArray(s)?[]:s}else if(s)return s.dispose(),s}function ho(...s){let t=C(()=>Ne(s));return Kl(s,t),t}function C(s){let t=fr({dispose:Kn(()=>{pr(t),s()})});return t}var dr=class dr{constructor(){this._toDispose=new Set;this._isDisposed=!1;fr(this)}dispose(){this._isDisposed||(pr(this),this._isDisposed=!0,this.clear())}get isDisposed(){return this._isDisposed}clear(){if(this._toDispose.size!==0)try{Ne(this._toDispose)}finally{this._toDispose.clear()}}add(t){if(!t)return t;if(t===this)throw new Error("Cannot register a disposable on itself!");return vi(t,this),this._isDisposed?dr.DISABLE_DISPOSED_WARNING||console.warn(new Error("Trying to add a disposable to a DisposableStore that has already been disposed of. The added object will be leaked!").stack):this._toDispose.add(t),t}delete(t){if(t){if(t===this)throw new Error("Cannot dispose a disposable on itself!");this._toDispose.delete(t),t.dispose()}}deleteAndLeak(t){t&&this._toDispose.has(t)&&(this._toDispose.delete(t),vi(t,null))}};dr.DISABLE_DISPOSED_WARNING=!1;var Ee=dr,D=class{constructor(){this._store=new Ee;fr(this),vi(this._store,this)}dispose(){pr(this),this._store.dispose()}_register(t){if(t===this)throw new Error("Cannot register a disposable on itself!");return this._store.add(t)}};D.None=Object.freeze({dispose(){}});var ye=class{constructor(){this._isDisposed=!1;fr(this)}get value(){return this._isDisposed?void 0:this._value}set value(t){this._isDisposed||t===this._value||(this._value?.dispose(),t&&vi(t,this),this._value=t)}clear(){this.value=void 0}dispose(){this._isDisposed=!0,pr(this),this._value?.dispose(),this._value=void 0}clearAndLeak(){let t=this._value;return this._value=void 0,t&&vi(t,null),t}};var fe=typeof window=="object"?window:globalThis;var kt=class kt{constructor(t){this.element=t,this.next=kt.Undefined,this.prev=kt.Undefined}};kt.Undefined=new kt(void 0);var G=kt,Ct=class{constructor(){this._first=G.Undefined;this._last=G.Undefined;this._size=0}get size(){return this._size}isEmpty(){return this._first===G.Undefined}clear(){let t=this._first;for(;t!==G.Undefined;){let e=t.next;t.prev=G.Undefined,t.next=G.Undefined,t=e}this._first=G.Undefined,this._last=G.Undefined,this._size=0}unshift(t){return this._insert(t,!1)}push(t){return this._insert(t,!0)}_insert(t,e){let i=new G(t);if(this._first===G.Undefined)this._first=i,this._last=i;else if(e){let n=this._last;this._last=i,i.prev=n,n.next=i}else{let n=this._first;this._first=i,i.next=n,n.prev=i}this._size+=1;let r=!1;return()=>{r||(r=!0,this._remove(i))}}shift(){if(this._first!==G.Undefined){let t=this._first.element;return this._remove(this._first),t}}pop(){if(this._last!==G.Undefined){let t=this._last.element;return this._remove(this._last),t}}_remove(t){if(t.prev!==G.Undefined&&t.next!==G.Undefined){let e=t.prev;e.next=t.next,t.next.prev=e}else t.prev===G.Undefined&&t.next===G.Undefined?(this._first=G.Undefined,this._last=G.Undefined):t.next===G.Undefined?(this._last=this._last.prev,this._last.next=G.Undefined):t.prev===G.Undefined&&(this._first=this._first.next,this._first.prev=G.Undefined);this._size-=1}*[Symbol.iterator](){let t=this._first;for(;t!==G.Undefined;)yield t.element,t=t.next}};var zl=globalThis.performance&&typeof globalThis.performance.now=="function",mr=class s{static create(t){return new s(t)}constructor(t){this._now=zl&&t===!1?Date.now:globalThis.performance.now.bind(globalThis.performance),this._startTime=this._now(),this._stopTime=-1}stop(){this._stopTime=this._now()}reset(){this._startTime=this._now(),this._stopTime=-1}elapsed(){return this._stopTime!==-1?this._stopTime-this._startTime:this._now()-this._startTime}};var Gl=!1,fo=!1,$l=!1,$;(Qe=>{Qe.None=()=>D.None;function t(y){if($l){let{onDidAddListener:T}=y,g=gi.create(),w=0;y.onDidAddListener=()=>{++w===2&&(console.warn("snapshotted emitter LIKELY used public and SHOULD HAVE BEEN created with DisposableStore. snapshotted here"),g.print()),T?.()}}}function e(y,T){return d(y,()=>{},0,void 0,!0,void 0,T)}Qe.defer=e;function i(y){return(T,g=null,w)=>{let E=!1,x;return x=y(N=>{if(!E)return x?x.dispose():E=!0,T.call(g,N)},null,w),E&&x.dispose(),x}}Qe.once=i;function r(y,T,g){return h((w,E=null,x)=>y(N=>w.call(E,T(N)),null,x),g)}Qe.map=r;function n(y,T,g){return h((w,E=null,x)=>y(N=>{T(N),w.call(E,N)},null,x),g)}Qe.forEach=n;function o(y,T,g){return h((w,E=null,x)=>y(N=>T(N)&&w.call(E,N),null,x),g)}Qe.filter=o;function l(y){return y}Qe.signal=l;function a(...y){return(T,g=null,w)=>{let E=ho(...y.map(x=>x(N=>T.call(g,N))));return c(E,w)}}Qe.any=a;function u(y,T,g,w){let E=g;return r(y,x=>(E=T(E,x),E),w)}Qe.reduce=u;function h(y,T){let g,w={onWillAddFirstListener(){g=y(E.fire,E)},onDidRemoveLastListener(){g?.dispose()}};T||t(w);let E=new v(w);return T?.add(E),E.event}function c(y,T){return T instanceof Array?T.push(y):T&&T.add(y),y}function d(y,T,g=100,w=!1,E=!1,x,N){let Z,te,Oe,ze=0,le,et={leakWarningThreshold:x,onWillAddFirstListener(){Z=y(ht=>{ze++,te=T(te,ht),w&&!Oe&&(me.fire(te),te=void 0),le=()=>{let fi=te;te=void 0,Oe=void 0,(!w||ze>1)&&me.fire(fi),ze=0},typeof g=="number"?(clearTimeout(Oe),Oe=setTimeout(le,g)):Oe===void 0&&(Oe=0,queueMicrotask(le))})},onWillRemoveListener(){E&&ze>0&&le?.()},onDidRemoveLastListener(){le=void 0,Z.dispose()}};N||t(et);let me=new v(et);return N?.add(me),me.event}Qe.debounce=d;function _(y,T=0,g){return Qe.debounce(y,(w,E)=>w?(w.push(E),w):[E],T,void 0,!0,void 0,g)}Qe.accumulate=_;function p(y,T=(w,E)=>w===E,g){let w=!0,E;return o(y,x=>{let N=w||!T(x,E);return w=!1,E=x,N},g)}Qe.latch=p;function m(y,T,g){return[Qe.filter(y,T,g),Qe.filter(y,w=>!T(w),g)]}Qe.split=m;function f(y,T=!1,g=[],w){let E=g.slice(),x=y(te=>{E?E.push(te):Z.fire(te)});w&&w.add(x);let N=()=>{E?.forEach(te=>Z.fire(te)),E=null},Z=new v({onWillAddFirstListener(){x||(x=y(te=>Z.fire(te)),w&&w.add(x))},onDidAddFirstListener(){E&&(T?setTimeout(N):N())},onDidRemoveLastListener(){x&&x.dispose(),x=null}});return w&&w.add(Z),Z.event}Qe.buffer=f;function A(y,T){return(w,E,x)=>{let N=T(new O);return y(function(Z){let te=N.evaluate(Z);te!==R&&w.call(E,te)},void 0,x)}}Qe.chain=A;let R=Symbol("HaltChainable");class O{constructor(){this.steps=[]}map(T){return this.steps.push(T),this}forEach(T){return this.steps.push(g=>(T(g),g)),this}filter(T){return this.steps.push(g=>T(g)?g:R),this}reduce(T,g){let w=g;return this.steps.push(E=>(w=T(w,E),w)),this}latch(T=(g,w)=>g===w){let g=!0,w;return this.steps.push(E=>{let x=g||!T(E,w);return g=!1,w=E,x?E:R}),this}evaluate(T){for(let g of this.steps)if(T=g(T),T===R)break;return T}}function I(y,T,g=w=>w){let w=(...Z)=>N.fire(g(...Z)),E=()=>y.on(T,w),x=()=>y.removeListener(T,w),N=new v({onWillAddFirstListener:E,onDidRemoveLastListener:x});return N.event}Qe.fromNodeEventEmitter=I;function k(y,T,g=w=>w){let w=(...Z)=>N.fire(g(...Z)),E=()=>y.addEventListener(T,w),x=()=>y.removeEventListener(T,w),N=new v({onWillAddFirstListener:E,onDidRemoveLastListener:x});return N.event}Qe.fromDOMEventEmitter=k;function P(y){return new Promise(T=>i(y)(T))}Qe.toPromise=P;function oe(y){let T=new v;return y.then(g=>{T.fire(g)},()=>{T.fire(void 0)}).finally(()=>{T.dispose()}),T.event}Qe.fromPromise=oe;function Me(y,T){return y(g=>T.fire(g))}Qe.forward=Me;function Pe(y,T,g){return T(g),y(w=>T(w))}Qe.runAndSubscribe=Pe;class Ke{constructor(T,g){this._observable=T;this._counter=0;this._hasChanged=!1;let w={onWillAddFirstListener:()=>{T.addObserver(this)},onDidRemoveLastListener:()=>{T.removeObserver(this)}};g||t(w),this.emitter=new v(w),g&&g.add(this.emitter)}beginUpdate(T){this._counter++}handlePossibleChange(T){}handleChange(T,g){this._hasChanged=!0}endUpdate(T){this._counter--,this._counter===0&&(this._observable.reportChanges(),this._hasChanged&&(this._hasChanged=!1,this.emitter.fire(this._observable.get())))}}function di(y,T){return new Ke(y,T).emitter.event}Qe.fromObservable=di;function V(y){return(T,g,w)=>{let E=0,x=!1,N={beginUpdate(){E++},endUpdate(){E--,E===0&&(y.reportChanges(),x&&(x=!1,T.call(g)))},handlePossibleChange(){},handleChange(){x=!0}};y.addObserver(N),y.reportChanges();let Z={dispose(){y.removeObserver(N)}};return w instanceof Ee?w.add(Z):Array.isArray(w)&&w.push(Z),Z}}Qe.fromObservableLight=V})($||={});var Mt=class Mt{constructor(t){this.listenerCount=0;this.invocationCount=0;this.elapsedOverall=0;this.durations=[];this.name=`${t}_${Mt._idPool++}`,Mt.all.add(this)}start(t){this._stopWatch=new mr,this.listenerCount=t}stop(){if(this._stopWatch){let t=this._stopWatch.elapsed();this.durations.push(t),this.elapsedOverall+=t,this.invocationCount+=1,this._stopWatch=void 0}}};Mt.all=new Set,Mt._idPool=0;var $n=Mt,po=-1;var br=class br{constructor(t,e,i=(br._idPool++).toString(16).padStart(3,"0")){this._errorHandler=t;this.threshold=e;this.name=i;this._warnCountdown=0}dispose(){this._stacks?.clear()}check(t,e){let i=this.threshold;if(i<=0||e<i)return;this._stacks||(this._stacks=new Map);let r=this._stacks.get(t.value)||0;if(this._stacks.set(t.value,r+1),this._warnCountdown-=1,this._warnCountdown<=0){this._warnCountdown=i*.5;let[n,o]=this.getMostFrequentStack(),l=`[${this.name}] potential listener LEAK detected, having ${e} listeners already. MOST frequent listener (${o}):`;console.warn(l),console.warn(n);let a=new qn(l,n);this._errorHandler(a)}return()=>{let n=this._stacks.get(t.value)||0;this._stacks.set(t.value,n-1)}}getMostFrequentStack(){if(!this._stacks)return;let t,e=0;for(let[i,r]of this._stacks)(!t||e<r)&&(t=[i,r],e=r);return t}};br._idPool=1;var Vn=br,gi=class s{constructor(t){this.value=t}static create(){let t=new Error;return new s(t.stack??"")}print(){console.warn(this.value.split(`
`).slice(2).join(`
`))}},qn=class extends Error{constructor(t,e){super(t),this.name="ListenerLeakError",this.stack=e}},Yn=class extends Error{constructor(t,e){super(t),this.name="ListenerRefusalError",this.stack=e}},Vl=0,Pt=class{constructor(t){this.value=t;this.id=Vl++}},ql=2,Yl=(s,t)=>{if(s instanceof Pt)t(s);else for(let e=0;e<s.length;e++){let i=s[e];i&&t(i)}},_r;if(Gl){let s=[];setInterval(()=>{s.length!==0&&(console.warn("[LEAKING LISTENERS] GC'ed these listeners that were NOT yet disposed:"),console.warn(s.join(`
`)),s.length=0)},3e3),_r=new FinalizationRegistry(t=>{typeof t=="string"&&s.push(t)})}var v=class{constructor(t){this._size=0;this._options=t,this._leakageMon=po>0||this._options?.leakWarningThreshold?new Vn(t?.onListenerError??Lt,this._options?.leakWarningThreshold??po):void 0,this._perfMon=this._options?._profName?new $n(this._options._profName):void 0,this._deliveryQueue=this._options?.deliveryQueue}dispose(){if(!this._disposed){if(this._disposed=!0,this._deliveryQueue?.current===this&&this._deliveryQueue.reset(),this._listeners){if(fo){let t=this._listeners;queueMicrotask(()=>{Yl(t,e=>e.stack?.print())})}this._listeners=void 0,this._size=0}this._options?.onDidRemoveLastListener?.(),this._leakageMon?.dispose()}}get event(){return this._event??=(t,e,i)=>{if(this._leakageMon&&this._size>this._leakageMon.threshold**2){let a=`[${this._leakageMon.name}] REFUSES to accept new listeners because it exceeded its threshold by far (${this._size} vs ${this._leakageMon.threshold})`;console.warn(a);let u=this._leakageMon.getMostFrequentStack()??["UNKNOWN stack",-1],h=new Yn(`${a}. HINT: Stack shows most frequent listener (${u[1]}-times)`,u[0]);return(this._options?.onListenerError||Lt)(h),D.None}if(this._disposed)return D.None;e&&(t=t.bind(e));let r=new Pt(t),n,o;this._leakageMon&&this._size>=Math.ceil(this._leakageMon.threshold*.2)&&(r.stack=gi.create(),n=this._leakageMon.check(r.stack,this._size+1)),fo&&(r.stack=o??gi.create()),this._listeners?this._listeners instanceof Pt?(this._deliveryQueue??=new jn,this._listeners=[this._listeners,r]):this._listeners.push(r):(this._options?.onWillAddFirstListener?.(this),this._listeners=r,this._options?.onDidAddFirstListener?.(this)),this._size++;let l=C(()=>{_r?.unregister(l),n?.(),this._removeListener(r)});if(i instanceof Ee?i.add(l):Array.isArray(i)&&i.push(l),_r){let a=new Error().stack.split(`
`).slice(2,3).join(`
`).trim(),u=/(file:|vscode-file:\/\/vscode-app)?(\/[^:]*:\d+:\d+)/.exec(a);_r.register(l,u?.[2]??a,l)}return l},this._event}_removeListener(t){if(this._options?.onWillRemoveListener?.(this),!this._listeners)return;if(this._size===1){this._listeners=void 0,this._options?.onDidRemoveLastListener?.(this),this._size=0;return}let e=this._listeners,i=e.indexOf(t);if(i===-1)throw console.log("disposed?",this._disposed),console.log("size?",this._size),console.log("arr?",JSON.stringify(this._listeners)),new Error("Attempted to dispose unknown listener");this._size--,e[i]=void 0;let r=this._deliveryQueue.current===this;if(this._size*ql<=e.length){let n=0;for(let o=0;o<e.length;o++)e[o]?e[n++]=e[o]:r&&(this._deliveryQueue.end--,n<this._deliveryQueue.i&&this._deliveryQueue.i--);e.length=n}}_deliver(t,e){if(!t)return;let i=this._options?.onListenerError||Lt;if(!i){t.value(e);return}try{t.value(e)}catch(r){i(r)}}_deliverQueue(t){let e=t.current._listeners;for(;t.i<t.end;)this._deliver(e[t.i++],t.value);t.reset()}fire(t){if(this._deliveryQueue?.current&&(this._deliverQueue(this._deliveryQueue),this._perfMon?.stop()),this._perfMon?.start(this._size),this._listeners)if(this._listeners instanceof Pt)this._deliver(this._listeners,t);else{let e=this._deliveryQueue;e.enqueue(this,t,this._listeners.length),this._deliverQueue(e)}this._perfMon?.stop()}hasListeners(){return this._size>0}};var jn=class{constructor(){this.i=-1;this.end=0}enqueue(t,e,i){this.i=0,this.end=i,this.current=t,this.value=e}reset(){this.i=this.end,this.current=void 0,this.value=void 0}};var gr=class gr{constructor(){this.mapWindowIdToZoomLevel=new Map;this._onDidChangeZoomLevel=new v;this.onDidChangeZoomLevel=this._onDidChangeZoomLevel.event;this.mapWindowIdToZoomFactor=new Map;this._onDidChangeFullscreen=new v;this.onDidChangeFullscreen=this._onDidChangeFullscreen.event;this.mapWindowIdToFullScreen=new Map}getZoomLevel(t){return this.mapWindowIdToZoomLevel.get(this.getWindowId(t))??0}setZoomLevel(t,e){if(this.getZoomLevel(e)===t)return;let i=this.getWindowId(e);this.mapWindowIdToZoomLevel.set(i,t),this._onDidChangeZoomLevel.fire(i)}getZoomFactor(t){return this.mapWindowIdToZoomFactor.get(this.getWindowId(t))??1}setZoomFactor(t,e){this.mapWindowIdToZoomFactor.set(this.getWindowId(e),t)}setFullscreen(t,e){if(this.isFullscreen(e)===t)return;let i=this.getWindowId(e);this.mapWindowIdToFullScreen.set(i,t),this._onDidChangeFullscreen.fire(i)}isFullscreen(t){return!!this.mapWindowIdToFullScreen.get(this.getWindowId(t))}getWindowId(t){return t.vscodeWindowId}};gr.INSTANCE=new gr;var Si=gr;function Xl(s,t,e){typeof t=="string"&&(t=s.matchMedia(t)),t.addEventListener("change",e)}var Eu=Si.INSTANCE.onDidChangeZoomLevel;function mo(s){return Si.INSTANCE.getZoomFactor(s)}var Tu=Si.INSTANCE.onDidChangeFullscreen,Ot=typeof navigator=="object"?navigator.userAgent:"",Ei=Ot.indexOf("Firefox")>=0,Bt=Ot.indexOf("AppleWebKit")>=0,Ti=Ot.indexOf("Chrome")>=0,Sr=!Ti&&Ot.indexOf("Safari")>=0;var Iu=Ot.indexOf("Electron/")>=0,yu=Ot.indexOf("Android")>=0,vr=!1;var Nt="en",yr=!1,xr=!1,Ii=!1,Zl=!1,vo=!1,go=!1,Jl=!1,Ql=!1,ea=!1,ta=!1,Tr,Ir=Nt,bo=Nt,ia,$e;typeof navigator=="object"?($e=navigator.userAgent,yr=$e.indexOf("Windows")>=0,xr=$e.indexOf("Macintosh")>=0,Ql=($e.indexOf("Macintosh")>=0||$e.indexOf("iPad")>=0||$e.indexOf("iPhone")>=0)&&!!navigator.maxTouchPoints&&navigator.maxTouchPoints>0,Ii=$e.indexOf("Linux")>=0,ta=$e?.indexOf("Mobi")>=0,go=!0,Ir=Nt,Tr=navigator.language.toLowerCase(),bo=Tr):console.error("Unable to resolve platform.");var Xn=0;xr?Xn=1:yr?Xn=3:Ii&&(Xn=2);var wr=yr,Te=xr,Zn=Ii;var Fe=$e,st=Ir,sa;(i=>{function s(){return st}i.value=s;function t(){return st.length===2?st==="en":st.length>=3?st[0]==="e"&&st[1]==="n"&&st[2]==="-":!1}i.isDefaultVariant=t;function e(){return st==="en"}i.isDefault=e})(sa||={});var Eo=s=>setTimeout(s);var la=!!(Fe&&Fe.indexOf("Chrome")>=0),wu=!!(Fe&&Fe.indexOf("Firefox")>=0),Du=!!(!la&&Fe&&Fe.indexOf("Safari")>=0),Ru=!!(Fe&&Fe.indexOf("Edg/")>=0),Lu=!!(Fe&&Fe.indexOf("Android")>=0);var yi=class{constructor(){this._keyCodeToStr=[],this._strToKeyCode=Object.create(null)}define(t,e){this._keyCodeToStr[t]=e,this._strToKeyCode[e.toLowerCase()]=t}keyCodeToStr(t){return this._keyCodeToStr[t]}strToKeyCode(t){return this._strToKeyCode[t.toLowerCase()]||0}},Jn=new yi,To=new yi,Io=new yi,yo=new Array(230);var Qn;(o=>{function s(l){return Jn.keyCodeToStr(l)}o.toString=s;function t(l){return Jn.strToKeyCode(l)}o.fromString=t;function e(l){return To.keyCodeToStr(l)}o.toUserSettingsUS=e;function i(l){return Io.keyCodeToStr(l)}o.toUserSettingsGeneral=i;function r(l){return To.strToKeyCode(l)||Io.strToKeyCode(l)}o.fromUserSettings=r;function n(l){if(l>=98&&l<=113)return null;switch(l){case 16:return"Up";case 18:return"Down";case 15:return"Left";case 17:return"Right"}return Jn.keyCodeToStr(l)}o.toElectronAccelerator=n})(Qn||={});var Rr=class s{constructor(t,e,i,r,n){this.ctrlKey=t;this.shiftKey=e;this.altKey=i;this.metaKey=r;this.keyCode=n}equals(t){return t instanceof s&&this.ctrlKey===t.ctrlKey&&this.shiftKey===t.shiftKey&&this.altKey===t.altKey&&this.metaKey===t.metaKey&&this.keyCode===t.keyCode}getHashCode(){let t=this.ctrlKey?"1":"0",e=this.shiftKey?"1":"0",i=this.altKey?"1":"0",r=this.metaKey?"1":"0";return`K${t}${e}${i}${r}${this.keyCode}`}isModifierKey(){return this.keyCode===0||this.keyCode===5||this.keyCode===57||this.keyCode===6||this.keyCode===4}toKeybinding(){return new es([this])}isDuplicateModifierCase(){return this.ctrlKey&&this.keyCode===5||this.shiftKey&&this.keyCode===4||this.altKey&&this.keyCode===6||this.metaKey&&this.keyCode===57}};var es=class{constructor(t){if(t.length===0)throw eo("chords");this.chords=t}getHashCode(){let t="";for(let e=0,i=this.chords.length;e<i;e++)e!==0&&(t+=";"),t+=this.chords[e].getHashCode();return t}equals(t){if(t===null||this.chords.length!==t.chords.length)return!1;for(let e=0;e<this.chords.length;e++)if(!this.chords[e].equals(t.chords[e]))return!1;return!0}};function ca(s){if(s.charCode){let e=String.fromCharCode(s.charCode).toUpperCase();return Qn.fromString(e)}let t=s.keyCode;if(t===3)return 7;if(Ei)switch(t){case 59:return 85;case 60:if(Zn)return 97;break;case 61:return 86;case 107:return 109;case 109:return 111;case 173:return 88;case 224:if(Te)return 57;break}else if(Bt){if(Te&&t===93)return 57;if(!Te&&t===92)return 57}return yo[t]||0}var ua=Te?256:2048,ha=512,da=1024,fa=Te?2048:256;var ft=class{constructor(t){this._standardKeyboardEventBrand=!0;let e=t;this.browserEvent=e,this.target=e.target,this.ctrlKey=e.ctrlKey,this.shiftKey=e.shiftKey,this.altKey=e.altKey,this.metaKey=e.metaKey,this.altGraphKey=e.getModifierState?.("AltGraph"),this.keyCode=ca(e),this.code=e.code,this.ctrlKey=this.ctrlKey||this.keyCode===5,this.altKey=this.altKey||this.keyCode===6,this.shiftKey=this.shiftKey||this.keyCode===4,this.metaKey=this.metaKey||this.keyCode===57,this._asKeybinding=this._computeKeybinding(),this._asKeyCodeChord=this._computeKeyCodeChord()}preventDefault(){this.browserEvent&&this.browserEvent.preventDefault&&this.browserEvent.preventDefault()}stopPropagation(){this.browserEvent&&this.browserEvent.stopPropagation&&this.browserEvent.stopPropagation()}toKeyCodeChord(){return this._asKeyCodeChord}equals(t){return this._asKeybinding===t}_computeKeybinding(){let t=0;this.keyCode!==5&&this.keyCode!==4&&this.keyCode!==6&&this.keyCode!==57&&(t=this.keyCode);let e=0;return this.ctrlKey&&(e|=ua),this.altKey&&(e|=ha),this.shiftKey&&(e|=da),this.metaKey&&(e|=fa),e|=t,e}_computeKeyCodeChord(){let t=0;return this.keyCode!==5&&this.keyCode!==4&&this.keyCode!==6&&this.keyCode!==57&&(t=this.keyCode),new Rr(this.ctrlKey,this.shiftKey,this.altKey,this.metaKey,t)}};var wo=new WeakMap;function pa(s){if(!s.parent||s.parent===s)return null;try{let t=s.location,e=s.parent.location;if(t.origin!=="null"&&e.origin!=="null"&&t.origin!==e.origin)return null}catch{return null}return s.parent}var Lr=class{static getSameOriginWindowChain(t){let e=wo.get(t);if(!e){e=[],wo.set(t,e);let i=t,r;do r=pa(i),r?e.push({window:new WeakRef(i),iframeElement:i.frameElement||null}):e.push({window:new WeakRef(i),iframeElement:null}),i=r;while(i)}return e.slice(0)}static getPositionOfChildWindowRelativeToAncestorWindow(t,e){if(!e||t===e)return{top:0,left:0};let i=0,r=0,n=this.getSameOriginWindowChain(t);for(let o of n){let l=o.window.deref();if(i+=l?.scrollY??0,r+=l?.scrollX??0,l===e||!o.iframeElement)break;let a=o.iframeElement.getBoundingClientRect();i+=a.top,r+=a.left}return{top:i,left:r}}};var qe=class{constructor(t,e){this.timestamp=Date.now(),this.browserEvent=e,this.leftButton=e.button===0,this.middleButton=e.button===1,this.rightButton=e.button===2,this.buttons=e.buttons,this.target=e.target,this.detail=e.detail||1,e.type==="dblclick"&&(this.detail=2),this.ctrlKey=e.ctrlKey,this.shiftKey=e.shiftKey,this.altKey=e.altKey,this.metaKey=e.metaKey,typeof e.pageX=="number"?(this.posx=e.pageX,this.posy=e.pageY):(this.posx=e.clientX+this.target.ownerDocument.body.scrollLeft+this.target.ownerDocument.documentElement.scrollLeft,this.posy=e.clientY+this.target.ownerDocument.body.scrollTop+this.target.ownerDocument.documentElement.scrollTop);let i=Lr.getPositionOfChildWindowRelativeToAncestorWindow(t,e.view);this.posx-=i.left,this.posy-=i.top}preventDefault(){this.browserEvent.preventDefault()}stopPropagation(){this.browserEvent.stopPropagation()}};var xi=class{constructor(t,e=0,i=0){this.browserEvent=t||null,this.target=t?t.target||t.targetNode||t.srcElement:null,this.deltaY=i,this.deltaX=e;let r=!1;if(Ti){let n=navigator.userAgent.match(/Chrome\/(\d+)/);r=(n?parseInt(n[1]):123)<=122}if(t){let n=t,o=t,l=t.view?.devicePixelRatio||1;if(typeof n.wheelDeltaY<"u")r?this.deltaY=n.wheelDeltaY/(120*l):this.deltaY=n.wheelDeltaY/120;else if(typeof o.VERTICAL_AXIS<"u"&&o.axis===o.VERTICAL_AXIS)this.deltaY=-o.detail/3;else if(t.type==="wheel"){let a=t;a.deltaMode===a.DOM_DELTA_LINE?Ei&&!Te?this.deltaY=-t.deltaY/3:this.deltaY=-t.deltaY:this.deltaY=-t.deltaY/40}if(typeof n.wheelDeltaX<"u")Sr&&wr?this.deltaX=-(n.wheelDeltaX/120):r?this.deltaX=n.wheelDeltaX/(120*l):this.deltaX=n.wheelDeltaX/120;else if(typeof o.HORIZONTAL_AXIS<"u"&&o.axis===o.HORIZONTAL_AXIS)this.deltaX=-t.detail/3;else if(t.type==="wheel"){let a=t;a.deltaMode===a.DOM_DELTA_LINE?Ei&&!Te?this.deltaX=-t.deltaX/3:this.deltaX=-t.deltaX:this.deltaX=-t.deltaX/40}this.deltaY===0&&this.deltaX===0&&t.wheelDelta&&(r?this.deltaY=t.wheelDelta/(120*l):this.deltaY=t.wheelDelta/120)}}preventDefault(){this.browserEvent?.preventDefault()}stopPropagation(){this.browserEvent?.stopPropagation()}};var Do=Object.freeze(function(s,t){let e=setTimeout(s.bind(t),0);return{dispose(){clearTimeout(e)}}}),ma;(i=>{function s(r){return r===i.None||r===i.Cancelled||r instanceof ts?!0:!r||typeof r!="object"?!1:typeof r.isCancellationRequested=="boolean"&&typeof r.onCancellationRequested=="function"}i.isCancellationToken=s,i.None=Object.freeze({isCancellationRequested:!1,onCancellationRequested:$.None}),i.Cancelled=Object.freeze({isCancellationRequested:!0,onCancellationRequested:Do})})(ma||={});var ts=class{constructor(){this._isCancelled=!1;this._emitter=null}cancel(){this._isCancelled||(this._isCancelled=!0,this._emitter&&(this._emitter.fire(void 0),this.dispose()))}get isCancellationRequested(){return this._isCancelled}get onCancellationRequested(){return this._isCancelled?Do:(this._emitter||(this._emitter=new v),this._emitter.event)}dispose(){this._emitter&&(this._emitter.dispose(),this._emitter=null)}};var _a=Symbol("MicrotaskDelay");var Ye=class{constructor(t,e){this._isDisposed=!1;this._token=-1,typeof t=="function"&&typeof e=="number"&&this.setIfNotSet(t,e)}dispose(){this.cancel(),this._isDisposed=!0}cancel(){this._token!==-1&&(clearTimeout(this._token),this._token=-1)}cancelAndSet(t,e){if(this._isDisposed)throw new Rt("Calling 'cancelAndSet' on a disposed TimeoutTimer");this.cancel(),this._token=setTimeout(()=>{this._token=-1,t()},e)}setIfNotSet(t,e){if(this._isDisposed)throw new Rt("Calling 'setIfNotSet' on a disposed TimeoutTimer");this._token===-1&&(this._token=setTimeout(()=>{this._token=-1,t()},e))}},kr=class{constructor(){this.disposable=void 0;this.isDisposed=!1}cancel(){this.disposable?.dispose(),this.disposable=void 0}cancelAndSet(t,e,i=globalThis){if(this.isDisposed)throw new Rt("Calling 'cancelAndSet' on a disposed IntervalTimer");this.cancel();let r=i.setInterval(()=>{t()},e);this.disposable=C(()=>{i.clearInterval(r),this.disposable=void 0})}dispose(){this.cancel(),this.isDisposed=!0}};var ba,Ar;(function(){typeof globalThis.requestIdleCallback!="function"||typeof globalThis.cancelIdleCallback!="function"?Ar=(s,t)=>{Eo(()=>{if(e)return;let i=Date.now()+15;t(Object.freeze({didTimeout:!0,timeRemaining(){return Math.max(0,i-Date.now())}}))});let e=!1;return{dispose(){e||(e=!0)}}}:Ar=(s,t,e)=>{let i=s.requestIdleCallback(t,typeof e=="number"?{timeout:e}:void 0),r=!1;return{dispose(){r||(r=!0,s.cancelIdleCallback(i))}}},ba=s=>Ar(globalThis,s)})();var va;(e=>{async function s(i){let r,n=await Promise.all(i.map(o=>o.then(l=>l,l=>{r||(r=l)})));if(typeof r<"u")throw r;return n}e.settled=s;function t(i){return new Promise(async(r,n)=>{try{await i(r,n)}catch(o){n(o)}})}e.withAsyncBody=t})(va||={});var _e=class _e{static fromArray(t){return new _e(e=>{e.emitMany(t)})}static fromPromise(t){return new _e(async e=>{e.emitMany(await t)})}static fromPromises(t){return new _e(async e=>{await Promise.all(t.map(async i=>e.emitOne(await i)))})}static merge(t){return new _e(async e=>{await Promise.all(t.map(async i=>{for await(let r of i)e.emitOne(r)}))})}constructor(t,e){this._state=0,this._results=[],this._error=null,this._onReturn=e,this._onStateChanged=new v,queueMicrotask(async()=>{let i={emitOne:r=>this.emitOne(r),emitMany:r=>this.emitMany(r),reject:r=>this.reject(r)};try{await Promise.resolve(t(i)),this.resolve()}catch(r){this.reject(r)}finally{i.emitOne=void 0,i.emitMany=void 0,i.reject=void 0}})}[Symbol.asyncIterator](){let t=0;return{next:async()=>{do{if(this._state===2)throw this._error;if(t<this._results.length)return{done:!1,value:this._results[t++]};if(this._state===1)return{done:!0,value:void 0};await $.toPromise(this._onStateChanged.event)}while(!0)},return:async()=>(this._onReturn?.(),{done:!0,value:void 0})}}static map(t,e){return new _e(async i=>{for await(let r of t)i.emitOne(e(r))})}map(t){return _e.map(this,t)}static filter(t,e){return new _e(async i=>{for await(let r of t)e(r)&&i.emitOne(r)})}filter(t){return _e.filter(this,t)}static coalesce(t){return _e.filter(t,e=>!!e)}coalesce(){return _e.coalesce(this)}static async toPromise(t){let e=[];for await(let i of t)e.push(i);return e}toPromise(){return _e.toPromise(this)}emitOne(t){this._state===0&&(this._results.push(t),this._onStateChanged.fire())}emitMany(t){this._state===0&&(this._results=this._results.concat(t),this._onStateChanged.fire())}resolve(){this._state===0&&(this._state=1,this._onStateChanged.fire())}reject(t){this._state===0&&(this._state=2,this._error=t,this._onStateChanged.fire())}};_e.EMPTY=_e.fromArray([]);var Ro=_e;function Lo(s){return 55296<=s&&s<=56319}function is(s){return 56320<=s&&s<=57343}function Ao(s,t){return(s-55296<<10)+(t-56320)+65536}function Mo(s){return ns(s,0)}function ns(s,t){switch(typeof s){case"object":return s===null?je(349,t):Array.isArray(s)?Ea(s,t):Ta(s,t);case"string":return Po(s,t);case"boolean":return Sa(s,t);case"number":return je(s,t);case"undefined":return je(937,t);default:return je(617,t)}}function je(s,t){return(t<<5)-t+s|0}function Sa(s,t){return je(s?433:863,t)}function Po(s,t){t=je(149417,t);for(let e=0,i=s.length;e<i;e++)t=je(s.charCodeAt(e),t);return t}function Ea(s,t){return t=je(104579,t),s.reduce((e,i)=>ns(i,e),t)}function Ta(s,t){return t=je(181387,t),Object.keys(s).sort().reduce((e,i)=>(e=Po(i,e),ns(s[i],e)),t)}function rs(s,t,e=32){let i=e-t,r=~((1<<i)-1);return(s<<t|(r&s)>>>i)>>>0}function ko(s,t=0,e=s.byteLength,i=0){for(let r=0;r<e;r++)s[t+r]=i}function Ia(s,t,e="0"){for(;s.length<t;)s=e+s;return s}function wi(s,t=32){return s instanceof ArrayBuffer?Array.from(new Uint8Array(s)).map(e=>e.toString(16).padStart(2,"0")).join(""):Ia((s>>>0).toString(16),t/4)}var Cr=class Cr{constructor(){this._h0=1732584193;this._h1=4023233417;this._h2=2562383102;this._h3=271733878;this._h4=3285377520;this._buff=new Uint8Array(67),this._buffDV=new DataView(this._buff.buffer),this._buffLen=0,this._totalLen=0,this._leftoverHighSurrogate=0,this._finished=!1}update(t){let e=t.length;if(e===0)return;let i=this._buff,r=this._buffLen,n=this._leftoverHighSurrogate,o,l;for(n!==0?(o=n,l=-1,n=0):(o=t.charCodeAt(0),l=0);;){let a=o;if(Lo(o))if(l+1<e){let u=t.charCodeAt(l+1);is(u)?(l++,a=Ao(o,u)):a=65533}else{n=o;break}else is(o)&&(a=65533);if(r=this._push(i,r,a),l++,l<e)o=t.charCodeAt(l);else break}this._buffLen=r,this._leftoverHighSurrogate=n}_push(t,e,i){return i<128?t[e++]=i:i<2048?(t[e++]=192|(i&1984)>>>6,t[e++]=128|(i&63)>>>0):i<65536?(t[e++]=224|(i&61440)>>>12,t[e++]=128|(i&4032)>>>6,t[e++]=128|(i&63)>>>0):(t[e++]=240|(i&1835008)>>>18,t[e++]=128|(i&258048)>>>12,t[e++]=128|(i&4032)>>>6,t[e++]=128|(i&63)>>>0),e>=64&&(this._step(),e-=64,this._totalLen+=64,t[0]=t[64],t[1]=t[65],t[2]=t[66]),e}digest(){return this._finished||(this._finished=!0,this._leftoverHighSurrogate&&(this._leftoverHighSurrogate=0,this._buffLen=this._push(this._buff,this._buffLen,65533)),this._totalLen+=this._buffLen,this._wrapUp()),wi(this._h0)+wi(this._h1)+wi(this._h2)+wi(this._h3)+wi(this._h4)}_wrapUp(){this._buff[this._buffLen++]=128,ko(this._buff,this._buffLen),this._buffLen>56&&(this._step(),ko(this._buff));let t=8*this._totalLen;this._buffDV.setUint32(56,Math.floor(t/4294967296),!1),this._buffDV.setUint32(60,t%4294967296,!1),this._step()}_step(){let t=Cr._bigBlock32,e=this._buffDV;for(let c=0;c<64;c+=4)t.setUint32(c,e.getUint32(c,!1),!1);for(let c=64;c<320;c+=4)t.setUint32(c,rs(t.getUint32(c-12,!1)^t.getUint32(c-32,!1)^t.getUint32(c-56,!1)^t.getUint32(c-64,!1),1),!1);let i=this._h0,r=this._h1,n=this._h2,o=this._h3,l=this._h4,a,u,h;for(let c=0;c<80;c++)c<20?(a=r&n|~r&o,u=1518500249):c<40?(a=r^n^o,u=1859775393):c<60?(a=r&n|r&o|n&o,u=2400959708):(a=r^n^o,u=3395469782),h=rs(i,5)+a+l+u+t.getUint32(c*4,!1)&4294967295,l=o,o=n,n=rs(r,30),r=i,i=h;this._h0=this._h0+i&4294967295,this._h1=this._h1+r&4294967295,this._h2=this._h2+n&4294967295,this._h3=this._h3+o&4294967295,this._h4=this._h4+l&4294967295}};Cr._bigBlock32=new DataView(new ArrayBuffer(320));var Co=Cr;var{registerWindow:Bh,getWindow:be,getDocument:Nh,getWindows:Fh,getWindowsCount:Hh,getWindowId:Oo,getWindowById:Wh,hasWindow:Uh,onDidRegisterWindow:No,onWillUnregisterWindow:Kh,onDidUnregisterWindow:zh}=function(){let s=new Map;fe;let t={window:fe,disposables:new Ee};s.set(fe.vscodeWindowId,t);let e=new v,i=new v,r=new v;function n(o,l){return(typeof o=="number"?s.get(o):void 0)??(l?t:void 0)}return{onDidRegisterWindow:e.event,onWillUnregisterWindow:r.event,onDidUnregisterWindow:i.event,registerWindow(o){if(s.has(o.vscodeWindowId))return D.None;let l=new Ee,a={window:o,disposables:l.add(new Ee)};return s.set(o.vscodeWindowId,a),l.add(C(()=>{s.delete(o.vscodeWindowId),i.fire(o)})),l.add(L(o,Y.BEFORE_UNLOAD,()=>{r.fire(o)})),e.fire(a),l},getWindows(){return s.values()},getWindowsCount(){return s.size},getWindowId(o){return o.vscodeWindowId},hasWindow(o){return s.has(o)},getWindowById:n,getWindow(o){let l=o;if(l?.ownerDocument?.defaultView)return l.ownerDocument.defaultView.window;let a=o;return a?.view?a.view.window:fe},getDocument(o){return be(o).document}}}();var ss=class{constructor(t,e,i,r){this._node=t,this._type=e,this._handler=i,this._options=r||!1,this._node.addEventListener(this._type,this._handler,this._options)}dispose(){this._handler&&(this._node.removeEventListener(this._type,this._handler,this._options),this._node=null,this._handler=null)}};function L(s,t,e,i){return new ss(s,t,e,i)}function ya(s,t){return function(e){return t(new qe(s,e))}}function xa(s){return function(t){return s(new ft(t))}}var os=function(t,e,i,r){let n=i;return e==="click"||e==="mousedown"||e==="contextmenu"?n=ya(be(t),i):(e==="keydown"||e==="keypress"||e==="keyup")&&(n=xa(i)),L(t,e,n,r)};var wa,mt;var Mr=class extends kr{constructor(t){super(),this.defaultTarget=t&&be(t)}cancelAndSet(t,e,i){return super.cancelAndSet(t,e,i??this.defaultTarget)}},Di=class{constructor(t,e=0){this._runner=t,this.priority=e,this._canceled=!1}dispose(){this._canceled=!0}execute(){if(!this._canceled)try{this._runner()}catch(t){Lt(t)}}static sort(t,e){return e.priority-t.priority}};(function(){let s=new Map,t=new Map,e=new Map,i=new Map,r=n=>{e.set(n,!1);let o=s.get(n)??[];for(t.set(n,o),s.set(n,[]),i.set(n,!0);o.length>0;)o.sort(Di.sort),o.shift().execute();i.set(n,!1)};mt=(n,o,l=0)=>{let a=Oo(n),u=new Di(o,l),h=s.get(a);return h||(h=[],s.set(a,h)),h.push(u),e.get(a)||(e.set(a,!0),n.requestAnimationFrame(()=>r(a))),u},wa=(n,o,l)=>{let a=Oo(n);if(i.get(a)){let u=new Di(o,l),h=t.get(a);return h||(h=[],t.set(a,h)),h.push(u),u}else return mt(n,o,l)}})();var pt=class pt{constructor(t,e){this.width=t;this.height=e}with(t=this.width,e=this.height){return t!==this.width||e!==this.height?new pt(t,e):this}static is(t){return typeof t=="object"&&typeof t.height=="number"&&typeof t.width=="number"}static lift(t){return t instanceof pt?t:new pt(t.width,t.height)}static equals(t,e){return t===e?!0:!t||!e?!1:t.width===e.width&&t.height===e.height}};pt.None=new pt(0,0);var Bo=pt;function Fo(s){let t=s.getBoundingClientRect(),e=be(s);return{left:t.left+e.scrollX,top:t.top+e.scrollY,width:t.width,height:t.height}}var Gh=new class{constructor(){this.mutationObservers=new Map}observe(s,t,e){let i=this.mutationObservers.get(s);i||(i=new Map,this.mutationObservers.set(s,i));let r=Mo(e),n=i.get(r);if(n)n.users+=1;else{let o=new v,l=new MutationObserver(u=>o.fire(u));l.observe(s,e);let a=n={users:1,observer:l,onDidMutate:o.event};t.add(C(()=>{a.users-=1,a.users===0&&(o.dispose(),l.disconnect(),i?.delete(r),i?.size===0&&this.mutationObservers.delete(s))})),i.set(r,n)}return n.onDidMutate}};var Y={CLICK:"click",AUXCLICK:"auxclick",DBLCLICK:"dblclick",MOUSE_UP:"mouseup",MOUSE_DOWN:"mousedown",MOUSE_OVER:"mouseover",MOUSE_MOVE:"mousemove",MOUSE_OUT:"mouseout",MOUSE_ENTER:"mouseenter",MOUSE_LEAVE:"mouseleave",MOUSE_WHEEL:"wheel",POINTER_UP:"pointerup",POINTER_DOWN:"pointerdown",POINTER_MOVE:"pointermove",POINTER_LEAVE:"pointerleave",CONTEXT_MENU:"contextmenu",WHEEL:"wheel",KEY_DOWN:"keydown",KEY_PRESS:"keypress",KEY_UP:"keyup",LOAD:"load",BEFORE_UNLOAD:"beforeunload",UNLOAD:"unload",PAGE_SHOW:"pageshow",PAGE_HIDE:"pagehide",PASTE:"paste",ABORT:"abort",ERROR:"error",RESIZE:"resize",SCROLL:"scroll",FULLSCREEN_CHANGE:"fullscreenchange",WK_FULLSCREEN_CHANGE:"webkitfullscreenchange",SELECT:"select",CHANGE:"change",SUBMIT:"submit",RESET:"reset",FOCUS:"focus",FOCUS_IN:"focusin",FOCUS_OUT:"focusout",BLUR:"blur",INPUT:"input",STORAGE:"storage",DRAG_START:"dragstart",DRAG:"drag",DRAG_ENTER:"dragenter",DRAG_LEAVE:"dragleave",DRAG_OVER:"dragover",DROP:"drop",DRAG_END:"dragend",ANIMATION_START:Bt?"webkitAnimationStart":"animationstart",ANIMATION_END:Bt?"webkitAnimationEnd":"animationend",ANIMATION_ITERATION:Bt?"webkitAnimationIteration":"animationiteration"};var Da=/([\w\-]+)?(#([\w\-]+))?((\.([\w\-]+))*)/;function Ho(s,t,e,...i){let r=Da.exec(t);if(!r)throw new Error("Bad use of emmet");let n=r[1]||"div",o;return s!=="http://www.w3.org/1999/xhtml"?o=document.createElementNS(s,n):o=document.createElement(n),r[3]&&(o.id=r[3]),r[4]&&(o.className=r[4].replace(/\./g," ").trim()),e&&Object.entries(e).forEach(([l,a])=>{typeof a>"u"||(/^on\w+$/.test(l)?o[l]=a:l==="selected"?a&&o.setAttribute(l,"true"):o.setAttribute(l,a))}),o.append(...i),o}function Ra(s,t,...e){return Ho("http://www.w3.org/1999/xhtml",s,t,...e)}Ra.SVG=function(s,t,...e){return Ho("http://www.w3.org/2000/svg",s,t,...e)};var ls=class{constructor(t){this.domNode=t;this._maxWidth="";this._width="";this._height="";this._top="";this._left="";this._bottom="";this._right="";this._paddingTop="";this._paddingLeft="";this._paddingBottom="";this._paddingRight="";this._fontFamily="";this._fontWeight="";this._fontSize="";this._fontStyle="";this._fontFeatureSettings="";this._fontVariationSettings="";this._textDecoration="";this._lineHeight="";this._letterSpacing="";this._className="";this._display="";this._position="";this._visibility="";this._color="";this._backgroundColor="";this._layerHint=!1;this._contain="none";this._boxShadow=""}setMaxWidth(t){let e=Ie(t);this._maxWidth!==e&&(this._maxWidth=e,this.domNode.style.maxWidth=this._maxWidth)}setWidth(t){let e=Ie(t);this._width!==e&&(this._width=e,this.domNode.style.width=this._width)}setHeight(t){let e=Ie(t);this._height!==e&&(this._height=e,this.domNode.style.height=this._height)}setTop(t){let e=Ie(t);this._top!==e&&(this._top=e,this.domNode.style.top=this._top)}setLeft(t){let e=Ie(t);this._left!==e&&(this._left=e,this.domNode.style.left=this._left)}setBottom(t){let e=Ie(t);this._bottom!==e&&(this._bottom=e,this.domNode.style.bottom=this._bottom)}setRight(t){let e=Ie(t);this._right!==e&&(this._right=e,this.domNode.style.right=this._right)}setPaddingTop(t){let e=Ie(t);this._paddingTop!==e&&(this._paddingTop=e,this.domNode.style.paddingTop=this._paddingTop)}setPaddingLeft(t){let e=Ie(t);this._paddingLeft!==e&&(this._paddingLeft=e,this.domNode.style.paddingLeft=this._paddingLeft)}setPaddingBottom(t){let e=Ie(t);this._paddingBottom!==e&&(this._paddingBottom=e,this.domNode.style.paddingBottom=this._paddingBottom)}setPaddingRight(t){let e=Ie(t);this._paddingRight!==e&&(this._paddingRight=e,this.domNode.style.paddingRight=this._paddingRight)}setFontFamily(t){this._fontFamily!==t&&(this._fontFamily=t,this.domNode.style.fontFamily=this._fontFamily)}setFontWeight(t){this._fontWeight!==t&&(this._fontWeight=t,this.domNode.style.fontWeight=this._fontWeight)}setFontSize(t){let e=Ie(t);this._fontSize!==e&&(this._fontSize=e,this.domNode.style.fontSize=this._fontSize)}setFontStyle(t){this._fontStyle!==t&&(this._fontStyle=t,this.domNode.style.fontStyle=this._fontStyle)}setFontFeatureSettings(t){this._fontFeatureSettings!==t&&(this._fontFeatureSettings=t,this.domNode.style.fontFeatureSettings=this._fontFeatureSettings)}setFontVariationSettings(t){this._fontVariationSettings!==t&&(this._fontVariationSettings=t,this.domNode.style.fontVariationSettings=this._fontVariationSettings)}setTextDecoration(t){this._textDecoration!==t&&(this._textDecoration=t,this.domNode.style.textDecoration=this._textDecoration)}setLineHeight(t){let e=Ie(t);this._lineHeight!==e&&(this._lineHeight=e,this.domNode.style.lineHeight=this._lineHeight)}setLetterSpacing(t){let e=Ie(t);this._letterSpacing!==e&&(this._letterSpacing=e,this.domNode.style.letterSpacing=this._letterSpacing)}setClassName(t){this._className!==t&&(this._className=t,this.domNode.className=this._className)}toggleClassName(t,e){this.domNode.classList.toggle(t,e),this._className=this.domNode.className}setDisplay(t){this._display!==t&&(this._display=t,this.domNode.style.display=this._display)}setPosition(t){this._position!==t&&(this._position=t,this.domNode.style.position=this._position)}setVisibility(t){this._visibility!==t&&(this._visibility=t,this.domNode.style.visibility=this._visibility)}setColor(t){this._color!==t&&(this._color=t,this.domNode.style.color=this._color)}setBackgroundColor(t){this._backgroundColor!==t&&(this._backgroundColor=t,this.domNode.style.backgroundColor=this._backgroundColor)}setLayerHinting(t){this._layerHint!==t&&(this._layerHint=t,this.domNode.style.transform=this._layerHint?"translate3d(0px, 0px, 0px)":"")}setBoxShadow(t){this._boxShadow!==t&&(this._boxShadow=t,this.domNode.style.boxShadow=t)}setContain(t){this._contain!==t&&(this._contain=t,this.domNode.style.contain=this._contain)}setAttribute(t,e){this.domNode.setAttribute(t,e)}removeAttribute(t){this.domNode.removeAttribute(t)}appendChild(t){this.domNode.appendChild(t.domNode)}removeChild(t){this.domNode.removeChild(t.domNode)}};function Ie(s){return typeof s=="number"?`${s}px`:s}function _t(s){return new ls(s)}var Wt=class{constructor(){this._hooks=new Ee;this._pointerMoveCallback=null;this._onStopCallback=null}dispose(){this.stopMonitoring(!1),this._hooks.dispose()}stopMonitoring(t,e){if(!this.isMonitoring())return;this._hooks.clear(),this._pointerMoveCallback=null;let i=this._onStopCallback;this._onStopCallback=null,t&&i&&i(e)}isMonitoring(){return!!this._pointerMoveCallback}startMonitoring(t,e,i,r,n){this.isMonitoring()&&this.stopMonitoring(!1),this._pointerMoveCallback=r,this._onStopCallback=n;let o=t;try{t.setPointerCapture(e),this._hooks.add(C(()=>{try{t.releasePointerCapture(e)}catch{}}))}catch{o=be(t)}this._hooks.add(L(o,Y.POINTER_MOVE,l=>{if(l.buttons!==i){this.stopMonitoring(!0);return}l.preventDefault(),this._pointerMoveCallback(l)})),this._hooks.add(L(o,Y.POINTER_UP,l=>this.stopMonitoring(!0)))}};function Wo(s,t,e){let i=null,r=null;if(typeof e.value=="function"?(i="value",r=e.value,r.length!==0&&console.warn("Memoize should only be used in functions with zero parameters")):typeof e.get=="function"&&(i="get",r=e.get),!r)throw new Error("not supported");let n=`$memoize$${t}`;e[i]=function(...o){return this.hasOwnProperty(n)||Object.defineProperty(this,n,{configurable:!1,enumerable:!1,writable:!1,value:r.apply(this,o)}),this[n]}}var He;(n=>(n.Tap="-xterm-gesturetap",n.Change="-xterm-gesturechange",n.Start="-xterm-gesturestart",n.End="-xterm-gesturesend",n.Contextmenu="-xterm-gesturecontextmenu"))(He||={});var Q=class Q extends D{constructor(){super();this.dispatched=!1;this.targets=new Ct;this.ignoreTargets=new Ct;this.activeTouches={},this.handle=null,this._lastSetTapCountTime=0,this._register($.runAndSubscribe(No,({window:e,disposables:i})=>{i.add(L(e.document,"touchstart",r=>this.onTouchStart(r),{passive:!1})),i.add(L(e.document,"touchend",r=>this.onTouchEnd(e,r))),i.add(L(e.document,"touchmove",r=>this.onTouchMove(r),{passive:!1}))},{window:fe,disposables:this._store}))}static addTarget(e){if(!Q.isTouchDevice())return D.None;Q.INSTANCE||(Q.INSTANCE=Gn(new Q));let i=Q.INSTANCE.targets.push(e);return C(i)}static ignoreTarget(e){if(!Q.isTouchDevice())return D.None;Q.INSTANCE||(Q.INSTANCE=Gn(new Q));let i=Q.INSTANCE.ignoreTargets.push(e);return C(i)}static isTouchDevice(){return!1}dispose(){this.handle&&(this.handle.dispose(),this.handle=null),super.dispose()}onTouchStart(e){let i=Date.now();this.handle&&(this.handle.dispose(),this.handle=null);for(let r=0,n=e.targetTouches.length;r<n;r++){let o=e.targetTouches.item(r);this.activeTouches[o.identifier]={id:o.identifier,initialTarget:o.target,initialTimeStamp:i,initialPageX:o.pageX,initialPageY:o.pageY,rollingTimestamps:[i],rollingPageX:[o.pageX],rollingPageY:[o.pageY]};let l=this.newGestureEvent(He.Start,o.target);l.pageX=o.pageX,l.pageY=o.pageY,this.dispatchEvent(l)}this.dispatched&&(e.preventDefault(),e.stopPropagation(),this.dispatched=!1)}onTouchEnd(e,i){let r=Date.now(),n=Object.keys(this.activeTouches).length;for(let o=0,l=i.changedTouches.length;o<l;o++){let a=i.changedTouches.item(o);if(!this.activeTouches.hasOwnProperty(String(a.identifier))){console.warn("move of an UNKNOWN touch",a);continue}let u=this.activeTouches[a.identifier],h=Date.now()-u.initialTimeStamp;if(h<Q.HOLD_DELAY&&Math.abs(u.initialPageX-Se(u.rollingPageX))<30&&Math.abs(u.initialPageY-Se(u.rollingPageY))<30){let c=this.newGestureEvent(He.Tap,u.initialTarget);c.pageX=Se(u.rollingPageX),c.pageY=Se(u.rollingPageY),this.dispatchEvent(c)}else if(h>=Q.HOLD_DELAY&&Math.abs(u.initialPageX-Se(u.rollingPageX))<30&&Math.abs(u.initialPageY-Se(u.rollingPageY))<30){let c=this.newGestureEvent(He.Contextmenu,u.initialTarget);c.pageX=Se(u.rollingPageX),c.pageY=Se(u.rollingPageY),this.dispatchEvent(c)}else if(n===1){let c=Se(u.rollingPageX),d=Se(u.rollingPageY),_=Se(u.rollingTimestamps)-u.rollingTimestamps[0],p=c-u.rollingPageX[0],m=d-u.rollingPageY[0],f=[...this.targets].filter(A=>u.initialTarget instanceof Node&&A.contains(u.initialTarget));this.inertia(e,f,r,Math.abs(p)/_,p>0?1:-1,c,Math.abs(m)/_,m>0?1:-1,d)}this.dispatchEvent(this.newGestureEvent(He.End,u.initialTarget)),delete this.activeTouches[a.identifier]}this.dispatched&&(i.preventDefault(),i.stopPropagation(),this.dispatched=!1)}newGestureEvent(e,i){let r=document.createEvent("CustomEvent");return r.initEvent(e,!1,!0),r.initialTarget=i,r.tapCount=0,r}dispatchEvent(e){if(e.type===He.Tap){let i=new Date().getTime(),r=0;i-this._lastSetTapCountTime>Q.CLEAR_TAP_COUNT_TIME?r=1:r=2,this._lastSetTapCountTime=i,e.tapCount=r}else(e.type===He.Change||e.type===He.Contextmenu)&&(this._lastSetTapCountTime=0);if(e.initialTarget instanceof Node){for(let r of this.ignoreTargets)if(r.contains(e.initialTarget))return;let i=[];for(let r of this.targets)if(r.contains(e.initialTarget)){let n=0,o=e.initialTarget;for(;o&&o!==r;)n++,o=o.parentElement;i.push([n,r])}i.sort((r,n)=>r[0]-n[0]);for(let[r,n]of i)n.dispatchEvent(e),this.dispatched=!0}}inertia(e,i,r,n,o,l,a,u,h){this.handle=mt(e,()=>{let c=Date.now(),d=c-r,_=0,p=0,m=!0;n+=Q.SCROLL_FRICTION*d,a+=Q.SCROLL_FRICTION*d,n>0&&(m=!1,_=o*n*d),a>0&&(m=!1,p=u*a*d);let f=this.newGestureEvent(He.Change);f.translationX=_,f.translationY=p,i.forEach(A=>A.dispatchEvent(f)),m||this.inertia(e,i,c,n,o,l+_,a,u,h+p)})}onTouchMove(e){let i=Date.now();for(let r=0,n=e.changedTouches.length;r<n;r++){let o=e.changedTouches.item(r);if(!this.activeTouches.hasOwnProperty(String(o.identifier))){console.warn("end of an UNKNOWN touch",o);continue}let l=this.activeTouches[o.identifier],a=this.newGestureEvent(He.Change,l.initialTarget);a.translationX=o.pageX-Se(l.rollingPageX),a.translationY=o.pageY-Se(l.rollingPageY),a.pageX=o.pageX,a.pageY=o.pageY,this.dispatchEvent(a),l.rollingPageX.length>3&&(l.rollingPageX.shift(),l.rollingPageY.shift(),l.rollingTimestamps.shift()),l.rollingPageX.push(o.pageX),l.rollingPageY.push(o.pageY),l.rollingTimestamps.push(i)}this.dispatched&&(e.preventDefault(),e.stopPropagation(),this.dispatched=!1)}};Q.SCROLL_FRICTION=-.005,Q.HOLD_DELAY=700,Q.CLEAR_TAP_COUNT_TIME=400,M([Wo],Q,"isTouchDevice",1);var Pr=Q;var lt=class extends D{onclick(t,e){this._register(L(t,Y.CLICK,i=>e(new qe(be(t),i))))}onmousedown(t,e){this._register(L(t,Y.MOUSE_DOWN,i=>e(new qe(be(t),i))))}onmouseover(t,e){this._register(L(t,Y.MOUSE_OVER,i=>e(new qe(be(t),i))))}onmouseleave(t,e){this._register(L(t,Y.MOUSE_LEAVE,i=>e(new qe(be(t),i))))}onkeydown(t,e){this._register(L(t,Y.KEY_DOWN,i=>e(new ft(i))))}onkeyup(t,e){this._register(L(t,Y.KEY_UP,i=>e(new ft(i))))}oninput(t,e){this._register(L(t,Y.INPUT,e))}onblur(t,e){this._register(L(t,Y.BLUR,e))}onfocus(t,e){this._register(L(t,Y.FOCUS,e))}onchange(t,e){this._register(L(t,Y.CHANGE,e))}ignoreGesture(t){return Pr.ignoreTarget(t)}};var Uo=11,Or=class extends lt{constructor(t){super(),this._onActivate=t.onActivate,this.bgDomNode=document.createElement("div"),this.bgDomNode.className="arrow-background",this.bgDomNode.style.position="absolute",this.bgDomNode.style.width=t.bgWidth+"px",this.bgDomNode.style.height=t.bgHeight+"px",typeof t.top<"u"&&(this.bgDomNode.style.top="0px"),typeof t.left<"u"&&(this.bgDomNode.style.left="0px"),typeof t.bottom<"u"&&(this.bgDomNode.style.bottom="0px"),typeof t.right<"u"&&(this.bgDomNode.style.right="0px"),this.domNode=document.createElement("div"),this.domNode.className=t.className,this.domNode.style.position="absolute",this.domNode.style.width=Uo+"px",this.domNode.style.height=Uo+"px",typeof t.top<"u"&&(this.domNode.style.top=t.top+"px"),typeof t.left<"u"&&(this.domNode.style.left=t.left+"px"),typeof t.bottom<"u"&&(this.domNode.style.bottom=t.bottom+"px"),typeof t.right<"u"&&(this.domNode.style.right=t.right+"px"),this._pointerMoveMonitor=this._register(new Wt),this._register(os(this.bgDomNode,Y.POINTER_DOWN,e=>this._arrowPointerDown(e))),this._register(os(this.domNode,Y.POINTER_DOWN,e=>this._arrowPointerDown(e))),this._pointerdownRepeatTimer=this._register(new Mr),this._pointerdownScheduleRepeatTimer=this._register(new Ye)}_arrowPointerDown(t){if(!t.target||!(t.target instanceof Element))return;let e=()=>{this._pointerdownRepeatTimer.cancelAndSet(()=>this._onActivate(),1e3/24,be(t))};this._onActivate(),this._pointerdownRepeatTimer.cancel(),this._pointerdownScheduleRepeatTimer.cancelAndSet(e,200),this._pointerMoveMonitor.startMonitoring(t.target,t.pointerId,t.buttons,i=>{},()=>{this._pointerdownRepeatTimer.cancel(),this._pointerdownScheduleRepeatTimer.cancel()}),t.preventDefault()}};var cs=class s{constructor(t,e,i,r,n,o,l){this._forceIntegerValues=t;this._scrollStateBrand=void 0;this._forceIntegerValues&&(e=e|0,i=i|0,r=r|0,n=n|0,o=o|0,l=l|0),this.rawScrollLeft=r,this.rawScrollTop=l,e<0&&(e=0),r+e>i&&(r=i-e),r<0&&(r=0),n<0&&(n=0),l+n>o&&(l=o-n),l<0&&(l=0),this.width=e,this.scrollWidth=i,this.scrollLeft=r,this.height=n,this.scrollHeight=o,this.scrollTop=l}equals(t){return this.rawScrollLeft===t.rawScrollLeft&&this.rawScrollTop===t.rawScrollTop&&this.width===t.width&&this.scrollWidth===t.scrollWidth&&this.scrollLeft===t.scrollLeft&&this.height===t.height&&this.scrollHeight===t.scrollHeight&&this.scrollTop===t.scrollTop}withScrollDimensions(t,e){return new s(this._forceIntegerValues,typeof t.width<"u"?t.width:this.width,typeof t.scrollWidth<"u"?t.scrollWidth:this.scrollWidth,e?this.rawScrollLeft:this.scrollLeft,typeof t.height<"u"?t.height:this.height,typeof t.scrollHeight<"u"?t.scrollHeight:this.scrollHeight,e?this.rawScrollTop:this.scrollTop)}withScrollPosition(t){return new s(this._forceIntegerValues,this.width,this.scrollWidth,typeof t.scrollLeft<"u"?t.scrollLeft:this.rawScrollLeft,this.height,this.scrollHeight,typeof t.scrollTop<"u"?t.scrollTop:this.rawScrollTop)}createScrollEvent(t,e){let i=this.width!==t.width,r=this.scrollWidth!==t.scrollWidth,n=this.scrollLeft!==t.scrollLeft,o=this.height!==t.height,l=this.scrollHeight!==t.scrollHeight,a=this.scrollTop!==t.scrollTop;return{inSmoothScrolling:e,oldWidth:t.width,oldScrollWidth:t.scrollWidth,oldScrollLeft:t.scrollLeft,width:this.width,scrollWidth:this.scrollWidth,scrollLeft:this.scrollLeft,oldHeight:t.height,oldScrollHeight:t.scrollHeight,oldScrollTop:t.scrollTop,height:this.height,scrollHeight:this.scrollHeight,scrollTop:this.scrollTop,widthChanged:i,scrollWidthChanged:r,scrollLeftChanged:n,heightChanged:o,scrollHeightChanged:l,scrollTopChanged:a}}},Ri=class extends D{constructor(e){super();this._scrollableBrand=void 0;this._onScroll=this._register(new v);this.onScroll=this._onScroll.event;this._smoothScrollDuration=e.smoothScrollDuration,this._scheduleAtNextAnimationFrame=e.scheduleAtNextAnimationFrame,this._state=new cs(e.forceIntegerValues,0,0,0,0,0,0),this._smoothScrolling=null}dispose(){this._smoothScrolling&&(this._smoothScrolling.dispose(),this._smoothScrolling=null),super.dispose()}setSmoothScrollDuration(e){this._smoothScrollDuration=e}validateScrollPosition(e){return this._state.withScrollPosition(e)}getScrollDimensions(){return this._state}setScrollDimensions(e,i){let r=this._state.withScrollDimensions(e,i);this._setState(r,!!this._smoothScrolling),this._smoothScrolling?.acceptScrollDimensions(this._state)}getFutureScrollPosition(){return this._smoothScrolling?this._smoothScrolling.to:this._state}getCurrentScrollPosition(){return this._state}setScrollPositionNow(e){let i=this._state.withScrollPosition(e);this._smoothScrolling&&(this._smoothScrolling.dispose(),this._smoothScrolling=null),this._setState(i,!1)}setScrollPositionSmooth(e,i){if(this._smoothScrollDuration===0)return this.setScrollPositionNow(e);if(this._smoothScrolling){e={scrollLeft:typeof e.scrollLeft>"u"?this._smoothScrolling.to.scrollLeft:e.scrollLeft,scrollTop:typeof e.scrollTop>"u"?this._smoothScrolling.to.scrollTop:e.scrollTop};let r=this._state.withScrollPosition(e);if(this._smoothScrolling.to.scrollLeft===r.scrollLeft&&this._smoothScrolling.to.scrollTop===r.scrollTop)return;let n;i?n=new Nr(this._smoothScrolling.from,r,this._smoothScrolling.startTime,this._smoothScrolling.duration):n=this._smoothScrolling.combine(this._state,r,this._smoothScrollDuration),this._smoothScrolling.dispose(),this._smoothScrolling=n}else{let r=this._state.withScrollPosition(e);this._smoothScrolling=Nr.start(this._state,r,this._smoothScrollDuration)}this._smoothScrolling.animationFrameDisposable=this._scheduleAtNextAnimationFrame(()=>{this._smoothScrolling&&(this._smoothScrolling.animationFrameDisposable=null,this._performSmoothScrolling())})}hasPendingScrollAnimation(){return!!this._smoothScrolling}_performSmoothScrolling(){if(!this._smoothScrolling)return;let e=this._smoothScrolling.tick(),i=this._state.withScrollPosition(e);if(this._setState(i,!0),!!this._smoothScrolling){if(e.isDone){this._smoothScrolling.dispose(),this._smoothScrolling=null;return}this._smoothScrolling.animationFrameDisposable=this._scheduleAtNextAnimationFrame(()=>{this._smoothScrolling&&(this._smoothScrolling.animationFrameDisposable=null,this._performSmoothScrolling())})}}_setState(e,i){let r=this._state;r.equals(e)||(this._state=e,this._onScroll.fire(this._state.createScrollEvent(r,i)))}},Br=class{constructor(t,e,i){this.scrollLeft=t,this.scrollTop=e,this.isDone=i}};function as(s,t){let e=t-s;return function(i){return s+e*ka(i)}}function La(s,t,e){return function(i){return i<e?s(i/e):t((i-e)/(1-e))}}var Nr=class s{constructor(t,e,i,r){this.from=t,this.to=e,this.duration=r,this.startTime=i,this.animationFrameDisposable=null,this._initAnimations()}_initAnimations(){this.scrollLeft=this._initAnimation(this.from.scrollLeft,this.to.scrollLeft,this.to.width),this.scrollTop=this._initAnimation(this.from.scrollTop,this.to.scrollTop,this.to.height)}_initAnimation(t,e,i){if(Math.abs(t-e)>2.5*i){let n,o;return t<e?(n=t+.75*i,o=e-.75*i):(n=t-.75*i,o=e+.75*i),La(as(t,n),as(o,e),.33)}return as(t,e)}dispose(){this.animationFrameDisposable!==null&&(this.animationFrameDisposable.dispose(),this.animationFrameDisposable=null)}acceptScrollDimensions(t){this.to=t.withScrollPosition(this.to),this._initAnimations()}tick(){return this._tick(Date.now())}_tick(t){let e=(t-this.startTime)/this.duration;if(e<1){let i=this.scrollLeft(e),r=this.scrollTop(e);return new Br(i,r,!1)}return new Br(this.to.scrollLeft,this.to.scrollTop,!0)}combine(t,e,i){return s.start(t,e,i)}static start(t,e,i){i=i+10;let r=Date.now()-10;return new s(t,e,r,i)}};function Aa(s){return Math.pow(s,3)}function ka(s){return 1-Aa(1-s)}var Fr=class extends D{constructor(t,e,i){super(),this._visibility=t,this._visibleClassName=e,this._invisibleClassName=i,this._domNode=null,this._isVisible=!1,this._isNeeded=!1,this._rawShouldBeVisible=!1,this._shouldBeVisible=!1,this._revealTimer=this._register(new Ye)}setVisibility(t){this._visibility!==t&&(this._visibility=t,this._updateShouldBeVisible())}setShouldBeVisible(t){this._rawShouldBeVisible=t,this._updateShouldBeVisible()}_applyVisibilitySetting(){return this._visibility===2?!1:this._visibility===3?!0:this._rawShouldBeVisible}_updateShouldBeVisible(){let t=this._applyVisibilitySetting();this._shouldBeVisible!==t&&(this._shouldBeVisible=t,this.ensureVisibility())}setIsNeeded(t){this._isNeeded!==t&&(this._isNeeded=t,this.ensureVisibility())}setDomNode(t){this._domNode=t,this._domNode.setClassName(this._invisibleClassName),this.setShouldBeVisible(!1)}ensureVisibility(){if(!this._isNeeded){this._hide(!1);return}this._shouldBeVisible?this._reveal():this._hide(!0)}_reveal(){this._isVisible||(this._isVisible=!0,this._revealTimer.setIfNotSet(()=>{this._domNode?.setClassName(this._visibleClassName)},0))}_hide(t){this._revealTimer.cancel(),this._isVisible&&(this._isVisible=!1,this._domNode?.setClassName(this._invisibleClassName+(t?" fade":"")))}};var Ca=140,Ut=class extends lt{constructor(t){super(),this._lazyRender=t.lazyRender,this._host=t.host,this._scrollable=t.scrollable,this._scrollByPage=t.scrollByPage,this._scrollbarState=t.scrollbarState,this._visibilityController=this._register(new Fr(t.visibility,"visible scrollbar "+t.extraScrollbarClassName,"invisible scrollbar "+t.extraScrollbarClassName)),this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()),this._pointerMoveMonitor=this._register(new Wt),this._shouldRender=!0,this.domNode=_t(document.createElement("div")),this.domNode.setAttribute("role","presentation"),this.domNode.setAttribute("aria-hidden","true"),this._visibilityController.setDomNode(this.domNode),this.domNode.setPosition("absolute"),this._register(L(this.domNode.domNode,Y.POINTER_DOWN,e=>this._domNodePointerDown(e)))}_createArrow(t){let e=this._register(new Or(t));this.domNode.domNode.appendChild(e.bgDomNode),this.domNode.domNode.appendChild(e.domNode)}_createSlider(t,e,i,r){this.slider=_t(document.createElement("div")),this.slider.setClassName("slider"),this.slider.setPosition("absolute"),this.slider.setTop(t),this.slider.setLeft(e),typeof i=="number"&&this.slider.setWidth(i),typeof r=="number"&&this.slider.setHeight(r),this.slider.setLayerHinting(!0),this.slider.setContain("strict"),this.domNode.domNode.appendChild(this.slider.domNode),this._register(L(this.slider.domNode,Y.POINTER_DOWN,n=>{n.button===0&&(n.preventDefault(),this._sliderPointerDown(n))})),this.onclick(this.slider.domNode,n=>{n.leftButton&&n.stopPropagation()})}_onElementSize(t){return this._scrollbarState.setVisibleSize(t)&&(this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()),this._shouldRender=!0,this._lazyRender||this.render()),this._shouldRender}_onElementScrollSize(t){return this._scrollbarState.setScrollSize(t)&&(this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()),this._shouldRender=!0,this._lazyRender||this.render()),this._shouldRender}_onElementScrollPosition(t){return this._scrollbarState.setScrollPosition(t)&&(this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()),this._shouldRender=!0,this._lazyRender||this.render()),this._shouldRender}beginReveal(){this._visibilityController.setShouldBeVisible(!0)}beginHide(){this._visibilityController.setShouldBeVisible(!1)}render(){this._shouldRender&&(this._shouldRender=!1,this._renderDomNode(this._scrollbarState.getRectangleLargeSize(),this._scrollbarState.getRectangleSmallSize()),this._updateSlider(this._scrollbarState.getSliderSize(),this._scrollbarState.getArrowSize()+this._scrollbarState.getSliderPosition()))}_domNodePointerDown(t){t.target===this.domNode.domNode&&this._onPointerDown(t)}delegatePointerDown(t){let e=this.domNode.domNode.getClientRects()[0].top,i=e+this._scrollbarState.getSliderPosition(),r=e+this._scrollbarState.getSliderPosition()+this._scrollbarState.getSliderSize(),n=this._sliderPointerPosition(t);i<=n&&n<=r?t.button===0&&(t.preventDefault(),this._sliderPointerDown(t)):this._onPointerDown(t)}_onPointerDown(t){let e,i;if(t.target===this.domNode.domNode&&typeof t.offsetX=="number"&&typeof t.offsetY=="number")e=t.offsetX,i=t.offsetY;else{let n=Fo(this.domNode.domNode);e=t.pageX-n.left,i=t.pageY-n.top}let r=this._pointerDownRelativePosition(e,i);this._setDesiredScrollPositionNow(this._scrollByPage?this._scrollbarState.getDesiredScrollPositionFromOffsetPaged(r):this._scrollbarState.getDesiredScrollPositionFromOffset(r)),t.button===0&&(t.preventDefault(),this._sliderPointerDown(t))}_sliderPointerDown(t){if(!t.target||!(t.target instanceof Element))return;let e=this._sliderPointerPosition(t),i=this._sliderOrthogonalPointerPosition(t),r=this._scrollbarState.clone();this.slider.toggleClassName("active",!0),this._pointerMoveMonitor.startMonitoring(t.target,t.pointerId,t.buttons,n=>{let o=this._sliderOrthogonalPointerPosition(n),l=Math.abs(o-i);if(wr&&l>Ca){this._setDesiredScrollPositionNow(r.getScrollPosition());return}let u=this._sliderPointerPosition(n)-e;this._setDesiredScrollPositionNow(r.getDesiredScrollPositionFromDelta(u))},()=>{this.slider.toggleClassName("active",!1),this._host.onDragEnd()}),this._host.onDragStart()}_setDesiredScrollPositionNow(t){let e={};this.writeScrollPosition(e,t),this._scrollable.setScrollPositionNow(e)}updateScrollbarSize(t){this._updateScrollbarSize(t),this._scrollbarState.setScrollbarSize(t),this._shouldRender=!0,this._lazyRender||this.render()}isNeeded(){return this._scrollbarState.isNeeded()}};var Kt=class s{constructor(t,e,i,r,n,o){this._scrollbarSize=Math.round(e),this._oppositeScrollbarSize=Math.round(i),this._arrowSize=Math.round(t),this._visibleSize=r,this._scrollSize=n,this._scrollPosition=o,this._computedAvailableSize=0,this._computedIsNeeded=!1,this._computedSliderSize=0,this._computedSliderRatio=0,this._computedSliderPosition=0,this._refreshComputedValues()}clone(){return new s(this._arrowSize,this._scrollbarSize,this._oppositeScrollbarSize,this._visibleSize,this._scrollSize,this._scrollPosition)}setVisibleSize(t){let e=Math.round(t);return this._visibleSize!==e?(this._visibleSize=e,this._refreshComputedValues(),!0):!1}setScrollSize(t){let e=Math.round(t);return this._scrollSize!==e?(this._scrollSize=e,this._refreshComputedValues(),!0):!1}setScrollPosition(t){let e=Math.round(t);return this._scrollPosition!==e?(this._scrollPosition=e,this._refreshComputedValues(),!0):!1}setScrollbarSize(t){this._scrollbarSize=Math.round(t)}setOppositeScrollbarSize(t){this._oppositeScrollbarSize=Math.round(t)}static _computeValues(t,e,i,r,n){let o=Math.max(0,i-t),l=Math.max(0,o-2*e),a=r>0&&r>i;if(!a)return{computedAvailableSize:Math.round(o),computedIsNeeded:a,computedSliderSize:Math.round(l),computedSliderRatio:0,computedSliderPosition:0};let u=Math.round(Math.max(20,Math.floor(i*l/r))),h=(l-u)/(r-i),c=n*h;return{computedAvailableSize:Math.round(o),computedIsNeeded:a,computedSliderSize:Math.round(u),computedSliderRatio:h,computedSliderPosition:Math.round(c)}}_refreshComputedValues(){let t=s._computeValues(this._oppositeScrollbarSize,this._arrowSize,this._visibleSize,this._scrollSize,this._scrollPosition);this._computedAvailableSize=t.computedAvailableSize,this._computedIsNeeded=t.computedIsNeeded,this._computedSliderSize=t.computedSliderSize,this._computedSliderRatio=t.computedSliderRatio,this._computedSliderPosition=t.computedSliderPosition}getArrowSize(){return this._arrowSize}getScrollPosition(){return this._scrollPosition}getRectangleLargeSize(){return this._computedAvailableSize}getRectangleSmallSize(){return this._scrollbarSize}isNeeded(){return this._computedIsNeeded}getSliderSize(){return this._computedSliderSize}getSliderPosition(){return this._computedSliderPosition}getDesiredScrollPositionFromOffset(t){if(!this._computedIsNeeded)return 0;let e=t-this._arrowSize-this._computedSliderSize/2;return Math.round(e/this._computedSliderRatio)}getDesiredScrollPositionFromOffsetPaged(t){if(!this._computedIsNeeded)return 0;let e=t-this._arrowSize,i=this._scrollPosition;return e<this._computedSliderPosition?i-=this._visibleSize:i+=this._visibleSize,i}getDesiredScrollPositionFromDelta(t){if(!this._computedIsNeeded)return 0;let e=this._computedSliderPosition+t;return Math.round(e/this._computedSliderRatio)}};var Wr=class extends Ut{constructor(t,e,i){let r=t.getScrollDimensions(),n=t.getCurrentScrollPosition();if(super({lazyRender:e.lazyRender,host:i,scrollbarState:new Kt(e.horizontalHasArrows?e.arrowSize:0,e.horizontal===2?0:e.horizontalScrollbarSize,e.vertical===2?0:e.verticalScrollbarSize,r.width,r.scrollWidth,n.scrollLeft),visibility:e.horizontal,extraScrollbarClassName:"horizontal",scrollable:t,scrollByPage:e.scrollByPage}),e.horizontalHasArrows)throw new Error("horizontalHasArrows is not supported in xterm.js");this._createSlider(Math.floor((e.horizontalScrollbarSize-e.horizontalSliderSize)/2),0,void 0,e.horizontalSliderSize)}_updateSlider(t,e){this.slider.setWidth(t),this.slider.setLeft(e)}_renderDomNode(t,e){this.domNode.setWidth(t),this.domNode.setHeight(e),this.domNode.setLeft(0),this.domNode.setBottom(0)}onDidScroll(t){return this._shouldRender=this._onElementScrollSize(t.scrollWidth)||this._shouldRender,this._shouldRender=this._onElementScrollPosition(t.scrollLeft)||this._shouldRender,this._shouldRender=this._onElementSize(t.width)||this._shouldRender,this._shouldRender}_pointerDownRelativePosition(t,e){return t}_sliderPointerPosition(t){return t.pageX}_sliderOrthogonalPointerPosition(t){return t.pageY}_updateScrollbarSize(t){this.slider.setHeight(t)}writeScrollPosition(t,e){t.scrollLeft=e}updateOptions(t){this.updateScrollbarSize(t.horizontal===2?0:t.horizontalScrollbarSize),this._scrollbarState.setOppositeScrollbarSize(t.vertical===2?0:t.verticalScrollbarSize),this._visibilityController.setVisibility(t.horizontal),this._scrollByPage=t.scrollByPage}};var Ur=class extends Ut{constructor(t,e,i){let r=t.getScrollDimensions(),n=t.getCurrentScrollPosition();if(super({lazyRender:e.lazyRender,host:i,scrollbarState:new Kt(e.verticalHasArrows?e.arrowSize:0,e.vertical===2?0:e.verticalScrollbarSize,0,r.height,r.scrollHeight,n.scrollTop),visibility:e.vertical,extraScrollbarClassName:"vertical",scrollable:t,scrollByPage:e.scrollByPage}),e.verticalHasArrows)throw new Error("horizontalHasArrows is not supported in xterm.js");this._createSlider(0,Math.floor((e.verticalScrollbarSize-e.verticalSliderSize)/2),e.verticalSliderSize,void 0)}_updateSlider(t,e){this.slider.setHeight(t),this.slider.setTop(e)}_renderDomNode(t,e){this.domNode.setWidth(e),this.domNode.setHeight(t),this.domNode.setRight(0),this.domNode.setTop(0)}onDidScroll(t){return this._shouldRender=this._onElementScrollSize(t.scrollHeight)||this._shouldRender,this._shouldRender=this._onElementScrollPosition(t.scrollTop)||this._shouldRender,this._shouldRender=this._onElementSize(t.height)||this._shouldRender,this._shouldRender}_pointerDownRelativePosition(t,e){return e}_sliderPointerPosition(t){return t.pageY}_sliderOrthogonalPointerPosition(t){return t.pageX}_updateScrollbarSize(t){this.slider.setWidth(t)}writeScrollPosition(t,e){t.scrollTop=e}updateOptions(t){this.updateScrollbarSize(t.vertical===2?0:t.verticalScrollbarSize),this._scrollbarState.setOppositeScrollbarSize(0),this._visibilityController.setVisibility(t.vertical),this._scrollByPage=t.scrollByPage}};var Ma=500,Ko=50,zo=!0,us=class{constructor(t,e,i){this.timestamp=t,this.deltaX=e,this.deltaY=i,this.score=0}},zr=class zr{constructor(){this._capacity=5,this._memory=[],this._front=-1,this._rear=-1}isPhysicalMouseWheel(){if(this._front===-1&&this._rear===-1)return!1;let t=1,e=0,i=1,r=this._rear;do{let n=r===this._front?t:Math.pow(2,-i);if(t-=n,e+=this._memory[r].score*n,r===this._front)break;r=(this._capacity+r-1)%this._capacity,i++}while(!0);return e<=.5}acceptStandardWheelEvent(t){if(Ti){let e=be(t.browserEvent),i=mo(e);this.accept(Date.now(),t.deltaX*i,t.deltaY*i)}else this.accept(Date.now(),t.deltaX,t.deltaY)}accept(t,e,i){let r=null,n=new us(t,e,i);this._front===-1&&this._rear===-1?(this._memory[0]=n,this._front=0,this._rear=0):(r=this._memory[this._rear],this._rear=(this._rear+1)%this._capacity,this._rear===this._front&&(this._front=(this._front+1)%this._capacity),this._memory[this._rear]=n),n.score=this._computeScore(n,r)}_computeScore(t,e){if(Math.abs(t.deltaX)>0&&Math.abs(t.deltaY)>0)return 1;let i=.5;if((!this._isAlmostInt(t.deltaX)||!this._isAlmostInt(t.deltaY))&&(i+=.25),e){let r=Math.abs(t.deltaX),n=Math.abs(t.deltaY),o=Math.abs(e.deltaX),l=Math.abs(e.deltaY),a=Math.max(Math.min(r,o),1),u=Math.max(Math.min(n,l),1),h=Math.max(r,o),c=Math.max(n,l);h%a===0&&c%u===0&&(i-=.5)}return Math.min(Math.max(i,0),1)}_isAlmostInt(t){return Math.abs(Math.round(t)-t)<.01}};zr.INSTANCE=new zr;var hs=zr,ds=class extends lt{constructor(e,i,r){super();this._onScroll=this._register(new v);this.onScroll=this._onScroll.event;this._onWillScroll=this._register(new v);this.onWillScroll=this._onWillScroll.event;this._options=Pa(i),this._scrollable=r,this._register(this._scrollable.onScroll(o=>{this._onWillScroll.fire(o),this._onDidScroll(o),this._onScroll.fire(o)}));let n={onMouseWheel:o=>this._onMouseWheel(o),onDragStart:()=>this._onDragStart(),onDragEnd:()=>this._onDragEnd()};this._verticalScrollbar=this._register(new Ur(this._scrollable,this._options,n)),this._horizontalScrollbar=this._register(new Wr(this._scrollable,this._options,n)),this._domNode=document.createElement("div"),this._domNode.className="xterm-scrollable-element "+this._options.className,this._domNode.setAttribute("role","presentation"),this._domNode.style.position="relative",this._domNode.appendChild(e),this._domNode.appendChild(this._horizontalScrollbar.domNode.domNode),this._domNode.appendChild(this._verticalScrollbar.domNode.domNode),this._options.useShadows?(this._leftShadowDomNode=_t(document.createElement("div")),this._leftShadowDomNode.setClassName("shadow"),this._domNode.appendChild(this._leftShadowDomNode.domNode),this._topShadowDomNode=_t(document.createElement("div")),this._topShadowDomNode.setClassName("shadow"),this._domNode.appendChild(this._topShadowDomNode.domNode),this._topLeftShadowDomNode=_t(document.createElement("div")),this._topLeftShadowDomNode.setClassName("shadow"),this._domNode.appendChild(this._topLeftShadowDomNode.domNode)):(this._leftShadowDomNode=null,this._topShadowDomNode=null,this._topLeftShadowDomNode=null),this._listenOnDomNode=this._options.listenOnDomNode||this._domNode,this._mouseWheelToDispose=[],this._setListeningToMouseWheel(this._options.handleMouseWheel),this.onmouseover(this._listenOnDomNode,o=>this._onMouseOver(o)),this.onmouseleave(this._listenOnDomNode,o=>this._onMouseLeave(o)),this._hideTimeout=this._register(new Ye),this._isDragging=!1,this._mouseIsOver=!1,this._shouldRender=!0,this._revealOnScroll=!0}get options(){return this._options}dispose(){this._mouseWheelToDispose=Ne(this._mouseWheelToDispose),super.dispose()}getDomNode(){return this._domNode}getOverviewRulerLayoutInfo(){return{parent:this._domNode,insertBefore:this._verticalScrollbar.domNode.domNode}}delegateVerticalScrollbarPointerDown(e){this._verticalScrollbar.delegatePointerDown(e)}getScrollDimensions(){return this._scrollable.getScrollDimensions()}setScrollDimensions(e){this._scrollable.setScrollDimensions(e,!1)}updateClassName(e){this._options.className=e,Te&&(this._options.className+=" mac"),this._domNode.className="xterm-scrollable-element "+this._options.className}updateOptions(e){typeof e.handleMouseWheel<"u"&&(this._options.handleMouseWheel=e.handleMouseWheel,this._setListeningToMouseWheel(this._options.handleMouseWheel)),typeof e.mouseWheelScrollSensitivity<"u"&&(this._options.mouseWheelScrollSensitivity=e.mouseWheelScrollSensitivity),typeof e.fastScrollSensitivity<"u"&&(this._options.fastScrollSensitivity=e.fastScrollSensitivity),typeof e.scrollPredominantAxis<"u"&&(this._options.scrollPredominantAxis=e.scrollPredominantAxis),typeof e.horizontal<"u"&&(this._options.horizontal=e.horizontal),typeof e.vertical<"u"&&(this._options.vertical=e.vertical),typeof e.horizontalScrollbarSize<"u"&&(this._options.horizontalScrollbarSize=e.horizontalScrollbarSize),typeof e.verticalScrollbarSize<"u"&&(this._options.verticalScrollbarSize=e.verticalScrollbarSize),typeof e.scrollByPage<"u"&&(this._options.scrollByPage=e.scrollByPage),this._horizontalScrollbar.updateOptions(this._options),this._verticalScrollbar.updateOptions(this._options),this._options.lazyRender||this._render()}setRevealOnScroll(e){this._revealOnScroll=e}delegateScrollFromMouseWheelEvent(e){this._onMouseWheel(new xi(e))}_setListeningToMouseWheel(e){if(this._mouseWheelToDispose.length>0!==e&&(this._mouseWheelToDispose=Ne(this._mouseWheelToDispose),e)){let r=n=>{this._onMouseWheel(new xi(n))};this._mouseWheelToDispose.push(L(this._listenOnDomNode,Y.MOUSE_WHEEL,r,{passive:!1}))}}_onMouseWheel(e){if(e.browserEvent?.defaultPrevented)return;let i=hs.INSTANCE;zo&&i.acceptStandardWheelEvent(e);let r=!1;if(e.deltaY||e.deltaX){let o=e.deltaY*this._options.mouseWheelScrollSensitivity,l=e.deltaX*this._options.mouseWheelScrollSensitivity;this._options.scrollPredominantAxis&&(this._options.scrollYToX&&l+o===0?l=o=0:Math.abs(o)>=Math.abs(l)?l=0:o=0),this._options.flipAxes&&([o,l]=[l,o]);let a=!Te&&e.browserEvent&&e.browserEvent.shiftKey;(this._options.scrollYToX||a)&&!l&&(l=o,o=0),e.browserEvent&&e.browserEvent.altKey&&(l=l*this._options.fastScrollSensitivity,o=o*this._options.fastScrollSensitivity);let u=this._scrollable.getFutureScrollPosition(),h={};if(o){let c=Ko*o,d=u.scrollTop-(c<0?Math.floor(c):Math.ceil(c));this._verticalScrollbar.writeScrollPosition(h,d)}if(l){let c=Ko*l,d=u.scrollLeft-(c<0?Math.floor(c):Math.ceil(c));this._horizontalScrollbar.writeScrollPosition(h,d)}h=this._scrollable.validateScrollPosition(h),(u.scrollLeft!==h.scrollLeft||u.scrollTop!==h.scrollTop)&&(zo&&this._options.mouseWheelSmoothScroll&&i.isPhysicalMouseWheel()?this._scrollable.setScrollPositionSmooth(h):this._scrollable.setScrollPositionNow(h),r=!0)}let n=r;!n&&this._options.alwaysConsumeMouseWheel&&(n=!0),!n&&this._options.consumeMouseWheelIfScrollbarIsNeeded&&(this._verticalScrollbar.isNeeded()||this._horizontalScrollbar.isNeeded())&&(n=!0),n&&(e.preventDefault(),e.stopPropagation())}_onDidScroll(e){this._shouldRender=this._horizontalScrollbar.onDidScroll(e)||this._shouldRender,this._shouldRender=this._verticalScrollbar.onDidScroll(e)||this._shouldRender,this._options.useShadows&&(this._shouldRender=!0),this._revealOnScroll&&this._reveal(),this._options.lazyRender||this._render()}renderNow(){if(!this._options.lazyRender)throw new Error("Please use `lazyRender` together with `renderNow`!");this._render()}_render(){if(this._shouldRender&&(this._shouldRender=!1,this._horizontalScrollbar.render(),this._verticalScrollbar.render(),this._options.useShadows)){let e=this._scrollable.getCurrentScrollPosition(),i=e.scrollTop>0,r=e.scrollLeft>0,n=r?" left":"",o=i?" top":"",l=r||i?" top-left-corner":"";this._leftShadowDomNode.setClassName(`shadow${n}`),this._topShadowDomNode.setClassName(`shadow${o}`),this._topLeftShadowDomNode.setClassName(`shadow${l}${o}${n}`)}}_onDragStart(){this._isDragging=!0,this._reveal()}_onDragEnd(){this._isDragging=!1,this._hide()}_onMouseLeave(e){this._mouseIsOver=!1,this._hide()}_onMouseOver(e){this._mouseIsOver=!0,this._reveal()}_reveal(){this._verticalScrollbar.beginReveal(),this._horizontalScrollbar.beginReveal(),this._scheduleHide()}_hide(){!this._mouseIsOver&&!this._isDragging&&(this._verticalScrollbar.beginHide(),this._horizontalScrollbar.beginHide())}_scheduleHide(){!this._mouseIsOver&&!this._isDragging&&this._hideTimeout.cancelAndSet(()=>this._hide(),Ma)}};var Kr=class extends ds{constructor(t,e,i){super(t,e,i)}setScrollPosition(t){t.reuseAnimation?this._scrollable.setScrollPositionSmooth(t,t.reuseAnimation):this._scrollable.setScrollPositionNow(t)}getScrollPosition(){return this._scrollable.getCurrentScrollPosition()}};function Pa(s){let t={lazyRender:typeof s.lazyRender<"u"?s.lazyRender:!1,className:typeof s.className<"u"?s.className:"",useShadows:typeof s.useShadows<"u"?s.useShadows:!0,handleMouseWheel:typeof s.handleMouseWheel<"u"?s.handleMouseWheel:!0,flipAxes:typeof s.flipAxes<"u"?s.flipAxes:!1,consumeMouseWheelIfScrollbarIsNeeded:typeof s.consumeMouseWheelIfScrollbarIsNeeded<"u"?s.consumeMouseWheelIfScrollbarIsNeeded:!1,alwaysConsumeMouseWheel:typeof s.alwaysConsumeMouseWheel<"u"?s.alwaysConsumeMouseWheel:!1,scrollYToX:typeof s.scrollYToX<"u"?s.scrollYToX:!1,mouseWheelScrollSensitivity:typeof s.mouseWheelScrollSensitivity<"u"?s.mouseWheelScrollSensitivity:1,fastScrollSensitivity:typeof s.fastScrollSensitivity<"u"?s.fastScrollSensitivity:5,scrollPredominantAxis:typeof s.scrollPredominantAxis<"u"?s.scrollPredominantAxis:!0,mouseWheelSmoothScroll:typeof s.mouseWheelSmoothScroll<"u"?s.mouseWheelSmoothScroll:!0,arrowSize:typeof s.arrowSize<"u"?s.arrowSize:11,listenOnDomNode:typeof s.listenOnDomNode<"u"?s.listenOnDomNode:null,horizontal:typeof s.horizontal<"u"?s.horizontal:1,horizontalScrollbarSize:typeof s.horizontalScrollbarSize<"u"?s.horizontalScrollbarSize:10,horizontalSliderSize:typeof s.horizontalSliderSize<"u"?s.horizontalSliderSize:0,horizontalHasArrows:typeof s.horizontalHasArrows<"u"?s.horizontalHasArrows:!1,vertical:typeof s.vertical<"u"?s.vertical:1,verticalScrollbarSize:typeof s.verticalScrollbarSize<"u"?s.verticalScrollbarSize:10,verticalHasArrows:typeof s.verticalHasArrows<"u"?s.verticalHasArrows:!1,verticalSliderSize:typeof s.verticalSliderSize<"u"?s.verticalSliderSize:0,scrollByPage:typeof s.scrollByPage<"u"?s.scrollByPage:!1};return t.horizontalSliderSize=typeof s.horizontalSliderSize<"u"?s.horizontalSliderSize:t.horizontalScrollbarSize,t.verticalSliderSize=typeof s.verticalSliderSize<"u"?s.verticalSliderSize:t.verticalScrollbarSize,Te&&(t.className+=" mac"),t}var zt=class extends D{constructor(e,i,r,n,o,l,a,u){super();this._bufferService=r;this._optionsService=a;this._renderService=u;this._onRequestScrollLines=this._register(new v);this.onRequestScrollLines=this._onRequestScrollLines.event;this._isSyncing=!1;this._isHandlingScroll=!1;this._suppressOnScrollHandler=!1;let h=this._register(new Ri({forceIntegerValues:!1,smoothScrollDuration:this._optionsService.rawOptions.smoothScrollDuration,scheduleAtNextAnimationFrame:c=>mt(n.window,c)}));this._register(this._optionsService.onSpecificOptionChange("smoothScrollDuration",()=>{h.setSmoothScrollDuration(this._optionsService.rawOptions.smoothScrollDuration)})),this._scrollableElement=this._register(new Kr(i,{vertical:1,horizontal:2,useShadows:!1,mouseWheelSmoothScroll:!0,...this._getChangeOptions()},h)),this._register(this._optionsService.onMultipleOptionChange(["scrollSensitivity","fastScrollSensitivity","overviewRuler"],()=>this._scrollableElement.updateOptions(this._getChangeOptions()))),this._register(o.onProtocolChange(c=>{this._scrollableElement.updateOptions({handleMouseWheel:!(c&16)})})),this._scrollableElement.setScrollDimensions({height:0,scrollHeight:0}),this._register($.runAndSubscribe(l.onChangeColors,()=>{this._scrollableElement.getDomNode().style.backgroundColor=l.colors.background.css})),e.appendChild(this._scrollableElement.getDomNode()),this._register(C(()=>this._scrollableElement.getDomNode().remove())),this._styleElement=n.mainDocument.createElement("style"),i.appendChild(this._styleElement),this._register(C(()=>this._styleElement.remove())),this._register($.runAndSubscribe(l.onChangeColors,()=>{this._styleElement.textContent=[".lssh-pty .xterm .xterm-scrollable-element > .scrollbar > .slider {",`  background: ${l.colors.scrollbarSliderBackground.css};`,"}",".lssh-pty .xterm .xterm-scrollable-element > .scrollbar > .slider:hover {",`  background: ${l.colors.scrollbarSliderHoverBackground.css};`,"}",".lssh-pty .xterm .xterm-scrollable-element > .scrollbar > .slider.active {",`  background: ${l.colors.scrollbarSliderActiveBackground.css};`,"}"].join(`
`)})),this._register(this._bufferService.onResize(()=>this.queueSync())),this._register(this._bufferService.buffers.onBufferActivate(()=>{this._latestYDisp=void 0,this.queueSync()})),this._register(this._bufferService.onScroll(()=>this._sync())),this._register(this._scrollableElement.onScroll(c=>this._handleScroll(c)))}scrollLines(e){let i=this._scrollableElement.getScrollPosition();this._scrollableElement.setScrollPosition({reuseAnimation:!0,scrollTop:i.scrollTop+e*this._renderService.dimensions.css.cell.height})}scrollToLine(e,i){i&&(this._latestYDisp=e),this._scrollableElement.setScrollPosition({reuseAnimation:!i,scrollTop:e*this._renderService.dimensions.css.cell.height})}_getChangeOptions(){return{mouseWheelScrollSensitivity:this._optionsService.rawOptions.scrollSensitivity,fastScrollSensitivity:this._optionsService.rawOptions.fastScrollSensitivity,verticalScrollbarSize:this._optionsService.rawOptions.overviewRuler?.width||14}}queueSync(e){e!==void 0&&(this._latestYDisp=e),this._queuedAnimationFrame===void 0&&(this._queuedAnimationFrame=this._renderService.addRefreshCallback(()=>{this._queuedAnimationFrame=void 0,this._sync(this._latestYDisp)}))}_sync(e=this._bufferService.buffer.ydisp){!this._renderService||this._isSyncing||(this._isSyncing=!0,this._suppressOnScrollHandler=!0,this._scrollableElement.setScrollDimensions({height:this._renderService.dimensions.css.canvas.height,scrollHeight:this._renderService.dimensions.css.cell.height*this._bufferService.buffer.lines.length}),this._suppressOnScrollHandler=!1,e!==this._latestYDisp&&this._scrollableElement.setScrollPosition({scrollTop:e*this._renderService.dimensions.css.cell.height}),this._isSyncing=!1)}_handleScroll(e){if(!this._renderService||this._isHandlingScroll||this._suppressOnScrollHandler)return;this._isHandlingScroll=!0;let i=Math.round(e.scrollTop/this._renderService.dimensions.css.cell.height),r=i-this._bufferService.buffer.ydisp;r!==0&&(this._latestYDisp=i,this._onRequestScrollLines.fire(r)),this._isHandlingScroll=!1}};zt=M([S(2,F),S(3,ae),S(4,rr),S(5,Re),S(6,H),S(7,ce)],zt);var Gt=class extends D{constructor(e,i,r,n,o){super();this._screenElement=e;this._bufferService=i;this._coreBrowserService=r;this._decorationService=n;this._renderService=o;this._decorationElements=new Map;this._altBufferIsActive=!1;this._dimensionsChanged=!1;this._container=document.createElement("div"),this._container.classList.add("xterm-decoration-container"),this._screenElement.appendChild(this._container),this._register(this._renderService.onRenderedViewportChange(()=>this._doRefreshDecorations())),this._register(this._renderService.onDimensionsChange(()=>{this._dimensionsChanged=!0,this._queueRefresh()})),this._register(this._coreBrowserService.onDprChange(()=>this._queueRefresh())),this._register(this._bufferService.buffers.onBufferActivate(()=>{this._altBufferIsActive=this._bufferService.buffer===this._bufferService.buffers.alt})),this._register(this._decorationService.onDecorationRegistered(()=>this._queueRefresh())),this._register(this._decorationService.onDecorationRemoved(l=>this._removeDecoration(l))),this._register(C(()=>{this._container.remove(),this._decorationElements.clear()}))}_queueRefresh(){this._animationFrame===void 0&&(this._animationFrame=this._renderService.addRefreshCallback(()=>{this._doRefreshDecorations(),this._animationFrame=void 0}))}_doRefreshDecorations(){for(let e of this._decorationService.decorations)this._renderDecoration(e);this._dimensionsChanged=!1}_renderDecoration(e){this._refreshStyle(e),this._dimensionsChanged&&this._refreshXPosition(e)}_createElement(e){let i=this._coreBrowserService.mainDocument.createElement("div");i.classList.add("xterm-decoration"),i.classList.toggle("xterm-decoration-top-layer",e?.options?.layer==="top"),i.style.width=`${Math.round((e.options.width||1)*this._renderService.dimensions.css.cell.width)}px`,i.style.height=`${(e.options.height||1)*this._renderService.dimensions.css.cell.height}px`,i.style.top=`${(e.marker.line-this._bufferService.buffers.active.ydisp)*this._renderService.dimensions.css.cell.height}px`,i.style.lineHeight=`${this._renderService.dimensions.css.cell.height}px`;let r=e.options.x??0;return r&&r>this._bufferService.cols&&(i.style.display="none"),this._refreshXPosition(e,i),i}_refreshStyle(e){let i=e.marker.line-this._bufferService.buffers.active.ydisp;if(i<0||i>=this._bufferService.rows)e.element&&(e.element.style.display="none",e.onRenderEmitter.fire(e.element));else{let r=this._decorationElements.get(e);r||(r=this._createElement(e),e.element=r,this._decorationElements.set(e,r),this._container.appendChild(r),e.onDispose(()=>{this._decorationElements.delete(e),r.remove()})),r.style.display=this._altBufferIsActive?"none":"block",this._altBufferIsActive||(r.style.width=`${Math.round((e.options.width||1)*this._renderService.dimensions.css.cell.width)}px`,r.style.height=`${(e.options.height||1)*this._renderService.dimensions.css.cell.height}px`,r.style.top=`${i*this._renderService.dimensions.css.cell.height}px`,r.style.lineHeight=`${this._renderService.dimensions.css.cell.height}px`),e.onRenderEmitter.fire(r)}}_refreshXPosition(e,i=e.element){if(!i)return;let r=e.options.x??0;(e.options.anchor||"left")==="right"?i.style.right=r?`${r*this._renderService.dimensions.css.cell.width}px`:"":i.style.left=r?`${r*this._renderService.dimensions.css.cell.width}px`:""}_removeDecoration(e){this._decorationElements.get(e)?.remove(),this._decorationElements.delete(e),e.dispose()}};Gt=M([S(1,F),S(2,ae),S(3,Be),S(4,ce)],Gt);var Gr=class{constructor(){this._zones=[];this._zonePool=[];this._zonePoolIndex=0;this._linePadding={full:0,left:0,center:0,right:0}}get zones(){return this._zonePool.length=Math.min(this._zonePool.length,this._zones.length),this._zones}clear(){this._zones.length=0,this._zonePoolIndex=0}addDecoration(t){if(t.options.overviewRulerOptions){for(let e of this._zones)if(e.color===t.options.overviewRulerOptions.color&&e.position===t.options.overviewRulerOptions.position){if(this._lineIntersectsZone(e,t.marker.line))return;if(this._lineAdjacentToZone(e,t.marker.line,t.options.overviewRulerOptions.position)){this._addLineToZone(e,t.marker.line);return}}if(this._zonePoolIndex<this._zonePool.length){this._zonePool[this._zonePoolIndex].color=t.options.overviewRulerOptions.color,this._zonePool[this._zonePoolIndex].position=t.options.overviewRulerOptions.position,this._zonePool[this._zonePoolIndex].startBufferLine=t.marker.line,this._zonePool[this._zonePoolIndex].endBufferLine=t.marker.line,this._zones.push(this._zonePool[this._zonePoolIndex++]);return}this._zones.push({color:t.options.overviewRulerOptions.color,position:t.options.overviewRulerOptions.position,startBufferLine:t.marker.line,endBufferLine:t.marker.line}),this._zonePool.push(this._zones[this._zones.length-1]),this._zonePoolIndex++}}setPadding(t){this._linePadding=t}_lineIntersectsZone(t,e){return e>=t.startBufferLine&&e<=t.endBufferLine}_lineAdjacentToZone(t,e,i){return e>=t.startBufferLine-this._linePadding[i||"full"]&&e<=t.endBufferLine+this._linePadding[i||"full"]}_addLineToZone(t,e){t.startBufferLine=Math.min(t.startBufferLine,e),t.endBufferLine=Math.max(t.endBufferLine,e)}};var We={full:0,left:0,center:0,right:0},at={full:0,left:0,center:0,right:0},Li={full:0,left:0,center:0,right:0},bt=class extends D{constructor(e,i,r,n,o,l,a,u){super();this._viewportElement=e;this._screenElement=i;this._bufferService=r;this._decorationService=n;this._renderService=o;this._optionsService=l;this._themeService=a;this._coreBrowserService=u;this._colorZoneStore=new Gr;this._shouldUpdateDimensions=!0;this._shouldUpdateAnchor=!0;this._lastKnownBufferLength=0;this._canvas=this._coreBrowserService.mainDocument.createElement("canvas"),this._canvas.classList.add("xterm-decoration-overview-ruler"),this._refreshCanvasDimensions(),this._viewportElement.parentElement?.insertBefore(this._canvas,this._viewportElement),this._register(C(()=>this._canvas?.remove()));let h=this._canvas.getContext("2d");if(h)this._ctx=h;else throw new Error("Ctx cannot be null");this._register(this._decorationService.onDecorationRegistered(()=>this._queueRefresh(void 0,!0))),this._register(this._decorationService.onDecorationRemoved(()=>this._queueRefresh(void 0,!0))),this._register(this._renderService.onRenderedViewportChange(()=>this._queueRefresh())),this._register(this._bufferService.buffers.onBufferActivate(()=>{this._canvas.style.display=this._bufferService.buffer===this._bufferService.buffers.alt?"none":"block"})),this._register(this._bufferService.onScroll(()=>{this._lastKnownBufferLength!==this._bufferService.buffers.normal.lines.length&&(this._refreshDrawHeightConstants(),this._refreshColorZonePadding())})),this._register(this._renderService.onRender(()=>{(!this._containerHeight||this._containerHeight!==this._screenElement.clientHeight)&&(this._queueRefresh(!0),this._containerHeight=this._screenElement.clientHeight)})),this._register(this._coreBrowserService.onDprChange(()=>this._queueRefresh(!0))),this._register(this._optionsService.onSpecificOptionChange("overviewRuler",()=>this._queueRefresh(!0))),this._register(this._themeService.onChangeColors(()=>this._queueRefresh())),this._queueRefresh(!0)}get _width(){return this._optionsService.options.overviewRuler?.width||0}_refreshDrawConstants(){let e=Math.floor((this._canvas.width-1)/3),i=Math.ceil((this._canvas.width-1)/3);at.full=this._canvas.width,at.left=e,at.center=i,at.right=e,this._refreshDrawHeightConstants(),Li.full=1,Li.left=1,Li.center=1+at.left,Li.right=1+at.left+at.center}_refreshDrawHeightConstants(){We.full=Math.round(2*this._coreBrowserService.dpr);let e=this._canvas.height/this._bufferService.buffer.lines.length,i=Math.round(Math.max(Math.min(e,12),6)*this._coreBrowserService.dpr);We.left=i,We.center=i,We.right=i}_refreshColorZonePadding(){this._colorZoneStore.setPadding({full:Math.floor(this._bufferService.buffers.active.lines.length/(this._canvas.height-1)*We.full),left:Math.floor(this._bufferService.buffers.active.lines.length/(this._canvas.height-1)*We.left),center:Math.floor(this._bufferService.buffers.active.lines.length/(this._canvas.height-1)*We.center),right:Math.floor(this._bufferService.buffers.active.lines.length/(this._canvas.height-1)*We.right)}),this._lastKnownBufferLength=this._bufferService.buffers.normal.lines.length}_refreshCanvasDimensions(){this._canvas.style.width=`${this._width}px`,this._canvas.width=Math.round(this._width*this._coreBrowserService.dpr),this._canvas.style.height=`${this._screenElement.clientHeight}px`,this._canvas.height=Math.round(this._screenElement.clientHeight*this._coreBrowserService.dpr),this._refreshDrawConstants(),this._refreshColorZonePadding()}_refreshDecorations(){this._shouldUpdateDimensions&&this._refreshCanvasDimensions(),this._ctx.clearRect(0,0,this._canvas.width,this._canvas.height),this._colorZoneStore.clear();for(let i of this._decorationService.decorations)this._colorZoneStore.addDecoration(i);this._ctx.lineWidth=1,this._renderRulerOutline();let e=this._colorZoneStore.zones;for(let i of e)i.position!=="full"&&this._renderColorZone(i);for(let i of e)i.position==="full"&&this._renderColorZone(i);this._shouldUpdateDimensions=!1,this._shouldUpdateAnchor=!1}_renderRulerOutline(){this._ctx.fillStyle=this._themeService.colors.overviewRulerBorder.css,this._ctx.fillRect(0,0,1,this._canvas.height),this._optionsService.rawOptions.overviewRuler.showTopBorder&&this._ctx.fillRect(1,0,this._canvas.width-1,1),this._optionsService.rawOptions.overviewRuler.showBottomBorder&&this._ctx.fillRect(1,this._canvas.height-1,this._canvas.width-1,this._canvas.height)}_renderColorZone(e){this._ctx.fillStyle=e.color,this._ctx.fillRect(Li[e.position||"full"],Math.round((this._canvas.height-1)*(e.startBufferLine/this._bufferService.buffers.active.lines.length)-We[e.position||"full"]/2),at[e.position||"full"],Math.round((this._canvas.height-1)*((e.endBufferLine-e.startBufferLine)/this._bufferService.buffers.active.lines.length)+We[e.position||"full"]))}_queueRefresh(e,i){this._shouldUpdateDimensions=e||this._shouldUpdateDimensions,this._shouldUpdateAnchor=i||this._shouldUpdateAnchor,this._animationFrame===void 0&&(this._animationFrame=this._coreBrowserService.window.requestAnimationFrame(()=>{this._refreshDecorations(),this._animationFrame=void 0}))}};bt=M([S(2,F),S(3,Be),S(4,ce),S(5,H),S(6,Re),S(7,ae)],bt);var b;(E=>(E.NUL="\0",E.SOH="",E.STX="",E.ETX="",E.EOT="",E.ENQ="",E.ACK="",E.BEL="\x07",E.BS="\b",E.HT="	",E.LF=`
`,E.VT="\v",E.FF="\f",E.CR="\r",E.SO="",E.SI="",E.DLE="",E.DC1="",E.DC2="",E.DC3="",E.DC4="",E.NAK="",E.SYN="",E.ETB="",E.CAN="",E.EM="",E.SUB="",E.ESC="\x1B",E.FS="",E.GS="",E.RS="",E.US="",E.SP=" ",E.DEL="\x7F"))(b||={});var Ai;(g=>(g.PAD="\x80",g.HOP="\x81",g.BPH="\x82",g.NBH="\x83",g.IND="\x84",g.NEL="\x85",g.SSA="\x86",g.ESA="\x87",g.HTS="\x88",g.HTJ="\x89",g.VTS="\x8A",g.PLD="\x8B",g.PLU="\x8C",g.RI="\x8D",g.SS2="\x8E",g.SS3="\x8F",g.DCS="\x90",g.PU1="\x91",g.PU2="\x92",g.STS="\x93",g.CCH="\x94",g.MW="\x95",g.SPA="\x96",g.EPA="\x97",g.SOS="\x98",g.SGCI="\x99",g.SCI="\x9A",g.CSI="\x9B",g.ST="\x9C",g.OSC="\x9D",g.PM="\x9E",g.APC="\x9F"))(Ai||={});var fs;(t=>t.ST=`${b.ESC}\\`)(fs||={});var $t=class{constructor(t,e,i,r,n,o){this._textarea=t;this._compositionView=e;this._bufferService=i;this._optionsService=r;this._coreService=n;this._renderService=o;this._isComposing=!1,this._isSendingComposition=!1,this._compositionPosition={start:0,end:0},this._dataAlreadySent=""}get isComposing(){return this._isComposing}compositionstart(){this._isComposing=!0,this._compositionPosition.start=this._textarea.value.length,this._compositionView.textContent="",this._dataAlreadySent="",this._compositionView.classList.add("active")}compositionupdate(t){this._compositionView.textContent=t.data,this.updateCompositionElements(),setTimeout(()=>{this._compositionPosition.end=this._textarea.value.length},0)}compositionend(){this._finalizeComposition(!0)}keydown(t){if(this._isComposing||this._isSendingComposition){if(t.keyCode===20||t.keyCode===229||t.keyCode===16||t.keyCode===17||t.keyCode===18)return!1;this._finalizeComposition(!1)}return t.keyCode===229?(this._handleAnyTextareaChanges(),!1):!0}_finalizeComposition(t){if(this._compositionView.classList.remove("active"),this._isComposing=!1,t){let e={start:this._compositionPosition.start,end:this._compositionPosition.end};this._isSendingComposition=!0,setTimeout(()=>{if(this._isSendingComposition){this._isSendingComposition=!1;let i;e.start+=this._dataAlreadySent.length,this._isComposing?i=this._textarea.value.substring(e.start,this._compositionPosition.start):i=this._textarea.value.substring(e.start),i.length>0&&this._coreService.triggerDataEvent(i,!0)}},0)}else{this._isSendingComposition=!1;let e=this._textarea.value.substring(this._compositionPosition.start,this._compositionPosition.end);this._coreService.triggerDataEvent(e,!0)}}_handleAnyTextareaChanges(){let t=this._textarea.value;setTimeout(()=>{if(!this._isComposing){let e=this._textarea.value,i=e.replace(t,"");this._dataAlreadySent=i,e.length>t.length?this._coreService.triggerDataEvent(i,!0):e.length<t.length?this._coreService.triggerDataEvent(`${b.DEL}`,!0):e.length===t.length&&e!==t&&this._coreService.triggerDataEvent(e,!0)}},0)}updateCompositionElements(t){if(this._isComposing){if(this._bufferService.buffer.isCursorInViewport){let e=Math.min(this._bufferService.buffer.x,this._bufferService.cols-1),i=this._renderService.dimensions.css.cell.height,r=this._bufferService.buffer.y*this._renderService.dimensions.css.cell.height,n=e*this._renderService.dimensions.css.cell.width;this._compositionView.style.left=n+"px",this._compositionView.style.top=r+"px",this._compositionView.style.height=i+"px",this._compositionView.style.lineHeight=i+"px",this._compositionView.style.fontFamily=this._optionsService.rawOptions.fontFamily,this._compositionView.style.fontSize=this._optionsService.rawOptions.fontSize+"px";let o=this._compositionView.getBoundingClientRect();this._textarea.style.left=n+"px",this._textarea.style.top=r+"px",this._textarea.style.width=Math.max(o.width,1)+"px",this._textarea.style.height=Math.max(o.height,1)+"px",this._textarea.style.lineHeight=o.height+"px"}t||setTimeout(()=>this.updateCompositionElements(!0),0)}}};$t=M([S(2,F),S(3,H),S(4,ge),S(5,ce)],$t);var ue=0,he=0,de=0,J=0,ps={css:"#00000000",rgba:0},j;(i=>{function s(r,n,o,l){return l!==void 0?`#${vt(r)}${vt(n)}${vt(o)}${vt(l)}`:`#${vt(r)}${vt(n)}${vt(o)}`}i.toCss=s;function t(r,n,o,l=255){return(r<<24|n<<16|o<<8|l)>>>0}i.toRgba=t;function e(r,n,o,l){return{css:i.toCss(r,n,o,l),rgba:i.toRgba(r,n,o,l)}}i.toColor=e})(j||={});var U;(l=>{function s(a,u){if(J=(u.rgba&255)/255,J===1)return{css:u.css,rgba:u.rgba};let h=u.rgba>>24&255,c=u.rgba>>16&255,d=u.rgba>>8&255,_=a.rgba>>24&255,p=a.rgba>>16&255,m=a.rgba>>8&255;ue=_+Math.round((h-_)*J),he=p+Math.round((c-p)*J),de=m+Math.round((d-m)*J);let f=j.toCss(ue,he,de),A=j.toRgba(ue,he,de);return{css:f,rgba:A}}l.blend=s;function t(a){return(a.rgba&255)===255}l.isOpaque=t;function e(a,u,h){let c=$r.ensureContrastRatio(a.rgba,u.rgba,h);if(c)return j.toColor(c>>24&255,c>>16&255,c>>8&255)}l.ensureContrastRatio=e;function i(a){let u=(a.rgba|255)>>>0;return[ue,he,de]=$r.toChannels(u),{css:j.toCss(ue,he,de),rgba:u}}l.opaque=i;function r(a,u){return J=Math.round(u*255),[ue,he,de]=$r.toChannels(a.rgba),{css:j.toCss(ue,he,de,J),rgba:j.toRgba(ue,he,de,J)}}l.opacity=r;function n(a,u){return J=a.rgba&255,r(a,J*u/255)}l.multiplyOpacity=n;function o(a){return[a.rgba>>24&255,a.rgba>>16&255,a.rgba>>8&255]}l.toColorRGB=o})(U||={});var z;(i=>{let s,t;try{let r=document.createElement("canvas");r.width=1,r.height=1;let n=r.getContext("2d",{willReadFrequently:!0});n&&(s=n,s.globalCompositeOperation="copy",t=s.createLinearGradient(0,0,1,1))}catch{}function e(r){if(r.match(/#[\da-f]{3,8}/i))switch(r.length){case 4:return ue=parseInt(r.slice(1,2).repeat(2),16),he=parseInt(r.slice(2,3).repeat(2),16),de=parseInt(r.slice(3,4).repeat(2),16),j.toColor(ue,he,de);case 5:return ue=parseInt(r.slice(1,2).repeat(2),16),he=parseInt(r.slice(2,3).repeat(2),16),de=parseInt(r.slice(3,4).repeat(2),16),J=parseInt(r.slice(4,5).repeat(2),16),j.toColor(ue,he,de,J);case 7:return{css:r,rgba:(parseInt(r.slice(1),16)<<8|255)>>>0};case 9:return{css:r,rgba:parseInt(r.slice(1),16)>>>0}}let n=r.match(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*(0|1|\d?\.(\d+))\s*)?\)/);if(n)return ue=parseInt(n[1]),he=parseInt(n[2]),de=parseInt(n[3]),J=Math.round((n[5]===void 0?1:parseFloat(n[5]))*255),j.toColor(ue,he,de,J);if(!s||!t)throw new Error("css.toColor: Unsupported css format");if(s.fillStyle=t,s.fillStyle=r,typeof s.fillStyle!="string")throw new Error("css.toColor: Unsupported css format");if(s.fillRect(0,0,1,1),[ue,he,de,J]=s.getImageData(0,0,1,1).data,J!==255)throw new Error("css.toColor: Unsupported css format");return{rgba:j.toRgba(ue,he,de,J),css:r}}i.toColor=e})(z||={});var ve;(e=>{function s(i){return t(i>>16&255,i>>8&255,i&255)}e.relativeLuminance=s;function t(i,r,n){let o=i/255,l=r/255,a=n/255,u=o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4),h=l<=.03928?l/12.92:Math.pow((l+.055)/1.055,2.4),c=a<=.03928?a/12.92:Math.pow((a+.055)/1.055,2.4);return u*.2126+h*.7152+c*.0722}e.relativeLuminance2=t})(ve||={});var $r;(n=>{function s(o,l){if(J=(l&255)/255,J===1)return l;let a=l>>24&255,u=l>>16&255,h=l>>8&255,c=o>>24&255,d=o>>16&255,_=o>>8&255;return ue=c+Math.round((a-c)*J),he=d+Math.round((u-d)*J),de=_+Math.round((h-_)*J),j.toRgba(ue,he,de)}n.blend=s;function t(o,l,a){let u=ve.relativeLuminance(o>>8),h=ve.relativeLuminance(l>>8);if(Xe(u,h)<a){if(h<u){let p=e(o,l,a),m=Xe(u,ve.relativeLuminance(p>>8));if(m<a){let f=i(o,l,a),A=Xe(u,ve.relativeLuminance(f>>8));return m>A?p:f}return p}let d=i(o,l,a),_=Xe(u,ve.relativeLuminance(d>>8));if(_<a){let p=e(o,l,a),m=Xe(u,ve.relativeLuminance(p>>8));return _>m?d:p}return d}}n.ensureContrastRatio=t;function e(o,l,a){let u=o>>24&255,h=o>>16&255,c=o>>8&255,d=l>>24&255,_=l>>16&255,p=l>>8&255,m=Xe(ve.relativeLuminance2(d,_,p),ve.relativeLuminance2(u,h,c));for(;m<a&&(d>0||_>0||p>0);)d-=Math.max(0,Math.ceil(d*.1)),_-=Math.max(0,Math.ceil(_*.1)),p-=Math.max(0,Math.ceil(p*.1)),m=Xe(ve.relativeLuminance2(d,_,p),ve.relativeLuminance2(u,h,c));return(d<<24|_<<16|p<<8|255)>>>0}n.reduceLuminance=e;function i(o,l,a){let u=o>>24&255,h=o>>16&255,c=o>>8&255,d=l>>24&255,_=l>>16&255,p=l>>8&255,m=Xe(ve.relativeLuminance2(d,_,p),ve.relativeLuminance2(u,h,c));for(;m<a&&(d<255||_<255||p<255);)d=Math.min(255,d+Math.ceil((255-d)*.1)),_=Math.min(255,_+Math.ceil((255-_)*.1)),p=Math.min(255,p+Math.ceil((255-p)*.1)),m=Xe(ve.relativeLuminance2(d,_,p),ve.relativeLuminance2(u,h,c));return(d<<24|_<<16|p<<8|255)>>>0}n.increaseLuminance=i;function r(o){return[o>>24&255,o>>16&255,o>>8&255,o&255]}n.toChannels=r})($r||={});function vt(s){let t=s.toString(16);return t.length<2?"0"+t:t}function Xe(s,t){return s<t?(t+.05)/(s+.05):(s+.05)/(t+.05)}var Vr=class extends De{constructor(e,i,r){super();this.content=0;this.combinedData="";this.fg=e.fg,this.bg=e.bg,this.combinedData=i,this._width=r}isCombined(){return 2097152}getWidth(){return this._width}getChars(){return this.combinedData}getCode(){return 2097151}setFromCharData(e){throw new Error("not implemented")}getAsCharData(){return[this.fg,this.getChars(),this.getWidth(),this.getCode()]}},ct=class{constructor(t){this._bufferService=t;this._characterJoiners=[];this._nextCharacterJoinerId=0;this._workCell=new q}register(t){let e={id:this._nextCharacterJoinerId++,handler:t};return this._characterJoiners.push(e),e.id}deregister(t){for(let e=0;e<this._characterJoiners.length;e++)if(this._characterJoiners[e].id===t)return this._characterJoiners.splice(e,1),!0;return!1}getJoinedCharacters(t){if(this._characterJoiners.length===0)return[];let e=this._bufferService.buffer.lines.get(t);if(!e||e.length===0)return[];let i=[],r=e.translateToString(!0),n=0,o=0,l=0,a=e.getFg(0),u=e.getBg(0);for(let h=0;h<e.getTrimmedLength();h++)if(e.loadCell(h,this._workCell),this._workCell.getWidth()!==0){if(this._workCell.fg!==a||this._workCell.bg!==u){if(h-n>1){let c=this._getJoinedRanges(r,l,o,e,n);for(let d=0;d<c.length;d++)i.push(c[d])}n=h,l=o,a=this._workCell.fg,u=this._workCell.bg}o+=this._workCell.getChars().length||we.length}if(this._bufferService.cols-n>1){let h=this._getJoinedRanges(r,l,o,e,n);for(let c=0;c<h.length;c++)i.push(h[c])}return i}_getJoinedRanges(t,e,i,r,n){let o=t.substring(e,i),l=[];try{l=this._characterJoiners[0].handler(o)}catch(a){console.error(a)}for(let a=1;a<this._characterJoiners.length;a++)try{let u=this._characterJoiners[a].handler(o);for(let h=0;h<u.length;h++)ct._mergeRanges(l,u[h])}catch(u){console.error(u)}return this._stringRangesToCellRanges(l,r,n),l}_stringRangesToCellRanges(t,e,i){let r=0,n=!1,o=0,l=t[r];if(l){for(let a=i;a<this._bufferService.cols;a++){let u=e.getWidth(a),h=e.getString(a).length||we.length;if(u!==0){if(!n&&l[0]<=o&&(l[0]=a,n=!0),l[1]<=o){if(l[1]=a,l=t[++r],!l)break;l[0]<=o?(l[0]=a,n=!0):n=!1}o+=h}}l&&(l[1]=this._bufferService.cols)}}static _mergeRanges(t,e){let i=!1;for(let r=0;r<t.length;r++){let n=t[r];if(i){if(e[1]<=n[0])return t[r-1][1]=e[1],t;if(e[1]<=n[1])return t[r-1][1]=Math.max(e[1],n[1]),t.splice(r,1),t;t.splice(r,1),r--}else{if(e[1]<=n[0])return t.splice(r,0,e),t;if(e[1]<=n[1])return n[0]=Math.min(e[0],n[0]),t;e[0]<n[1]&&(n[0]=Math.min(e[0],n[0]),i=!0);continue}}return i?t[t.length-1][1]=e[1]:t.push(e),t}};ct=M([S(0,F)],ct);function Oa(s){return 57508<=s&&s<=57558}function Ba(s){return 9472<=s&&s<=9631}function $o(s){return Oa(s)||Ba(s)}function Vo(){return{css:{canvas:qr(),cell:qr()},device:{canvas:qr(),cell:qr(),char:{width:0,height:0,left:0,top:0}}}}function qr(){return{width:0,height:0}}var Vt=class{constructor(t,e,i,r,n,o,l){this._document=t;this._characterJoinerService=e;this._optionsService=i;this._coreBrowserService=r;this._coreService=n;this._decorationService=o;this._themeService=l;this._workCell=new q;this._columnSelectMode=!1;this.defaultSpacing=0}handleSelectionChanged(t,e,i){this._selectionStart=t,this._selectionEnd=e,this._columnSelectMode=i}createRow(t,e,i,r,n,o,l,a,u,h,c){let d=[],_=this._characterJoinerService.getJoinedCharacters(e),p=this._themeService.colors,m=t.getNoBgTrimmedLength();i&&m<o+1&&(m=o+1);let f,A=0,R="",O=0,I=0,k=0,P=0,oe=!1,Me=0,Pe=!1,Ke=0,di=0,V=[],Qe=h!==-1&&c!==-1;for(let y=0;y<m;y++){t.loadCell(y,this._workCell);let T=this._workCell.getWidth();if(T===0)continue;let g=!1,w=y>=di,E=y,x=this._workCell;if(_.length>0&&y===_[0][0]&&w){let W=_.shift(),An=this._isCellInSelection(W[0],e);for(O=W[0]+1;O<W[1];O++)w&&=An===this._isCellInSelection(O,e);w&&=!i||o<W[0]||o>=W[1],w?(g=!0,x=new Vr(this._workCell,t.translateToString(!0,W[0],W[1]),W[1]-W[0]),E=W[1]-1,T=x.getWidth()):di=W[1]}let N=this._isCellInSelection(y,e),Z=i&&y===o,te=Qe&&y>=h&&y<=c,Oe=!1;this._decorationService.forEachDecorationAtCell(y,e,void 0,W=>{Oe=!0});let ze=x.getChars()||we;if(ze===" "&&(x.isUnderline()||x.isOverline())&&(ze="\xA0"),Ke=T*a-u.get(ze,x.isBold(),x.isItalic()),!f)f=this._document.createElement("span");else if(A&&(N&&Pe||!N&&!Pe&&x.bg===I)&&(N&&Pe&&p.selectionForeground||x.fg===k)&&x.extended.ext===P&&te===oe&&Ke===Me&&!Z&&!g&&!Oe&&w){x.isInvisible()?R+=we:R+=ze,A++;continue}else A&&(f.textContent=R),f=this._document.createElement("span"),A=0,R="";if(I=x.bg,k=x.fg,P=x.extended.ext,oe=te,Me=Ke,Pe=N,g&&o>=y&&o<=E&&(o=y),!this._coreService.isCursorHidden&&Z&&this._coreService.isCursorInitialized){if(V.push("xterm-cursor"),this._coreBrowserService.isFocused)l&&V.push("xterm-cursor-blink"),V.push(r==="bar"?"xterm-cursor-bar":r==="underline"?"xterm-cursor-underline":"xterm-cursor-block");else if(n)switch(n){case"outline":V.push("xterm-cursor-outline");break;case"block":V.push("xterm-cursor-block");break;case"bar":V.push("xterm-cursor-bar");break;case"underline":V.push("xterm-cursor-underline");break;default:break}}if(x.isBold()&&V.push("xterm-bold"),x.isItalic()&&V.push("xterm-italic"),x.isDim()&&V.push("xterm-dim"),x.isInvisible()?R=we:R=x.getChars()||we,x.isUnderline()&&(V.push(`xterm-underline-${x.extended.underlineStyle}`),R===" "&&(R="\xA0"),!x.isUnderlineColorDefault()))if(x.isUnderlineColorRGB())f.style.textDecorationColor=`rgb(${De.toColorRGB(x.getUnderlineColor()).join(",")})`;else{let W=x.getUnderlineColor();this._optionsService.rawOptions.drawBoldTextInBrightColors&&x.isBold()&&W<8&&(W+=8),f.style.textDecorationColor=p.ansi[W].css}x.isOverline()&&(V.push("xterm-overline"),R===" "&&(R="\xA0")),x.isStrikethrough()&&V.push("xterm-strikethrough"),te&&(f.style.textDecoration="underline");let le=x.getFgColor(),et=x.getFgColorMode(),me=x.getBgColor(),ht=x.getBgColorMode(),fi=!!x.isInverse();if(fi){let W=le;le=me,me=W;let An=et;et=ht,ht=An}let tt,Qi,pi=!1;this._decorationService.forEachDecorationAtCell(y,e,void 0,W=>{W.options.layer!=="top"&&pi||(W.backgroundColorRGB&&(ht=50331648,me=W.backgroundColorRGB.rgba>>8&16777215,tt=W.backgroundColorRGB),W.foregroundColorRGB&&(et=50331648,le=W.foregroundColorRGB.rgba>>8&16777215,Qi=W.foregroundColorRGB),pi=W.options.layer==="top")}),!pi&&N&&(tt=this._coreBrowserService.isFocused?p.selectionBackgroundOpaque:p.selectionInactiveBackgroundOpaque,me=tt.rgba>>8&16777215,ht=50331648,pi=!0,p.selectionForeground&&(et=50331648,le=p.selectionForeground.rgba>>8&16777215,Qi=p.selectionForeground)),pi&&V.push("xterm-decoration-top");let it;switch(ht){case 16777216:case 33554432:it=p.ansi[me],V.push(`xterm-bg-${me}`);break;case 50331648:it=j.toColor(me>>16,me>>8&255,me&255),this._addStyle(f,`background-color:#${qo((me>>>0).toString(16),"0",6)}`);break;case 0:default:fi?(it=p.foreground,V.push(`xterm-bg-${257}`)):it=p.background}switch(tt||x.isDim()&&(tt=U.multiplyOpacity(it,.5)),et){case 16777216:case 33554432:x.isBold()&&le<8&&this._optionsService.rawOptions.drawBoldTextInBrightColors&&(le+=8),this._applyMinimumContrast(f,it,p.ansi[le],x,tt,void 0)||V.push(`xterm-fg-${le}`);break;case 50331648:let W=j.toColor(le>>16&255,le>>8&255,le&255);this._applyMinimumContrast(f,it,W,x,tt,Qi)||this._addStyle(f,`color:#${qo(le.toString(16),"0",6)}`);break;case 0:default:this._applyMinimumContrast(f,it,p.foreground,x,tt,Qi)||fi&&V.push(`xterm-fg-${257}`)}V.length&&(f.className=V.join(" "),V.length=0),!Z&&!g&&!Oe&&w?A++:f.textContent=R,Ke!==this.defaultSpacing&&(f.style.letterSpacing=`${Ke}px`),d.push(f),y=E}return f&&A&&(f.textContent=R),d}_applyMinimumContrast(t,e,i,r,n,o){if(this._optionsService.rawOptions.minimumContrastRatio===1||$o(r.getCode()))return!1;let l=this._getContrastCache(r),a;if(!n&&!o&&(a=l.getColor(e.rgba,i.rgba)),a===void 0){let u=this._optionsService.rawOptions.minimumContrastRatio/(r.isDim()?2:1);a=U.ensureContrastRatio(n||e,o||i,u),l.setColor((n||e).rgba,(o||i).rgba,a??null)}return a?(this._addStyle(t,`color:${a.css}`),!0):!1}_getContrastCache(t){return t.isDim()?this._themeService.colors.halfContrastCache:this._themeService.colors.contrastCache}_addStyle(t,e){t.setAttribute("style",`${t.getAttribute("style")||""}${e};`)}_isCellInSelection(t,e){let i=this._selectionStart,r=this._selectionEnd;return!i||!r?!1:this._columnSelectMode?i[0]<=r[0]?t>=i[0]&&e>=i[1]&&t<r[0]&&e<=r[1]:t<i[0]&&e>=i[1]&&t>=r[0]&&e<=r[1]:e>i[1]&&e<r[1]||i[1]===r[1]&&e===i[1]&&t>=i[0]&&t<r[0]||i[1]<r[1]&&e===r[1]&&t<r[0]||i[1]<r[1]&&e===i[1]&&t>=i[0]}};Vt=M([S(1,or),S(2,H),S(3,ae),S(4,ge),S(5,Be),S(6,Re)],Vt);function qo(s,t,e){for(;s.length<e;)s=t+s;return s}var Yr=class{constructor(t,e){this._flat=new Float32Array(256);this._font="";this._fontSize=0;this._weight="normal";this._weightBold="bold";this._measureElements=[];this._container=t.createElement("div"),this._container.classList.add("xterm-width-cache-measure-container"),this._container.setAttribute("aria-hidden","true"),this._container.style.whiteSpace="pre",this._container.style.fontKerning="none";let i=t.createElement("span");i.classList.add("xterm-char-measure-element");let r=t.createElement("span");r.classList.add("xterm-char-measure-element"),r.style.fontWeight="bold";let n=t.createElement("span");n.classList.add("xterm-char-measure-element"),n.style.fontStyle="italic";let o=t.createElement("span");o.classList.add("xterm-char-measure-element"),o.style.fontWeight="bold",o.style.fontStyle="italic",this._measureElements=[i,r,n,o],this._container.appendChild(i),this._container.appendChild(r),this._container.appendChild(n),this._container.appendChild(o),e.appendChild(this._container),this.clear()}dispose(){this._container.remove(),this._measureElements.length=0,this._holey=void 0}clear(){this._flat.fill(-9999),this._holey=new Map}setFont(t,e,i,r){t===this._font&&e===this._fontSize&&i===this._weight&&r===this._weightBold||(this._font=t,this._fontSize=e,this._weight=i,this._weightBold=r,this._container.style.fontFamily=this._font,this._container.style.fontSize=`${this._fontSize}px`,this._measureElements[0].style.fontWeight=`${i}`,this._measureElements[1].style.fontWeight=`${r}`,this._measureElements[2].style.fontWeight=`${i}`,this._measureElements[3].style.fontWeight=`${r}`,this.clear())}get(t,e,i){let r=0;if(!e&&!i&&t.length===1&&(r=t.charCodeAt(0))<256){if(this._flat[r]!==-9999)return this._flat[r];let l=this._measure(t,0);return l>0&&(this._flat[r]=l),l}let n=t;e&&(n+="B"),i&&(n+="I");let o=this._holey.get(n);if(o===void 0){let l=0;e&&(l|=1),i&&(l|=2),o=this._measure(t,l),o>0&&this._holey.set(n,o)}return o}_measure(t,e){let i=this._measureElements[e];return i.textContent=t.repeat(32),i.offsetWidth/32}};var ms=class{constructor(){this.clear()}clear(){this.hasSelection=!1,this.columnSelectMode=!1,this.viewportStartRow=0,this.viewportEndRow=0,this.viewportCappedStartRow=0,this.viewportCappedEndRow=0,this.startCol=0,this.endCol=0,this.selectionStart=void 0,this.selectionEnd=void 0}update(t,e,i,r=!1){if(this.selectionStart=e,this.selectionEnd=i,!e||!i||e[0]===i[0]&&e[1]===i[1]){this.clear();return}let n=t.buffers.active.ydisp,o=e[1]-n,l=i[1]-n,a=Math.max(o,0),u=Math.min(l,t.rows-1);if(a>=t.rows||u<0){this.clear();return}this.hasSelection=!0,this.columnSelectMode=r,this.viewportStartRow=o,this.viewportEndRow=l,this.viewportCappedStartRow=a,this.viewportCappedEndRow=u,this.startCol=e[0],this.endCol=i[0]}isCellSelected(t,e,i){return this.hasSelection?(i-=t.buffer.active.viewportY,this.columnSelectMode?this.startCol<=this.endCol?e>=this.startCol&&i>=this.viewportCappedStartRow&&e<this.endCol&&i<=this.viewportCappedEndRow:e<this.startCol&&i>=this.viewportCappedStartRow&&e>=this.endCol&&i<=this.viewportCappedEndRow:i>this.viewportStartRow&&i<this.viewportEndRow||this.viewportStartRow===this.viewportEndRow&&i===this.viewportStartRow&&e>=this.startCol&&e<this.endCol||this.viewportStartRow<this.viewportEndRow&&i===this.viewportEndRow&&e<this.endCol||this.viewportStartRow<this.viewportEndRow&&i===this.viewportStartRow&&e>=this.startCol):!1}};function Yo(){return new ms}var _s="lssh-xterm-dom-renderer-owner-",Le="xterm-rows",jr="xterm-fg-",jo="xterm-bg-",ki="xterm-focus",Xr="xterm-selection",Na=1,Yt=class extends D{constructor(e,i,r,n,o,l,a,u,h,c,d,_,p,m){super();this._terminal=e;this._document=i;this._element=r;this._screenElement=n;this._viewportElement=o;this._helperContainer=l;this._linkifier2=a;this._charSizeService=h;this._optionsService=c;this._bufferService=d;this._coreService=_;this._coreBrowserService=p;this._themeService=m;this._terminalClass=Na++;this._rowElements=[];this._selectionRenderModel=Yo();this.onRequestRedraw=this._register(new v).event;this._rowContainer=this._document.createElement("div"),this._rowContainer.classList.add(Le),this._rowContainer.style.lineHeight="normal",this._rowContainer.setAttribute("aria-hidden","true"),this._refreshRowElements(this._bufferService.cols,this._bufferService.rows),this._selectionContainer=this._document.createElement("div"),this._selectionContainer.classList.add(Xr),this._selectionContainer.setAttribute("aria-hidden","true"),this.dimensions=Vo(),this._updateDimensions(),this._register(this._optionsService.onOptionChange(()=>this._handleOptionsChanged())),this._register(this._themeService.onChangeColors(f=>this._injectCss(f))),this._injectCss(this._themeService.colors),this._rowFactory=u.createInstance(Vt,document),this._element.classList.add(_s+this._terminalClass),this._screenElement.appendChild(this._rowContainer),this._screenElement.appendChild(this._selectionContainer),this._register(this._linkifier2.onShowLinkUnderline(f=>this._handleLinkHover(f))),this._register(this._linkifier2.onHideLinkUnderline(f=>this._handleLinkLeave(f))),this._register(C(()=>{this._element.classList.remove(_s+this._terminalClass),this._rowContainer.remove(),this._selectionContainer.remove(),this._widthCache.dispose(),this._themeStyleElement.remove(),this._dimensionsStyleElement.remove()})),this._widthCache=new Yr(this._document,this._helperContainer),this._widthCache.setFont(this._optionsService.rawOptions.fontFamily,this._optionsService.rawOptions.fontSize,this._optionsService.rawOptions.fontWeight,this._optionsService.rawOptions.fontWeightBold),this._setDefaultSpacing()}_updateDimensions(){let e=this._coreBrowserService.dpr;this.dimensions.device.char.width=this._charSizeService.width*e,this.dimensions.device.char.height=Math.ceil(this._charSizeService.height*e),this.dimensions.device.cell.width=this.dimensions.device.char.width+Math.round(this._optionsService.rawOptions.letterSpacing),this.dimensions.device.cell.height=Math.floor(this.dimensions.device.char.height*this._optionsService.rawOptions.lineHeight),this.dimensions.device.char.left=0,this.dimensions.device.char.top=0,this.dimensions.device.canvas.width=this.dimensions.device.cell.width*this._bufferService.cols,this.dimensions.device.canvas.height=this.dimensions.device.cell.height*this._bufferService.rows,this.dimensions.css.canvas.width=Math.round(this.dimensions.device.canvas.width/e),this.dimensions.css.canvas.height=Math.round(this.dimensions.device.canvas.height/e),this.dimensions.css.cell.width=this.dimensions.css.canvas.width/this._bufferService.cols,this.dimensions.css.cell.height=this.dimensions.css.canvas.height/this._bufferService.rows;for(let r of this._rowElements)r.style.width=`${this.dimensions.css.canvas.width}px`,r.style.height=`${this.dimensions.css.cell.height}px`,r.style.lineHeight=`${this.dimensions.css.cell.height}px`,r.style.overflow="hidden";this._dimensionsStyleElement||(this._dimensionsStyleElement=this._document.createElement("style"),this._screenElement.appendChild(this._dimensionsStyleElement));let i=`${this._terminalSelector} .${Le} span { display: inline-block; height: 100%; vertical-align: top;}`;this._dimensionsStyleElement.textContent=i,this._selectionContainer.style.height=this._viewportElement.style.height,this._screenElement.style.width=`${this.dimensions.css.canvas.width}px`,this._screenElement.style.height=`${this.dimensions.css.canvas.height}px`}_injectCss(e){this._themeStyleElement||(this._themeStyleElement=this._document.createElement("style"),this._screenElement.appendChild(this._themeStyleElement));let i=`${this._terminalSelector} .${Le} { pointer-events: none; color: ${e.foreground.css}; font-family: ${this._optionsService.rawOptions.fontFamily}; font-size: ${this._optionsService.rawOptions.fontSize}px; font-kerning: none; white-space: pre}`;i+=`${this._terminalSelector} .${Le} .xterm-dim { color: ${U.multiplyOpacity(e.foreground,.5).css};}`,i+=`${this._terminalSelector} span:not(.xterm-bold) { font-weight: ${this._optionsService.rawOptions.fontWeight};}${this._terminalSelector} span.xterm-bold { font-weight: ${this._optionsService.rawOptions.fontWeightBold};}${this._terminalSelector} span.xterm-italic { font-style: italic;}`;let r=`lssh_blink_underline_${this._terminalClass}`,n=`lssh_blink_bar_${this._terminalClass}`,o=`lssh_blink_block_${this._terminalClass}`;i+=`@keyframes ${r} { 50% {  border-bottom-style: hidden; }}`,i+=`@keyframes ${n} { 50% {  box-shadow: none; }}`,i+=`@keyframes ${o} { 0% {  background-color: ${e.cursor.css};  color: ${e.cursorAccent.css}; } 50% {  background-color: inherit;  color: ${e.cursor.css}; }}`,i+=`${this._terminalSelector} .${Le}.${ki} .xterm-cursor.xterm-cursor-blink.xterm-cursor-underline { animation: ${r} 1s step-end infinite;}${this._terminalSelector} .${Le}.${ki} .xterm-cursor.xterm-cursor-blink.xterm-cursor-bar { animation: ${n} 1s step-end infinite;}${this._terminalSelector} .${Le}.${ki} .xterm-cursor.xterm-cursor-blink.xterm-cursor-block { animation: ${o} 1s step-end infinite;}${this._terminalSelector} .${Le} .xterm-cursor.xterm-cursor-block { background-color: ${e.cursor.css}; color: ${e.cursorAccent.css};}${this._terminalSelector} .${Le} .xterm-cursor.xterm-cursor-block:not(.xterm-cursor-blink) { background-color: ${e.cursor.css} !important; color: ${e.cursorAccent.css} !important;}${this._terminalSelector} .${Le} .xterm-cursor.xterm-cursor-outline { outline: 1px solid ${e.cursor.css}; outline-offset: -1px;}${this._terminalSelector} .${Le} .xterm-cursor.xterm-cursor-bar { box-shadow: ${this._optionsService.rawOptions.cursorWidth}px 0 0 ${e.cursor.css} inset;}${this._terminalSelector} .${Le} .xterm-cursor.xterm-cursor-underline { border-bottom: 1px ${e.cursor.css}; border-bottom-style: solid; height: calc(100% - 1px);}`,i+=`${this._terminalSelector} .${Xr} { position: absolute; top: 0; left: 0; z-index: 1; pointer-events: none;}${this._terminalSelector}.focus .${Xr} div { position: absolute; background-color: ${e.selectionBackgroundOpaque.css};}${this._terminalSelector} .${Xr} div { position: absolute; background-color: ${e.selectionInactiveBackgroundOpaque.css};}`;for(let[l,a]of e.ansi.entries())i+=`${this._terminalSelector} .${jr}${l} { color: ${a.css}; }${this._terminalSelector} .${jr}${l}.xterm-dim { color: ${U.multiplyOpacity(a,.5).css}; }${this._terminalSelector} .${jo}${l} { background-color: ${a.css}; }`;i+=`${this._terminalSelector} .${jr}${257} { color: ${U.opaque(e.background).css}; }${this._terminalSelector} .${jr}${257}.xterm-dim { color: ${U.multiplyOpacity(U.opaque(e.background),.5).css}; }${this._terminalSelector} .${jo}${257} { background-color: ${e.foreground.css}; }`,this._themeStyleElement.textContent=i}_setDefaultSpacing(){let e=this.dimensions.css.cell.width-this._widthCache.get("W",!1,!1);this._rowContainer.style.letterSpacing=`${e}px`,this._rowFactory.defaultSpacing=e}handleDevicePixelRatioChange(){this._updateDimensions(),this._widthCache.clear(),this._setDefaultSpacing()}_refreshRowElements(e,i){for(let r=this._rowElements.length;r<=i;r++){let n=this._document.createElement("div");this._rowContainer.appendChild(n),this._rowElements.push(n)}for(;this._rowElements.length>i;)this._rowContainer.removeChild(this._rowElements.pop())}handleResize(e,i){this._refreshRowElements(e,i),this._updateDimensions(),this.handleSelectionChanged(this._selectionRenderModel.selectionStart,this._selectionRenderModel.selectionEnd,this._selectionRenderModel.columnSelectMode)}handleCharSizeChanged(){this._updateDimensions(),this._widthCache.clear(),this._setDefaultSpacing()}handleBlur(){this._rowContainer.classList.remove(ki),this.renderRows(0,this._bufferService.rows-1)}handleFocus(){this._rowContainer.classList.add(ki),this.renderRows(this._bufferService.buffer.y,this._bufferService.buffer.y)}handleSelectionChanged(e,i,r){if(this._selectionContainer.replaceChildren(),this._rowFactory.handleSelectionChanged(e,i,r),this.renderRows(0,this._bufferService.rows-1),!e||!i||(this._selectionRenderModel.update(this._terminal,e,i,r),!this._selectionRenderModel.hasSelection))return;let n=this._selectionRenderModel.viewportStartRow,o=this._selectionRenderModel.viewportEndRow,l=this._selectionRenderModel.viewportCappedStartRow,a=this._selectionRenderModel.viewportCappedEndRow,u=this._document.createDocumentFragment();if(r){let h=e[0]>i[0];u.appendChild(this._createSelectionElement(l,h?i[0]:e[0],h?e[0]:i[0],a-l+1))}else{let h=n===l?e[0]:0,c=l===o?i[0]:this._bufferService.cols;u.appendChild(this._createSelectionElement(l,h,c));let d=a-l-1;if(u.appendChild(this._createSelectionElement(l+1,0,this._bufferService.cols,d)),l!==a){let _=o===a?i[0]:this._bufferService.cols;u.appendChild(this._createSelectionElement(a,0,_))}}this._selectionContainer.appendChild(u)}_createSelectionElement(e,i,r,n=1){let o=this._document.createElement("div"),l=i*this.dimensions.css.cell.width,a=this.dimensions.css.cell.width*(r-i);return l+a>this.dimensions.css.canvas.width&&(a=this.dimensions.css.canvas.width-l),o.style.height=`${n*this.dimensions.css.cell.height}px`,o.style.top=`${e*this.dimensions.css.cell.height}px`,o.style.left=`${l}px`,o.style.width=`${a}px`,o}handleCursorMove(){}_handleOptionsChanged(){this._updateDimensions(),this._injectCss(this._themeService.colors),this._widthCache.setFont(this._optionsService.rawOptions.fontFamily,this._optionsService.rawOptions.fontSize,this._optionsService.rawOptions.fontWeight,this._optionsService.rawOptions.fontWeightBold),this._setDefaultSpacing()}clear(){for(let e of this._rowElements)e.replaceChildren()}renderRows(e,i){let r=this._bufferService.buffer,n=r.ybase+r.y,o=Math.min(r.x,this._bufferService.cols-1),l=this._coreService.decPrivateModes.cursorBlink??this._optionsService.rawOptions.cursorBlink,a=this._coreService.decPrivateModes.cursorStyle??this._optionsService.rawOptions.cursorStyle,u=this._optionsService.rawOptions.cursorInactiveStyle;for(let h=e;h<=i;h++){let c=h+r.ydisp,d=this._rowElements[h],_=r.lines.get(c);if(!d||!_)break;d.replaceChildren(...this._rowFactory.createRow(_,c,c===n,a,u,o,l,this.dimensions.css.cell.width,this._widthCache,-1,-1))}}get _terminalSelector(){return`.lssh-pty .${_s}${this._terminalClass}`}_handleLinkHover(e){this._setCellUnderline(e.x1,e.x2,e.y1,e.y2,e.cols,!0)}_handleLinkLeave(e){this._setCellUnderline(e.x1,e.x2,e.y1,e.y2,e.cols,!1)}_setCellUnderline(e,i,r,n,o,l){r<0&&(e=0),n<0&&(i=0);let a=this._bufferService.rows-1;r=Math.max(Math.min(r,a),0),n=Math.max(Math.min(n,a),0),o=Math.min(o,this._bufferService.cols);let u=this._bufferService.buffer,h=u.ybase+u.y,c=Math.min(u.x,o-1),d=this._optionsService.rawOptions.cursorBlink,_=this._optionsService.rawOptions.cursorStyle,p=this._optionsService.rawOptions.cursorInactiveStyle;for(let m=r;m<=n;++m){let f=m+u.ydisp,A=this._rowElements[m],R=u.lines.get(f);if(!A||!R)break;A.replaceChildren(...this._rowFactory.createRow(R,f,f===h,_,p,c,d,this.dimensions.css.cell.width,this._widthCache,l?m===r?e:0:-1,l?(m===n?i:o)-1:-1))}}};Yt=M([S(7,xt),S(8,nt),S(9,H),S(10,F),S(11,ge),S(12,ae),S(13,Re)],Yt);var jt=class extends D{constructor(e,i,r){super();this._optionsService=r;this.width=0;this.height=0;this._onCharSizeChange=this._register(new v);this.onCharSizeChange=this._onCharSizeChange.event;try{this._measureStrategy=this._register(new vs(this._optionsService))}catch{this._measureStrategy=this._register(new bs(e,i,this._optionsService))}this._register(this._optionsService.onMultipleOptionChange(["fontFamily","fontSize"],()=>this.measure()))}get hasValidSize(){return this.width>0&&this.height>0}measure(){let e=this._measureStrategy.measure();(e.width!==this.width||e.height!==this.height)&&(this.width=e.width,this.height=e.height,this._onCharSizeChange.fire())}};jt=M([S(2,H)],jt);var Zr=class extends D{constructor(){super(...arguments);this._result={width:0,height:0}}_validateAndSet(e,i){e!==void 0&&e>0&&i!==void 0&&i>0&&(this._result.width=e,this._result.height=i)}},bs=class extends Zr{constructor(e,i,r){super();this._document=e;this._parentElement=i;this._optionsService=r;this._measureElement=this._document.createElement("span"),this._measureElement.classList.add("xterm-char-measure-element"),this._measureElement.textContent="W".repeat(32),this._measureElement.setAttribute("aria-hidden","true"),this._measureElement.style.whiteSpace="pre",this._measureElement.style.fontKerning="none",this._parentElement.appendChild(this._measureElement)}measure(){return this._measureElement.style.fontFamily=this._optionsService.rawOptions.fontFamily,this._measureElement.style.fontSize=`${this._optionsService.rawOptions.fontSize}px`,this._validateAndSet(Number(this._measureElement.offsetWidth)/32,Number(this._measureElement.offsetHeight)),this._result}},vs=class extends Zr{constructor(e){super();this._optionsService=e;this._canvas=new OffscreenCanvas(100,100),this._ctx=this._canvas.getContext("2d");let i=this._ctx.measureText("W");if(!("width"in i&&"fontBoundingBoxAscent"in i&&"fontBoundingBoxDescent"in i))throw new Error("Required font metrics not supported")}measure(){this._ctx.font=`${this._optionsService.rawOptions.fontSize}px ${this._optionsService.rawOptions.fontFamily}`;let e=this._ctx.measureText("W");return this._validateAndSet(e.width,e.fontBoundingBoxAscent+e.fontBoundingBoxDescent),this._result}};var Jr=class extends D{constructor(e,i,r){super();this._textarea=e;this._window=i;this.mainDocument=r;this._isFocused=!1;this._cachedIsFocused=void 0;this._screenDprMonitor=this._register(new gs(this._window));this._onDprChange=this._register(new v);this.onDprChange=this._onDprChange.event;this._onWindowChange=this._register(new v);this.onWindowChange=this._onWindowChange.event;this._register(this.onWindowChange(n=>this._screenDprMonitor.setWindow(n))),this._register($.forward(this._screenDprMonitor.onDprChange,this._onDprChange)),this._register(L(this._textarea,"focus",()=>this._isFocused=!0)),this._register(L(this._textarea,"blur",()=>this._isFocused=!1))}get window(){return this._window}set window(e){this._window!==e&&(this._window=e,this._onWindowChange.fire(this._window))}get dpr(){return this.window.devicePixelRatio}get isFocused(){return this._cachedIsFocused===void 0&&(this._cachedIsFocused=this._isFocused&&this._textarea.ownerDocument.hasFocus(),queueMicrotask(()=>this._cachedIsFocused=void 0)),this._cachedIsFocused}},gs=class extends D{constructor(e){super();this._parentWindow=e;this._windowResizeListener=this._register(new ye);this._onDprChange=this._register(new v);this.onDprChange=this._onDprChange.event;this._outerListener=()=>this._setDprAndFireIfDiffers(),this._currentDevicePixelRatio=this._parentWindow.devicePixelRatio,this._updateDpr(),this._setWindowResizeListener(),this._register(C(()=>this.clearListener()))}setWindow(e){this._parentWindow=e,this._setWindowResizeListener(),this._setDprAndFireIfDiffers()}_setWindowResizeListener(){this._windowResizeListener.value=L(this._parentWindow,"resize",()=>this._setDprAndFireIfDiffers())}_setDprAndFireIfDiffers(){this._parentWindow.devicePixelRatio!==this._currentDevicePixelRatio&&this._onDprChange.fire(this._parentWindow.devicePixelRatio),this._updateDpr()}_updateDpr(){this._outerListener&&(this._resolutionMediaMatchList?.removeListener(this._outerListener),this._currentDevicePixelRatio=this._parentWindow.devicePixelRatio,this._resolutionMediaMatchList=this._parentWindow.matchMedia(`screen and (resolution: ${this._parentWindow.devicePixelRatio}dppx)`),this._resolutionMediaMatchList.addListener(this._outerListener))}clearListener(){!this._resolutionMediaMatchList||!this._outerListener||(this._resolutionMediaMatchList.removeListener(this._outerListener),this._resolutionMediaMatchList=void 0,this._outerListener=void 0)}};var Qr=class extends D{constructor(){super();this.linkProviders=[];this._register(C(()=>this.linkProviders.length=0))}registerLinkProvider(e){return this.linkProviders.push(e),{dispose:()=>{let i=this.linkProviders.indexOf(e);i!==-1&&this.linkProviders.splice(i,1)}}}};function Ci(s,t,e){let i=e.getBoundingClientRect(),r=s.getComputedStyle(e),n=parseInt(r.getPropertyValue("padding-left")),o=parseInt(r.getPropertyValue("padding-top"));return[t.clientX-i.left-n,t.clientY-i.top-o]}function Xo(s,t,e,i,r,n,o,l,a){if(!n)return;let u=Ci(s,t,e);if(u)return u[0]=Math.ceil((u[0]+(a?o/2:0))/o),u[1]=Math.ceil(u[1]/l),u[0]=Math.min(Math.max(u[0],1),i+(a?1:0)),u[1]=Math.min(Math.max(u[1],1),r),u}var Xt=class{constructor(t,e){this._renderService=t;this._charSizeService=e}getCoords(t,e,i,r,n){return Xo(window,t,e,i,r,this._charSizeService.hasValidSize,this._renderService.dimensions.css.cell.width,this._renderService.dimensions.css.cell.height,n)}getMouseReportCoords(t,e){let i=Ci(window,t,e);if(this._charSizeService.hasValidSize)return i[0]=Math.min(Math.max(i[0],0),this._renderService.dimensions.css.canvas.width-1),i[1]=Math.min(Math.max(i[1],0),this._renderService.dimensions.css.canvas.height-1),{col:Math.floor(i[0]/this._renderService.dimensions.css.cell.width),row:Math.floor(i[1]/this._renderService.dimensions.css.cell.height),x:Math.floor(i[0]),y:Math.floor(i[1])}}};Xt=M([S(0,ce),S(1,nt)],Xt);var en=class{constructor(t,e){this._renderCallback=t;this._coreBrowserService=e;this._refreshCallbacks=[]}dispose(){this._animationFrame&&(this._coreBrowserService.window.cancelAnimationFrame(this._animationFrame),this._animationFrame=void 0)}addRefreshCallback(t){return this._refreshCallbacks.push(t),this._animationFrame||(this._animationFrame=this._coreBrowserService.window.requestAnimationFrame(()=>this._innerRefresh())),this._animationFrame}refresh(t,e,i){this._rowCount=i,t=t!==void 0?t:0,e=e!==void 0?e:this._rowCount-1,this._rowStart=this._rowStart!==void 0?Math.min(this._rowStart,t):t,this._rowEnd=this._rowEnd!==void 0?Math.max(this._rowEnd,e):e,!this._animationFrame&&(this._animationFrame=this._coreBrowserService.window.requestAnimationFrame(()=>this._innerRefresh()))}_innerRefresh(){if(this._animationFrame=void 0,this._rowStart===void 0||this._rowEnd===void 0||this._rowCount===void 0){this._runRefreshCallbacks();return}let t=Math.max(this._rowStart,0),e=Math.min(this._rowEnd,this._rowCount-1);this._rowStart=void 0,this._rowEnd=void 0,this._renderCallback(t,e),this._runRefreshCallbacks()}_runRefreshCallbacks(){for(let t of this._refreshCallbacks)t(0);this._refreshCallbacks=[]}};var tn={};Ll(tn,{getSafariVersion:()=>Ha,isChromeOS:()=>Ts,isFirefox:()=>Ss,isIpad:()=>Wa,isIphone:()=>Ua,isLegacyEdge:()=>Fa,isLinux:()=>Bi,isMac:()=>Zt,isNode:()=>Mi,isSafari:()=>Zo,isWindows:()=>Es});var Mi=!1,Pi=Mi?"node":navigator.userAgent,Oi=Mi?"node":navigator.platform,Ss=Pi.includes("Firefox"),Fa=Pi.includes("Edge"),Zo=/^((?!chrome|android).)*safari/i.test(Pi);function Ha(){if(!Zo)return 0;let s=Pi.match(/Version\/(\d+)/);return s===null||s.length<2?0:parseInt(s[1])}var Zt=["Macintosh","MacIntel","MacPPC","Mac68K"].includes(Oi),Wa=Oi==="iPad",Ua=Oi==="iPhone",Es=["Windows","Win16","Win32","WinCE"].includes(Oi),Bi=Oi.indexOf("Linux")>=0,Ts=/\bCrOS\b/.test(Pi);var rn=class{constructor(){this._tasks=[];this._i=0}enqueue(t){this._tasks.push(t),this._start()}flush(){for(;this._i<this._tasks.length;)this._tasks[this._i]()||this._i++;this.clear()}clear(){this._idleCallback&&(this._cancelCallback(this._idleCallback),this._idleCallback=void 0),this._i=0,this._tasks.length=0}_start(){this._idleCallback||(this._idleCallback=this._requestCallback(this._process.bind(this)))}_process(t){this._idleCallback=void 0;let e=0,i=0,r=t.timeRemaining(),n=0;for(;this._i<this._tasks.length;){if(e=performance.now(),this._tasks[this._i]()||this._i++,e=Math.max(1,performance.now()-e),i=Math.max(e,i),n=t.timeRemaining(),i*1.5>n){r-e<-20&&console.warn(`task queue exceeded allotted deadline by ${Math.abs(Math.round(r-e))}ms`),this._start();return}r=n}this.clear()}},Is=class extends rn{_requestCallback(t){return setTimeout(()=>t(this._createDeadline(16)))}_cancelCallback(t){clearTimeout(t)}_createDeadline(t){let e=performance.now()+t;return{timeRemaining:()=>Math.max(0,e-performance.now())}}},ys=class extends rn{_requestCallback(t){return requestIdleCallback(t)}_cancelCallback(t){cancelIdleCallback(t)}},Jt=!Mi&&"requestIdleCallback"in window?ys:Is,nn=class{constructor(){this._queue=new Jt}set(t){this._queue.clear(),this._queue.enqueue(t)}flush(){this._queue.flush()}};var Qt=class extends D{constructor(e,i,r,n,o,l,a,u,h){super();this._rowCount=e;this._optionsService=r;this._charSizeService=n;this._coreService=o;this._coreBrowserService=u;this._renderer=this._register(new ye);this._pausedResizeTask=new nn;this._observerDisposable=this._register(new ye);this._isPaused=!1;this._needsFullRefresh=!1;this._isNextRenderRedrawOnly=!0;this._needsSelectionRefresh=!1;this._canvasWidth=0;this._canvasHeight=0;this._selectionState={start:void 0,end:void 0,columnSelectMode:!1};this._onDimensionsChange=this._register(new v);this.onDimensionsChange=this._onDimensionsChange.event;this._onRenderedViewportChange=this._register(new v);this.onRenderedViewportChange=this._onRenderedViewportChange.event;this._onRender=this._register(new v);this.onRender=this._onRender.event;this._onRefreshRequest=this._register(new v);this.onRefreshRequest=this._onRefreshRequest.event;this._renderDebouncer=new en((c,d)=>this._renderRows(c,d),this._coreBrowserService),this._register(this._renderDebouncer),this._syncOutputHandler=new xs(this._coreBrowserService,this._coreService,()=>this._fullRefresh()),this._register(C(()=>this._syncOutputHandler.dispose())),this._register(this._coreBrowserService.onDprChange(()=>this.handleDevicePixelRatioChange())),this._register(a.onResize(()=>this._fullRefresh())),this._register(a.buffers.onBufferActivate(()=>this._renderer.value?.clear())),this._register(this._optionsService.onOptionChange(()=>this._handleOptionsChanged())),this._register(this._charSizeService.onCharSizeChange(()=>this.handleCharSizeChanged())),this._register(l.onDecorationRegistered(()=>this._fullRefresh())),this._register(l.onDecorationRemoved(()=>this._fullRefresh())),this._register(this._optionsService.onMultipleOptionChange(["customGlyphs","drawBoldTextInBrightColors","letterSpacing","lineHeight","fontFamily","fontSize","fontWeight","fontWeightBold","minimumContrastRatio","rescaleOverlappingGlyphs"],()=>{this.clear(),this.handleResize(a.cols,a.rows),this._fullRefresh()})),this._register(this._optionsService.onMultipleOptionChange(["cursorBlink","cursorStyle"],()=>this.refreshRows(a.buffer.y,a.buffer.y,!0))),this._register(h.onChangeColors(()=>this._fullRefresh())),this._registerIntersectionObserver(this._coreBrowserService.window,i),this._register(this._coreBrowserService.onWindowChange(c=>this._registerIntersectionObserver(c,i)))}get dimensions(){return this._renderer.value.dimensions}_registerIntersectionObserver(e,i){if("IntersectionObserver"in e){let r=new e.IntersectionObserver(n=>this._handleIntersectionChange(n[n.length-1]),{threshold:0});r.observe(i),this._observerDisposable.value=C(()=>r.disconnect())}}_handleIntersectionChange(e){this._isPaused=e.isIntersecting===void 0?e.intersectionRatio===0:!e.isIntersecting,!this._isPaused&&!this._charSizeService.hasValidSize&&this._charSizeService.measure(),!this._isPaused&&this._needsFullRefresh&&(this._pausedResizeTask.flush(),this.refreshRows(0,this._rowCount-1),this._needsFullRefresh=!1)}refreshRows(e,i,r=!1){if(this._isPaused){this._needsFullRefresh=!0;return}if(this._coreService.decPrivateModes.synchronizedOutput){this._syncOutputHandler.bufferRows(e,i);return}let n=this._syncOutputHandler.flush();n&&(e=Math.min(e,n.start),i=Math.max(i,n.end)),r||(this._isNextRenderRedrawOnly=!1),this._renderDebouncer.refresh(e,i,this._rowCount)}_renderRows(e,i){if(this._renderer.value){if(this._coreService.decPrivateModes.synchronizedOutput){this._syncOutputHandler.bufferRows(e,i);return}e=Math.min(e,this._rowCount-1),i=Math.min(i,this._rowCount-1),this._renderer.value.renderRows(e,i),this._needsSelectionRefresh&&(this._renderer.value.handleSelectionChanged(this._selectionState.start,this._selectionState.end,this._selectionState.columnSelectMode),this._needsSelectionRefresh=!1),this._isNextRenderRedrawOnly||this._onRenderedViewportChange.fire({start:e,end:i}),this._onRender.fire({start:e,end:i}),this._isNextRenderRedrawOnly=!0}}resize(e,i){this._rowCount=i,this._fireOnCanvasResize()}_handleOptionsChanged(){this._renderer.value&&(this.refreshRows(0,this._rowCount-1),this._fireOnCanvasResize())}_fireOnCanvasResize(){this._renderer.value&&(this._renderer.value.dimensions.css.canvas.width===this._canvasWidth&&this._renderer.value.dimensions.css.canvas.height===this._canvasHeight||this._onDimensionsChange.fire(this._renderer.value.dimensions))}hasRenderer(){return!!this._renderer.value}setRenderer(e){this._renderer.value=e,this._renderer.value&&(this._renderer.value.onRequestRedraw(i=>this.refreshRows(i.start,i.end,!0)),this._needsSelectionRefresh=!0,this._fullRefresh())}addRefreshCallback(e){return this._renderDebouncer.addRefreshCallback(e)}_fullRefresh(){this._isPaused?this._needsFullRefresh=!0:this.refreshRows(0,this._rowCount-1)}clearTextureAtlas(){this._renderer.value&&(this._renderer.value.clearTextureAtlas?.(),this._fullRefresh())}handleDevicePixelRatioChange(){this._charSizeService.measure(),this._renderer.value&&(this._renderer.value.handleDevicePixelRatioChange(),this.refreshRows(0,this._rowCount-1))}handleResize(e,i){this._renderer.value&&(this._isPaused?this._pausedResizeTask.set(()=>this._renderer.value?.handleResize(e,i)):this._renderer.value.handleResize(e,i),this._fullRefresh())}handleCharSizeChanged(){this._renderer.value?.handleCharSizeChanged()}handleBlur(){this._renderer.value?.handleBlur()}handleFocus(){this._renderer.value?.handleFocus()}handleSelectionChanged(e,i,r){this._selectionState.start=e,this._selectionState.end=i,this._selectionState.columnSelectMode=r,this._renderer.value?.handleSelectionChanged(e,i,r)}handleCursorMove(){this._renderer.value?.handleCursorMove()}clear(){this._renderer.value?.clear()}};Qt=M([S(2,H),S(3,nt),S(4,ge),S(5,Be),S(6,F),S(7,ae),S(8,Re)],Qt);var xs=class{constructor(t,e,i){this._coreBrowserService=t;this._coreService=e;this._onTimeout=i;this._start=0;this._end=0;this._isBuffering=!1}bufferRows(t,e){this._isBuffering?(this._start=Math.min(this._start,t),this._end=Math.max(this._end,e)):(this._start=t,this._end=e,this._isBuffering=!0),this._timeout===void 0&&(this._timeout=this._coreBrowserService.window.setTimeout(()=>{this._timeout=void 0,this._coreService.decPrivateModes.synchronizedOutput=!1,this._onTimeout()},1e3))}flush(){if(this._timeout!==void 0&&(this._coreBrowserService.window.clearTimeout(this._timeout),this._timeout=void 0),!this._isBuffering)return;let t={start:this._start,end:this._end};return this._isBuffering=!1,t}dispose(){this._timeout!==void 0&&(this._coreBrowserService.window.clearTimeout(this._timeout),this._timeout=void 0)}};function Jo(s,t,e,i){let r=e.buffer.x,n=e.buffer.y;if(!e.buffer.hasScrollback)return Ga(r,n,s,t,e,i)+sn(n,t,e,i)+$a(r,n,s,t,e,i);let o;if(n===t)return o=r>s?"D":"C",Fi(Math.abs(r-s),Ni(o,i));o=n>t?"D":"C";let l=Math.abs(n-t),a=za(n>t?s:r,e)+(l-1)*e.cols+1+Ka(n>t?r:s,e);return Fi(a,Ni(o,i))}function Ka(s,t){return s-1}function za(s,t){return t.cols-s}function Ga(s,t,e,i,r,n){return sn(t,i,r,n).length===0?"":Fi(el(s,t,s,t-gt(t,r),!1,r).length,Ni("D",n))}function sn(s,t,e,i){let r=s-gt(s,e),n=t-gt(t,e),o=Math.abs(r-n)-Va(s,t,e);return Fi(o,Ni(Qo(s,t),i))}function $a(s,t,e,i,r,n){let o;sn(t,i,r,n).length>0?o=i-gt(i,r):o=t;let l=i,a=qa(s,t,e,i,r,n);return Fi(el(s,o,e,l,a==="C",r).length,Ni(a,n))}function Va(s,t,e){let i=0,r=s-gt(s,e),n=t-gt(t,e);for(let o=0;o<Math.abs(r-n);o++){let l=Qo(s,t)==="A"?-1:1;e.buffer.lines.get(r+l*o)?.isWrapped&&i++}return i}function gt(s,t){let e=0,i=t.buffer.lines.get(s),r=i?.isWrapped;for(;r&&s>=0&&s<t.rows;)e++,i=t.buffer.lines.get(--s),r=i?.isWrapped;return e}function qa(s,t,e,i,r,n){let o;return sn(e,i,r,n).length>0?o=i-gt(i,r):o=t,s<e&&o<=i||s>=e&&o<i?"C":"D"}function Qo(s,t){return s>t?"A":"B"}function el(s,t,e,i,r,n){let o=s,l=t,a="";for(;(o!==e||l!==i)&&l>=0&&l<n.buffer.lines.length;)o+=r?1:-1,r&&o>n.cols-1?(a+=n.buffer.translateBufferLineToString(l,!1,s,o),o=0,s=0,l++):!r&&o<0&&(a+=n.buffer.translateBufferLineToString(l,!1,0,s+1),o=n.cols-1,s=o,l--);return a+n.buffer.translateBufferLineToString(l,!1,s,o)}function Ni(s,t){let e=t?"O":"[";return b.ESC+e+s}function Fi(s,t){s=Math.floor(s);let e="";for(let i=0;i<s;i++)e+=t;return e}var on=class{constructor(t){this._bufferService=t;this.isSelectAllActive=!1;this.selectionStartLength=0}clearSelection(){this.selectionStart=void 0,this.selectionEnd=void 0,this.isSelectAllActive=!1,this.selectionStartLength=0}get finalSelectionStart(){return this.isSelectAllActive?[0,0]:!this.selectionEnd||!this.selectionStart?this.selectionStart:this.areSelectionValuesReversed()?this.selectionEnd:this.selectionStart}get finalSelectionEnd(){if(this.isSelectAllActive)return[this._bufferService.cols,this._bufferService.buffer.ybase+this._bufferService.rows-1];if(this.selectionStart){if(!this.selectionEnd||this.areSelectionValuesReversed()){let t=this.selectionStart[0]+this.selectionStartLength;return t>this._bufferService.cols?t%this._bufferService.cols===0?[this._bufferService.cols,this.selectionStart[1]+Math.floor(t/this._bufferService.cols)-1]:[t%this._bufferService.cols,this.selectionStart[1]+Math.floor(t/this._bufferService.cols)]:[t,this.selectionStart[1]]}if(this.selectionStartLength&&this.selectionEnd[1]===this.selectionStart[1]){let t=this.selectionStart[0]+this.selectionStartLength;return t>this._bufferService.cols?[t%this._bufferService.cols,this.selectionStart[1]+Math.floor(t/this._bufferService.cols)]:[Math.max(t,this.selectionEnd[0]),this.selectionEnd[1]]}return this.selectionEnd}}areSelectionValuesReversed(){let t=this.selectionStart,e=this.selectionEnd;return!t||!e?!1:t[1]>e[1]||t[1]===e[1]&&t[0]>e[0]}handleTrim(t){return this.selectionStart&&(this.selectionStart[1]-=t),this.selectionEnd&&(this.selectionEnd[1]-=t),this.selectionEnd&&this.selectionEnd[1]<0?(this.clearSelection(),!0):(this.selectionStart&&this.selectionStart[1]<0&&(this.selectionStart[1]=0),!1)}};function ws(s,t){if(s.start.y>s.end.y)throw new Error(`Buffer range end (${s.end.x}, ${s.end.y}) cannot be before start (${s.start.x}, ${s.start.y})`);return t*(s.end.y-s.start.y)+(s.end.x-s.start.x+1)}var Ds=50,Ya=15,ja=50,Xa=500,Za="\xA0",Ja=new RegExp(Za,"g");var ei=class extends D{constructor(e,i,r,n,o,l,a,u,h){super();this._element=e;this._screenElement=i;this._linkifier=r;this._bufferService=n;this._coreService=o;this._mouseService=l;this._optionsService=a;this._renderService=u;this._coreBrowserService=h;this._dragScrollAmount=0;this._enabled=!0;this._workCell=new q;this._mouseDownTimeStamp=0;this._oldHasSelection=!1;this._oldSelectionStart=void 0;this._oldSelectionEnd=void 0;this._onLinuxMouseSelection=this._register(new v);this.onLinuxMouseSelection=this._onLinuxMouseSelection.event;this._onRedrawRequest=this._register(new v);this.onRequestRedraw=this._onRedrawRequest.event;this._onSelectionChange=this._register(new v);this.onSelectionChange=this._onSelectionChange.event;this._onRequestScrollLines=this._register(new v);this.onRequestScrollLines=this._onRequestScrollLines.event;this._mouseMoveListener=c=>this._handleMouseMove(c),this._mouseUpListener=c=>this._handleMouseUp(c),this._coreService.onUserInput(()=>{this.hasSelection&&this.clearSelection()}),this._trimListener=this._bufferService.buffer.lines.onTrim(c=>this._handleTrim(c)),this._register(this._bufferService.buffers.onBufferActivate(c=>this._handleBufferActivate(c))),this.enable(),this._model=new on(this._bufferService),this._activeSelectionMode=0,this._register(C(()=>{this._removeMouseDownListeners()})),this._register(this._bufferService.onResize(c=>{c.rowsChanged&&this.clearSelection()}))}reset(){this.clearSelection()}disable(){this.clearSelection(),this._enabled=!1}enable(){this._enabled=!0}get selectionStart(){return this._model.finalSelectionStart}get selectionEnd(){return this._model.finalSelectionEnd}get hasSelection(){let e=this._model.finalSelectionStart,i=this._model.finalSelectionEnd;return!e||!i?!1:e[0]!==i[0]||e[1]!==i[1]}get selectionText(){let e=this._model.finalSelectionStart,i=this._model.finalSelectionEnd;if(!e||!i)return"";let r=this._bufferService.buffer,n=[];if(this._activeSelectionMode===3){if(e[0]===i[0])return"";let l=e[0]<i[0]?e[0]:i[0],a=e[0]<i[0]?i[0]:e[0];for(let u=e[1];u<=i[1];u++){let h=r.translateBufferLineToString(u,!0,l,a);n.push(h)}}else{let l=e[1]===i[1]?i[0]:void 0;n.push(r.translateBufferLineToString(e[1],!0,e[0],l));for(let a=e[1]+1;a<=i[1]-1;a++){let u=r.lines.get(a),h=r.translateBufferLineToString(a,!0);u?.isWrapped?n[n.length-1]+=h:n.push(h)}if(e[1]!==i[1]){let a=r.lines.get(i[1]),u=r.translateBufferLineToString(i[1],!0,0,i[0]);a&&a.isWrapped?n[n.length-1]+=u:n.push(u)}}return n.map(l=>l.replace(Ja," ")).join(Es?`\r
`:`
`)}clearSelection(){this._model.clearSelection(),this._removeMouseDownListeners(),this.refresh(),this._onSelectionChange.fire()}refresh(e){this._refreshAnimationFrame||(this._refreshAnimationFrame=this._coreBrowserService.window.requestAnimationFrame(()=>this._refresh())),Bi&&e&&this.selectionText.length&&this._onLinuxMouseSelection.fire(this.selectionText)}_refresh(){this._refreshAnimationFrame=void 0,this._onRedrawRequest.fire({start:this._model.finalSelectionStart,end:this._model.finalSelectionEnd,columnSelectMode:this._activeSelectionMode===3})}_isClickInSelection(e){let i=this._getMouseBufferCoords(e),r=this._model.finalSelectionStart,n=this._model.finalSelectionEnd;return!r||!n||!i?!1:this._areCoordsInSelection(i,r,n)}isCellInSelection(e,i){let r=this._model.finalSelectionStart,n=this._model.finalSelectionEnd;return!r||!n?!1:this._areCoordsInSelection([e,i],r,n)}_areCoordsInSelection(e,i,r){return e[1]>i[1]&&e[1]<r[1]||i[1]===r[1]&&e[1]===i[1]&&e[0]>=i[0]&&e[0]<r[0]||i[1]<r[1]&&e[1]===r[1]&&e[0]<r[0]||i[1]<r[1]&&e[1]===i[1]&&e[0]>=i[0]}_selectWordAtCursor(e,i){let r=this._linkifier.currentLink?.link?.range;if(r)return this._model.selectionStart=[r.start.x-1,r.start.y-1],this._model.selectionStartLength=ws(r,this._bufferService.cols),this._model.selectionEnd=void 0,!0;let n=this._getMouseBufferCoords(e);return n?(this._selectWordAt(n,i),this._model.selectionEnd=void 0,!0):!1}selectAll(){this._model.isSelectAllActive=!0,this.refresh(),this._onSelectionChange.fire()}selectLines(e,i){this._model.clearSelection(),e=Math.max(e,0),i=Math.min(i,this._bufferService.buffer.lines.length-1),this._model.selectionStart=[0,e],this._model.selectionEnd=[this._bufferService.cols,i],this.refresh(),this._onSelectionChange.fire()}_handleTrim(e){this._model.handleTrim(e)&&this.refresh()}_getMouseBufferCoords(e){let i=this._mouseService.getCoords(e,this._screenElement,this._bufferService.cols,this._bufferService.rows,!0);if(i)return i[0]--,i[1]--,i[1]+=this._bufferService.buffer.ydisp,i}_getMouseEventScrollAmount(e){let i=Ci(this._coreBrowserService.window,e,this._screenElement)[1],r=this._renderService.dimensions.css.canvas.height;return i>=0&&i<=r?0:(i>r&&(i-=r),i=Math.min(Math.max(i,-Ds),Ds),i/=Ds,i/Math.abs(i)+Math.round(i*(Ya-1)))}shouldForceSelection(e){return Zt?e.altKey&&this._optionsService.rawOptions.macOptionClickForcesSelection:e.shiftKey}handleMouseDown(e){if(this._mouseDownTimeStamp=e.timeStamp,!(e.button===2&&this.hasSelection)&&e.button===0){if(!this._enabled){if(!this.shouldForceSelection(e))return;e.stopPropagation()}e.preventDefault(),this._dragScrollAmount=0,this._enabled&&e.shiftKey?this._handleIncrementalClick(e):e.detail===1?this._handleSingleClick(e):e.detail===2?this._handleDoubleClick(e):e.detail===3&&this._handleTripleClick(e),this._addMouseDownListeners(),this.refresh(!0)}}_addMouseDownListeners(){this._screenElement.ownerDocument&&(this._screenElement.ownerDocument.addEventListener("mousemove",this._mouseMoveListener),this._screenElement.ownerDocument.addEventListener("mouseup",this._mouseUpListener)),this._dragScrollIntervalTimer=this._coreBrowserService.window.setInterval(()=>this._dragScroll(),ja)}_removeMouseDownListeners(){this._screenElement.ownerDocument&&(this._screenElement.ownerDocument.removeEventListener("mousemove",this._mouseMoveListener),this._screenElement.ownerDocument.removeEventListener("mouseup",this._mouseUpListener)),this._coreBrowserService.window.clearInterval(this._dragScrollIntervalTimer),this._dragScrollIntervalTimer=void 0}_handleIncrementalClick(e){this._model.selectionStart&&(this._model.selectionEnd=this._getMouseBufferCoords(e))}_handleSingleClick(e){if(this._model.selectionStartLength=0,this._model.isSelectAllActive=!1,this._activeSelectionMode=this.shouldColumnSelect(e)?3:0,this._model.selectionStart=this._getMouseBufferCoords(e),!this._model.selectionStart)return;this._model.selectionEnd=void 0;let i=this._bufferService.buffer.lines.get(this._model.selectionStart[1]);i&&i.length!==this._model.selectionStart[0]&&i.hasWidth(this._model.selectionStart[0])===0&&this._model.selectionStart[0]++}_handleDoubleClick(e){this._selectWordAtCursor(e,!0)&&(this._activeSelectionMode=1)}_handleTripleClick(e){let i=this._getMouseBufferCoords(e);i&&(this._activeSelectionMode=2,this._selectLineAt(i[1]))}shouldColumnSelect(e){return e.altKey&&!(Zt&&this._optionsService.rawOptions.macOptionClickForcesSelection)}_handleMouseMove(e){if(e.stopImmediatePropagation(),!this._model.selectionStart)return;let i=this._model.selectionEnd?[this._model.selectionEnd[0],this._model.selectionEnd[1]]:null;if(this._model.selectionEnd=this._getMouseBufferCoords(e),!this._model.selectionEnd){this.refresh(!0);return}this._activeSelectionMode===2?this._model.selectionEnd[1]<this._model.selectionStart[1]?this._model.selectionEnd[0]=0:this._model.selectionEnd[0]=this._bufferService.cols:this._activeSelectionMode===1&&this._selectToWordAt(this._model.selectionEnd),this._dragScrollAmount=this._getMouseEventScrollAmount(e),this._activeSelectionMode!==3&&(this._dragScrollAmount>0?this._model.selectionEnd[0]=this._bufferService.cols:this._dragScrollAmount<0&&(this._model.selectionEnd[0]=0));let r=this._bufferService.buffer;if(this._model.selectionEnd[1]<r.lines.length){let n=r.lines.get(this._model.selectionEnd[1]);n&&n.hasWidth(this._model.selectionEnd[0])===0&&this._model.selectionEnd[0]<this._bufferService.cols&&this._model.selectionEnd[0]++}(!i||i[0]!==this._model.selectionEnd[0]||i[1]!==this._model.selectionEnd[1])&&this.refresh(!0)}_dragScroll(){if(!(!this._model.selectionEnd||!this._model.selectionStart)&&this._dragScrollAmount){this._onRequestScrollLines.fire({amount:this._dragScrollAmount,suppressScrollEvent:!1});let e=this._bufferService.buffer;this._dragScrollAmount>0?(this._activeSelectionMode!==3&&(this._model.selectionEnd[0]=this._bufferService.cols),this._model.selectionEnd[1]=Math.min(e.ydisp+this._bufferService.rows,e.lines.length-1)):(this._activeSelectionMode!==3&&(this._model.selectionEnd[0]=0),this._model.selectionEnd[1]=e.ydisp),this.refresh()}}_handleMouseUp(e){let i=e.timeStamp-this._mouseDownTimeStamp;if(this._removeMouseDownListeners(),this.selectionText.length<=1&&i<Xa&&e.altKey&&this._optionsService.rawOptions.altClickMovesCursor){if(this._bufferService.buffer.ybase===this._bufferService.buffer.ydisp){let r=this._mouseService.getCoords(e,this._element,this._bufferService.cols,this._bufferService.rows,!1);if(r&&r[0]!==void 0&&r[1]!==void 0){let n=Jo(r[0]-1,r[1]-1,this._bufferService,this._coreService.decPrivateModes.applicationCursorKeys);this._coreService.triggerDataEvent(n,!0)}}}else this._fireEventIfSelectionChanged()}_fireEventIfSelectionChanged(){let e=this._model.finalSelectionStart,i=this._model.finalSelectionEnd,r=!!e&&!!i&&(e[0]!==i[0]||e[1]!==i[1]);if(!r){this._oldHasSelection&&this._fireOnSelectionChange(e,i,r);return}!e||!i||(!this._oldSelectionStart||!this._oldSelectionEnd||e[0]!==this._oldSelectionStart[0]||e[1]!==this._oldSelectionStart[1]||i[0]!==this._oldSelectionEnd[0]||i[1]!==this._oldSelectionEnd[1])&&this._fireOnSelectionChange(e,i,r)}_fireOnSelectionChange(e,i,r){this._oldSelectionStart=e,this._oldSelectionEnd=i,this._oldHasSelection=r,this._onSelectionChange.fire()}_handleBufferActivate(e){this.clearSelection(),this._trimListener.dispose(),this._trimListener=e.activeBuffer.lines.onTrim(i=>this._handleTrim(i))}_convertViewportColToCharacterIndex(e,i){let r=i;for(let n=0;i>=n;n++){let o=e.loadCell(n,this._workCell).getChars().length;this._workCell.getWidth()===0?r--:o>1&&i!==n&&(r+=o-1)}return r}setSelection(e,i,r){this._model.clearSelection(),this._removeMouseDownListeners(),this._model.selectionStart=[e,i],this._model.selectionStartLength=r,this.refresh(),this._fireEventIfSelectionChanged()}rightClickSelect(e){this._isClickInSelection(e)||(this._selectWordAtCursor(e,!1)&&this.refresh(!0),this._fireEventIfSelectionChanged())}_getWordAt(e,i,r=!0,n=!0){if(e[0]>=this._bufferService.cols)return;let o=this._bufferService.buffer,l=o.lines.get(e[1]);if(!l)return;let a=o.translateBufferLineToString(e[1],!1),u=this._convertViewportColToCharacterIndex(l,e[0]),h=u,c=e[0]-u,d=0,_=0,p=0,m=0;if(a.charAt(u)===" "){for(;u>0&&a.charAt(u-1)===" ";)u--;for(;h<a.length&&a.charAt(h+1)===" ";)h++}else{let R=e[0],O=e[0];l.getWidth(R)===0&&(d++,R--),l.getWidth(O)===2&&(_++,O++);let I=l.getString(O).length;for(I>1&&(m+=I-1,h+=I-1);R>0&&u>0&&!this._isCharWordSeparator(l.loadCell(R-1,this._workCell));){l.loadCell(R-1,this._workCell);let k=this._workCell.getChars().length;this._workCell.getWidth()===0?(d++,R--):k>1&&(p+=k-1,u-=k-1),u--,R--}for(;O<l.length&&h+1<a.length&&!this._isCharWordSeparator(l.loadCell(O+1,this._workCell));){l.loadCell(O+1,this._workCell);let k=this._workCell.getChars().length;this._workCell.getWidth()===2?(_++,O++):k>1&&(m+=k-1,h+=k-1),h++,O++}}h++;let f=u+c-d+p,A=Math.min(this._bufferService.cols,h-u+d+_-p-m);if(!(!i&&a.slice(u,h).trim()==="")){if(r&&f===0&&l.getCodePoint(0)!==32){let R=o.lines.get(e[1]-1);if(R&&l.isWrapped&&R.getCodePoint(this._bufferService.cols-1)!==32){let O=this._getWordAt([this._bufferService.cols-1,e[1]-1],!1,!0,!1);if(O){let I=this._bufferService.cols-O.start;f-=I,A+=I}}}if(n&&f+A===this._bufferService.cols&&l.getCodePoint(this._bufferService.cols-1)!==32){let R=o.lines.get(e[1]+1);if(R?.isWrapped&&R.getCodePoint(0)!==32){let O=this._getWordAt([0,e[1]+1],!1,!1,!0);O&&(A+=O.length)}}return{start:f,length:A}}}_selectWordAt(e,i){let r=this._getWordAt(e,i);if(r){for(;r.start<0;)r.start+=this._bufferService.cols,e[1]--;this._model.selectionStart=[r.start,e[1]],this._model.selectionStartLength=r.length}}_selectToWordAt(e){let i=this._getWordAt(e,!0);if(i){let r=e[1];for(;i.start<0;)i.start+=this._bufferService.cols,r--;if(!this._model.areSelectionValuesReversed())for(;i.start+i.length>this._bufferService.cols;)i.length-=this._bufferService.cols,r++;this._model.selectionEnd=[this._model.areSelectionValuesReversed()?i.start:i.start+i.length,r]}}_isCharWordSeparator(e){return e.getWidth()===0?!1:this._optionsService.rawOptions.wordSeparator.indexOf(e.getChars())>=0}_selectLineAt(e){let i=this._bufferService.buffer.getWrappedRangeForLine(e),r={start:{x:0,y:i.first},end:{x:this._bufferService.cols-1,y:i.last}};this._model.selectionStart=[0,i.first],this._model.selectionEnd=void 0,this._model.selectionStartLength=ws(r,this._bufferService.cols)}};ei=M([S(3,F),S(4,ge),S(5,Dt),S(6,H),S(7,ce),S(8,ae)],ei);var Hi=class{constructor(){this._data={}}set(t,e,i){this._data[t]||(this._data[t]={}),this._data[t][e]=i}get(t,e){return this._data[t]?this._data[t][e]:void 0}clear(){this._data={}}};var Wi=class{constructor(){this._color=new Hi;this._css=new Hi}setCss(t,e,i){this._css.set(t,e,i)}getCss(t,e){return this._css.get(t,e)}setColor(t,e,i){this._color.set(t,e,i)}getColor(t,e){return this._color.get(t,e)}clear(){this._color.clear(),this._css.clear()}};var re=Object.freeze((()=>{let s=[z.toColor("#2e3436"),z.toColor("#cc0000"),z.toColor("#4e9a06"),z.toColor("#c4a000"),z.toColor("#3465a4"),z.toColor("#75507b"),z.toColor("#06989a"),z.toColor("#d3d7cf"),z.toColor("#555753"),z.toColor("#ef2929"),z.toColor("#8ae234"),z.toColor("#fce94f"),z.toColor("#729fcf"),z.toColor("#ad7fa8"),z.toColor("#34e2e2"),z.toColor("#eeeeec")],t=[0,95,135,175,215,255];for(let e=0;e<216;e++){let i=t[e/36%6|0],r=t[e/6%6|0],n=t[e%6];s.push({css:j.toCss(i,r,n),rgba:j.toRgba(i,r,n)})}for(let e=0;e<24;e++){let i=8+e*10;s.push({css:j.toCss(i,i,i),rgba:j.toRgba(i,i,i)})}return s})());var St=z.toColor("#ffffff"),Ki=z.toColor("#000000"),tl=z.toColor("#ffffff"),il=Ki,Ui={css:"rgba(255, 255, 255, 0.3)",rgba:4294967117},Qa=St,ti=class extends D{constructor(e){super();this._optionsService=e;this._contrastCache=new Wi;this._halfContrastCache=new Wi;this._onChangeColors=this._register(new v);this.onChangeColors=this._onChangeColors.event;this._colors={foreground:St,background:Ki,cursor:tl,cursorAccent:il,selectionForeground:void 0,selectionBackgroundTransparent:Ui,selectionBackgroundOpaque:U.blend(Ki,Ui),selectionInactiveBackgroundTransparent:Ui,selectionInactiveBackgroundOpaque:U.blend(Ki,Ui),scrollbarSliderBackground:U.opacity(St,.2),scrollbarSliderHoverBackground:U.opacity(St,.4),scrollbarSliderActiveBackground:U.opacity(St,.5),overviewRulerBorder:St,ansi:re.slice(),contrastCache:this._contrastCache,halfContrastCache:this._halfContrastCache},this._updateRestoreColors(),this._setTheme(this._optionsService.rawOptions.theme),this._register(this._optionsService.onSpecificOptionChange("minimumContrastRatio",()=>this._contrastCache.clear())),this._register(this._optionsService.onSpecificOptionChange("theme",()=>this._setTheme(this._optionsService.rawOptions.theme)))}get colors(){return this._colors}_setTheme(e={}){let i=this._colors;if(i.foreground=K(e.foreground,St),i.background=K(e.background,Ki),i.cursor=U.blend(i.background,K(e.cursor,tl)),i.cursorAccent=U.blend(i.background,K(e.cursorAccent,il)),i.selectionBackgroundTransparent=K(e.selectionBackground,Ui),i.selectionBackgroundOpaque=U.blend(i.background,i.selectionBackgroundTransparent),i.selectionInactiveBackgroundTransparent=K(e.selectionInactiveBackground,i.selectionBackgroundTransparent),i.selectionInactiveBackgroundOpaque=U.blend(i.background,i.selectionInactiveBackgroundTransparent),i.selectionForeground=e.selectionForeground?K(e.selectionForeground,ps):void 0,i.selectionForeground===ps&&(i.selectionForeground=void 0),U.isOpaque(i.selectionBackgroundTransparent)&&(i.selectionBackgroundTransparent=U.opacity(i.selectionBackgroundTransparent,.3)),U.isOpaque(i.selectionInactiveBackgroundTransparent)&&(i.selectionInactiveBackgroundTransparent=U.opacity(i.selectionInactiveBackgroundTransparent,.3)),i.scrollbarSliderBackground=K(e.scrollbarSliderBackground,U.opacity(i.foreground,.2)),i.scrollbarSliderHoverBackground=K(e.scrollbarSliderHoverBackground,U.opacity(i.foreground,.4)),i.scrollbarSliderActiveBackground=K(e.scrollbarSliderActiveBackground,U.opacity(i.foreground,.5)),i.overviewRulerBorder=K(e.overviewRulerBorder,Qa),i.ansi=re.slice(),i.ansi[0]=K(e.black,re[0]),i.ansi[1]=K(e.red,re[1]),i.ansi[2]=K(e.green,re[2]),i.ansi[3]=K(e.yellow,re[3]),i.ansi[4]=K(e.blue,re[4]),i.ansi[5]=K(e.magenta,re[5]),i.ansi[6]=K(e.cyan,re[6]),i.ansi[7]=K(e.white,re[7]),i.ansi[8]=K(e.brightBlack,re[8]),i.ansi[9]=K(e.brightRed,re[9]),i.ansi[10]=K(e.brightGreen,re[10]),i.ansi[11]=K(e.brightYellow,re[11]),i.ansi[12]=K(e.brightBlue,re[12]),i.ansi[13]=K(e.brightMagenta,re[13]),i.ansi[14]=K(e.brightCyan,re[14]),i.ansi[15]=K(e.brightWhite,re[15]),e.extendedAnsi){let r=Math.min(i.ansi.length-16,e.extendedAnsi.length);for(let n=0;n<r;n++)i.ansi[n+16]=K(e.extendedAnsi[n],re[n+16])}this._contrastCache.clear(),this._halfContrastCache.clear(),this._updateRestoreColors(),this._onChangeColors.fire(this.colors)}restoreColor(e){this._restoreColor(e),this._onChangeColors.fire(this.colors)}_restoreColor(e){if(e===void 0){for(let i=0;i<this._restoreColors.ansi.length;++i)this._colors.ansi[i]=this._restoreColors.ansi[i];return}switch(e){case 256:this._colors.foreground=this._restoreColors.foreground;break;case 257:this._colors.background=this._restoreColors.background;break;case 258:this._colors.cursor=this._restoreColors.cursor;break;default:this._colors.ansi[e]=this._restoreColors.ansi[e]}}modifyColors(e){e(this._colors),this._onChangeColors.fire(this.colors)}_updateRestoreColors(){this._restoreColors={foreground:this._colors.foreground,background:this._colors.background,cursor:this._colors.cursor,ansi:this._colors.ansi.slice()}}};ti=M([S(0,H)],ti);function K(s,t){if(s!==void 0)try{return z.toColor(s)}catch{}return t}var Rs=class{constructor(...t){this._entries=new Map;for(let[e,i]of t)this.set(e,i)}set(t,e){let i=this._entries.get(t);return this._entries.set(t,e),i}forEach(t){for(let[e,i]of this._entries.entries())t(e,i)}has(t){return this._entries.has(t)}get(t){return this._entries.get(t)}},ln=class{constructor(){this._services=new Rs;this._services.set(xt,this)}setService(t,e){this._services.set(t,e)}getService(t){return this._services.get(t)}createInstance(t,...e){let i=Xs(t).sort((o,l)=>o.index-l.index),r=[];for(let o of i){let l=this._services.get(o.id);if(!l)throw new Error(`[createInstance] ${t.name} depends on UNKNOWN service ${o.id._id}.`);r.push(l)}let n=i.length>0?i[0].index:e.length;if(e.length!==n)throw new Error(`[createInstance] First service dependency of ${t.name} at position ${n+1} conflicts with ${e.length} static arguments`);return new t(...e,...r)}};var ec={trace:0,debug:1,info:2,warn:3,error:4,off:5},tc="xterm.js: ",ii=class extends D{constructor(e){super();this._optionsService=e;this._logLevel=5;this._updateLogLevel(),this._register(this._optionsService.onSpecificOptionChange("logLevel",()=>this._updateLogLevel())),ic=this}get logLevel(){return this._logLevel}_updateLogLevel(){this._logLevel=ec[this._optionsService.rawOptions.logLevel]}_evalLazyOptionalParams(e){for(let i=0;i<e.length;i++)typeof e[i]=="function"&&(e[i]=e[i]())}_log(e,i,r){this._evalLazyOptionalParams(r),e.call(console,(this._optionsService.options.logger?"":tc)+i,...r)}trace(e,...i){this._logLevel<=0&&this._log(this._optionsService.options.logger?.trace.bind(this._optionsService.options.logger)??console.log,e,i)}debug(e,...i){this._logLevel<=1&&this._log(this._optionsService.options.logger?.debug.bind(this._optionsService.options.logger)??console.log,e,i)}info(e,...i){this._logLevel<=2&&this._log(this._optionsService.options.logger?.info.bind(this._optionsService.options.logger)??console.info,e,i)}warn(e,...i){this._logLevel<=3&&this._log(this._optionsService.options.logger?.warn.bind(this._optionsService.options.logger)??console.warn,e,i)}error(e,...i){this._logLevel<=4&&this._log(this._optionsService.options.logger?.error.bind(this._optionsService.options.logger)??console.error,e,i)}};ii=M([S(0,H)],ii);var ic;var zi=class extends D{constructor(e){super();this._maxLength=e;this.onDeleteEmitter=this._register(new v);this.onDelete=this.onDeleteEmitter.event;this.onInsertEmitter=this._register(new v);this.onInsert=this.onInsertEmitter.event;this.onTrimEmitter=this._register(new v);this.onTrim=this.onTrimEmitter.event;this._array=new Array(this._maxLength),this._startIndex=0,this._length=0}get maxLength(){return this._maxLength}set maxLength(e){if(this._maxLength===e)return;let i=new Array(e);for(let r=0;r<Math.min(e,this.length);r++)i[r]=this._array[this._getCyclicIndex(r)];this._array=i,this._maxLength=e,this._startIndex=0}get length(){return this._length}set length(e){if(e>this._length)for(let i=this._length;i<e;i++)this._array[i]=void 0;this._length=e}get(e){return this._array[this._getCyclicIndex(e)]}set(e,i){this._array[this._getCyclicIndex(e)]=i}push(e){this._array[this._getCyclicIndex(this._length)]=e,this._length===this._maxLength?(this._startIndex=++this._startIndex%this._maxLength,this.onTrimEmitter.fire(1)):this._length++}recycle(){if(this._length!==this._maxLength)throw new Error("Can only recycle when the buffer is full");return this._startIndex=++this._startIndex%this._maxLength,this.onTrimEmitter.fire(1),this._array[this._getCyclicIndex(this._length-1)]}get isFull(){return this._length===this._maxLength}pop(){return this._array[this._getCyclicIndex(this._length---1)]}splice(e,i,...r){if(i){for(let n=e;n<this._length-i;n++)this._array[this._getCyclicIndex(n)]=this._array[this._getCyclicIndex(n+i)];this._length-=i,this.onDeleteEmitter.fire({index:e,amount:i})}for(let n=this._length-1;n>=e;n--)this._array[this._getCyclicIndex(n+r.length)]=this._array[this._getCyclicIndex(n)];for(let n=0;n<r.length;n++)this._array[this._getCyclicIndex(e+n)]=r[n];if(r.length&&this.onInsertEmitter.fire({index:e,amount:r.length}),this._length+r.length>this._maxLength){let n=this._length+r.length-this._maxLength;this._startIndex+=n,this._length=this._maxLength,this.onTrimEmitter.fire(n)}else this._length+=r.length}trimStart(e){e>this._length&&(e=this._length),this._startIndex+=e,this._length-=e,this.onTrimEmitter.fire(e)}shiftElements(e,i,r){if(!(i<=0)){if(e<0||e>=this._length)throw new Error("start argument out of range");if(e+r<0)throw new Error("Cannot shift elements in list beyond index 0");if(r>0){for(let o=i-1;o>=0;o--)this.set(e+o+r,this.get(e+o));let n=e+i+r-this._length;if(n>0)for(this._length+=n;this._length>this._maxLength;)this._length--,this._startIndex++,this.onTrimEmitter.fire(1)}else for(let n=0;n<i;n++)this.set(e+n+r,this.get(e+n))}}_getCyclicIndex(e){return(this._startIndex+e)%this._maxLength}};var B=3;var X=Object.freeze(new De),an=0,Ls=2,Ze=class s{constructor(t,e,i=!1){this.isWrapped=i;this._combined={};this._extendedAttrs={};this._data=new Uint32Array(t*B);let r=e||q.fromCharData([0,ir,1,0]);for(let n=0;n<t;++n)this.setCell(n,r);this.length=t}get(t){let e=this._data[t*B+0],i=e&2097151;return[this._data[t*B+1],e&2097152?this._combined[t]:i?Ce(i):"",e>>22,e&2097152?this._combined[t].charCodeAt(this._combined[t].length-1):i]}set(t,e){this._data[t*B+1]=e[0],e[1].length>1?(this._combined[t]=e[1],this._data[t*B+0]=t|2097152|e[2]<<22):this._data[t*B+0]=e[1].charCodeAt(0)|e[2]<<22}getWidth(t){return this._data[t*B+0]>>22}hasWidth(t){return this._data[t*B+0]&12582912}getFg(t){return this._data[t*B+1]}getBg(t){return this._data[t*B+2]}hasContent(t){return this._data[t*B+0]&4194303}getCodePoint(t){let e=this._data[t*B+0];return e&2097152?this._combined[t].charCodeAt(this._combined[t].length-1):e&2097151}isCombined(t){return this._data[t*B+0]&2097152}getString(t){let e=this._data[t*B+0];return e&2097152?this._combined[t]:e&2097151?Ce(e&2097151):""}isProtected(t){return this._data[t*B+2]&536870912}loadCell(t,e){return an=t*B,e.content=this._data[an+0],e.fg=this._data[an+1],e.bg=this._data[an+2],e.content&2097152&&(e.combinedData=this._combined[t]),e.bg&268435456&&(e.extended=this._extendedAttrs[t]),e}setCell(t,e){e.content&2097152&&(this._combined[t]=e.combinedData),e.bg&268435456&&(this._extendedAttrs[t]=e.extended),this._data[t*B+0]=e.content,this._data[t*B+1]=e.fg,this._data[t*B+2]=e.bg}setCellFromCodepoint(t,e,i,r){r.bg&268435456&&(this._extendedAttrs[t]=r.extended),this._data[t*B+0]=e|i<<22,this._data[t*B+1]=r.fg,this._data[t*B+2]=r.bg}addCodepointToCell(t,e,i){let r=this._data[t*B+0];r&2097152?this._combined[t]+=Ce(e):r&2097151?(this._combined[t]=Ce(r&2097151)+Ce(e),r&=-2097152,r|=2097152):r=e|1<<22,i&&(r&=-12582913,r|=i<<22),this._data[t*B+0]=r}insertCells(t,e,i){if(t%=this.length,t&&this.getWidth(t-1)===2&&this.setCellFromCodepoint(t-1,0,1,i),e<this.length-t){let r=new q;for(let n=this.length-t-e-1;n>=0;--n)this.setCell(t+e+n,this.loadCell(t+n,r));for(let n=0;n<e;++n)this.setCell(t+n,i)}else for(let r=t;r<this.length;++r)this.setCell(r,i);this.getWidth(this.length-1)===2&&this.setCellFromCodepoint(this.length-1,0,1,i)}deleteCells(t,e,i){if(t%=this.length,e<this.length-t){let r=new q;for(let n=0;n<this.length-t-e;++n)this.setCell(t+n,this.loadCell(t+e+n,r));for(let n=this.length-e;n<this.length;++n)this.setCell(n,i)}else for(let r=t;r<this.length;++r)this.setCell(r,i);t&&this.getWidth(t-1)===2&&this.setCellFromCodepoint(t-1,0,1,i),this.getWidth(t)===0&&!this.hasContent(t)&&this.setCellFromCodepoint(t,0,1,i)}replaceCells(t,e,i,r=!1){if(r){for(t&&this.getWidth(t-1)===2&&!this.isProtected(t-1)&&this.setCellFromCodepoint(t-1,0,1,i),e<this.length&&this.getWidth(e-1)===2&&!this.isProtected(e)&&this.setCellFromCodepoint(e,0,1,i);t<e&&t<this.length;)this.isProtected(t)||this.setCell(t,i),t++;return}for(t&&this.getWidth(t-1)===2&&this.setCellFromCodepoint(t-1,0,1,i),e<this.length&&this.getWidth(e-1)===2&&this.setCellFromCodepoint(e,0,1,i);t<e&&t<this.length;)this.setCell(t++,i)}resize(t,e){if(t===this.length)return this._data.length*4*Ls<this._data.buffer.byteLength;let i=t*B;if(t>this.length){if(this._data.buffer.byteLength>=i*4)this._data=new Uint32Array(this._data.buffer,0,i);else{let r=new Uint32Array(i);r.set(this._data),this._data=r}for(let r=this.length;r<t;++r)this.setCell(r,e)}else{this._data=this._data.subarray(0,i);let r=Object.keys(this._combined);for(let o=0;o<r.length;o++){let l=parseInt(r[o],10);l>=t&&delete this._combined[l]}let n=Object.keys(this._extendedAttrs);for(let o=0;o<n.length;o++){let l=parseInt(n[o],10);l>=t&&delete this._extendedAttrs[l]}}return this.length=t,i*4*Ls<this._data.buffer.byteLength}cleanupMemory(){if(this._data.length*4*Ls<this._data.buffer.byteLength){let t=new Uint32Array(this._data.length);return t.set(this._data),this._data=t,1}return 0}fill(t,e=!1){if(e){for(let i=0;i<this.length;++i)this.isProtected(i)||this.setCell(i,t);return}this._combined={},this._extendedAttrs={};for(let i=0;i<this.length;++i)this.setCell(i,t)}copyFrom(t){this.length!==t.length?this._data=new Uint32Array(t._data):this._data.set(t._data),this.length=t.length,this._combined={};for(let e in t._combined)this._combined[e]=t._combined[e];this._extendedAttrs={};for(let e in t._extendedAttrs)this._extendedAttrs[e]=t._extendedAttrs[e];this.isWrapped=t.isWrapped}clone(){let t=new s(0);t._data=new Uint32Array(this._data),t.length=this.length;for(let e in this._combined)t._combined[e]=this._combined[e];for(let e in this._extendedAttrs)t._extendedAttrs[e]=this._extendedAttrs[e];return t.isWrapped=this.isWrapped,t}getTrimmedLength(){for(let t=this.length-1;t>=0;--t)if(this._data[t*B+0]&4194303)return t+(this._data[t*B+0]>>22);return 0}getNoBgTrimmedLength(){for(let t=this.length-1;t>=0;--t)if(this._data[t*B+0]&4194303||this._data[t*B+2]&50331648)return t+(this._data[t*B+0]>>22);return 0}copyCellsFrom(t,e,i,r,n){let o=t._data;if(n)for(let a=r-1;a>=0;a--){for(let u=0;u<B;u++)this._data[(i+a)*B+u]=o[(e+a)*B+u];o[(e+a)*B+2]&268435456&&(this._extendedAttrs[i+a]=t._extendedAttrs[e+a])}else for(let a=0;a<r;a++){for(let u=0;u<B;u++)this._data[(i+a)*B+u]=o[(e+a)*B+u];o[(e+a)*B+2]&268435456&&(this._extendedAttrs[i+a]=t._extendedAttrs[e+a])}let l=Object.keys(t._combined);for(let a=0;a<l.length;a++){let u=parseInt(l[a],10);u>=e&&(this._combined[u-e+i]=t._combined[u])}}translateToString(t,e,i,r){e=e??0,i=i??this.length,t&&(i=Math.min(i,this.getTrimmedLength())),r&&(r.length=0);let n="";for(;e<i;){let o=this._data[e*B+0],l=o&2097151,a=o&2097152?this._combined[e]:l?Ce(l):we;if(n+=a,r)for(let u=0;u<a.length;++u)r.push(e);e+=o>>22||1}return r&&r.push(e),n}};function sl(s,t,e,i,r,n){let o=[];for(let l=0;l<s.length-1;l++){let a=l,u=s.get(++a);if(!u.isWrapped)continue;let h=[s.get(l)];for(;a<s.length&&u.isWrapped;)h.push(u),u=s.get(++a);if(!n&&i>=l&&i<a){l+=h.length-1;continue}let c=0,d=ri(h,c,t),_=1,p=0;for(;_<h.length;){let f=ri(h,_,t),A=f-p,R=e-d,O=Math.min(A,R);h[c].copyCellsFrom(h[_],p,d,O,!1),d+=O,d===e&&(c++,d=0),p+=O,p===f&&(_++,p=0),d===0&&c!==0&&h[c-1].getWidth(e-1)===2&&(h[c].copyCellsFrom(h[c-1],e-1,d++,1,!1),h[c-1].setCell(e-1,r))}h[c].replaceCells(d,e,r);let m=0;for(let f=h.length-1;f>0&&(f>c||h[f].getTrimmedLength()===0);f--)m++;m>0&&(o.push(l+h.length-m),o.push(m)),l+=h.length-1}return o}function ol(s,t){let e=[],i=0,r=t[i],n=0;for(let o=0;o<s.length;o++)if(r===o){let l=t[++i];s.onDeleteEmitter.fire({index:o-n,amount:l}),o+=l-1,n+=l,r=t[++i]}else e.push(o);return{layout:e,countRemoved:n}}function ll(s,t){let e=[];for(let i=0;i<t.length;i++)e.push(s.get(t[i]));for(let i=0;i<e.length;i++)s.set(i,e[i]);s.length=t.length}function al(s,t,e){let i=[],r=s.map((a,u)=>ri(s,u,t)).reduce((a,u)=>a+u),n=0,o=0,l=0;for(;l<r;){if(r-l<e){i.push(r-l);break}n+=e;let a=ri(s,o,t);n>a&&(n-=a,o++);let u=s[o].getWidth(n-1)===2;u&&n--;let h=u?e-1:e;i.push(h),l+=h}return i}function ri(s,t,e){if(t===s.length-1)return s[t].getTrimmedLength();let i=!s[t].hasContent(e-1)&&s[t].getWidth(e-1)===1,r=s[t+1].getWidth(0)===2;return i&&r?e-1:e}var un=class un{constructor(t){this.line=t;this.isDisposed=!1;this._disposables=[];this._id=un._nextId++;this._onDispose=this.register(new v);this.onDispose=this._onDispose.event}get id(){return this._id}dispose(){this.isDisposed||(this.isDisposed=!0,this.line=-1,this._onDispose.fire(),Ne(this._disposables),this._disposables.length=0)}register(t){return this._disposables.push(t),t}};un._nextId=1;var cn=un;var ne={},Je=ne.B;ne[0]={"`":"\u25C6",a:"\u2592",b:"\u2409",c:"\u240C",d:"\u240D",e:"\u240A",f:"\xB0",g:"\xB1",h:"\u2424",i:"\u240B",j:"\u2518",k:"\u2510",l:"\u250C",m:"\u2514",n:"\u253C",o:"\u23BA",p:"\u23BB",q:"\u2500",r:"\u23BC",s:"\u23BD",t:"\u251C",u:"\u2524",v:"\u2534",w:"\u252C",x:"\u2502",y:"\u2264",z:"\u2265","{":"\u03C0","|":"\u2260","}":"\xA3","~":"\xB7"};ne.A={"#":"\xA3"};ne.B=void 0;ne[4]={"#":"\xA3","@":"\xBE","[":"ij","\\":"\xBD","]":"|","{":"\xA8","|":"f","}":"\xBC","~":"\xB4"};ne.C=ne[5]={"[":"\xC4","\\":"\xD6","]":"\xC5","^":"\xDC","`":"\xE9","{":"\xE4","|":"\xF6","}":"\xE5","~":"\xFC"};ne.R={"#":"\xA3","@":"\xE0","[":"\xB0","\\":"\xE7","]":"\xA7","{":"\xE9","|":"\xF9","}":"\xE8","~":"\xA8"};ne.Q={"@":"\xE0","[":"\xE2","\\":"\xE7","]":"\xEA","^":"\xEE","`":"\xF4","{":"\xE9","|":"\xF9","}":"\xE8","~":"\xFB"};ne.K={"@":"\xA7","[":"\xC4","\\":"\xD6","]":"\xDC","{":"\xE4","|":"\xF6","}":"\xFC","~":"\xDF"};ne.Y={"#":"\xA3","@":"\xA7","[":"\xB0","\\":"\xE7","]":"\xE9","`":"\xF9","{":"\xE0","|":"\xF2","}":"\xE8","~":"\xEC"};ne.E=ne[6]={"@":"\xC4","[":"\xC6","\\":"\xD8","]":"\xC5","^":"\xDC","`":"\xE4","{":"\xE6","|":"\xF8","}":"\xE5","~":"\xFC"};ne.Z={"#":"\xA3","@":"\xA7","[":"\xA1","\\":"\xD1","]":"\xBF","{":"\xB0","|":"\xF1","}":"\xE7"};ne.H=ne[7]={"@":"\xC9","[":"\xC4","\\":"\xD6","]":"\xC5","^":"\xDC","`":"\xE9","{":"\xE4","|":"\xF6","}":"\xE5","~":"\xFC"};ne["="]={"#":"\xF9","@":"\xE0","[":"\xE9","\\":"\xE7","]":"\xEA","^":"\xEE",_:"\xE8","`":"\xF4","{":"\xE4","|":"\xF6","}":"\xFC","~":"\xFB"};var cl=4294967295,$i=class{constructor(t,e,i){this._hasScrollback=t;this._optionsService=e;this._bufferService=i;this.ydisp=0;this.ybase=0;this.y=0;this.x=0;this.tabs={};this.savedY=0;this.savedX=0;this.savedCurAttrData=X.clone();this.savedCharset=Je;this.markers=[];this._nullCell=q.fromCharData([0,ir,1,0]);this._whitespaceCell=q.fromCharData([0,we,1,32]);this._isClearing=!1;this._memoryCleanupQueue=new Jt;this._memoryCleanupPosition=0;this._cols=this._bufferService.cols,this._rows=this._bufferService.rows,this.lines=new zi(this._getCorrectBufferLength(this._rows)),this.scrollTop=0,this.scrollBottom=this._rows-1,this.setupTabStops()}getNullCell(t){return t?(this._nullCell.fg=t.fg,this._nullCell.bg=t.bg,this._nullCell.extended=t.extended):(this._nullCell.fg=0,this._nullCell.bg=0,this._nullCell.extended=new rt),this._nullCell}getWhitespaceCell(t){return t?(this._whitespaceCell.fg=t.fg,this._whitespaceCell.bg=t.bg,this._whitespaceCell.extended=t.extended):(this._whitespaceCell.fg=0,this._whitespaceCell.bg=0,this._whitespaceCell.extended=new rt),this._whitespaceCell}getBlankLine(t,e){return new Ze(this._bufferService.cols,this.getNullCell(t),e)}get hasScrollback(){return this._hasScrollback&&this.lines.maxLength>this._rows}get isCursorInViewport(){let e=this.ybase+this.y-this.ydisp;return e>=0&&e<this._rows}_getCorrectBufferLength(t){if(!this._hasScrollback)return t;let e=t+this._optionsService.rawOptions.scrollback;return e>cl?cl:e}fillViewportRows(t){if(this.lines.length===0){t===void 0&&(t=X);let e=this._rows;for(;e--;)this.lines.push(this.getBlankLine(t))}}clear(){this.ydisp=0,this.ybase=0,this.y=0,this.x=0,this.lines=new zi(this._getCorrectBufferLength(this._rows)),this.scrollTop=0,this.scrollBottom=this._rows-1,this.setupTabStops()}resize(t,e){let i=this.getNullCell(X),r=0,n=this._getCorrectBufferLength(e);if(n>this.lines.maxLength&&(this.lines.maxLength=n),this.lines.length>0){if(this._cols<t)for(let l=0;l<this.lines.length;l++)r+=+this.lines.get(l).resize(t,i);let o=0;if(this._rows<e)for(let l=this._rows;l<e;l++)this.lines.length<e+this.ybase&&(this._optionsService.rawOptions.windowsMode||this._optionsService.rawOptions.windowsPty.backend!==void 0||this._optionsService.rawOptions.windowsPty.buildNumber!==void 0?this.lines.push(new Ze(t,i)):this.ybase>0&&this.lines.length<=this.ybase+this.y+o+1?(this.ybase--,o++,this.ydisp>0&&this.ydisp--):this.lines.push(new Ze(t,i)));else for(let l=this._rows;l>e;l--)this.lines.length>e+this.ybase&&(this.lines.length>this.ybase+this.y+1?this.lines.pop():(this.ybase++,this.ydisp++));if(n<this.lines.maxLength){let l=this.lines.length-n;l>0&&(this.lines.trimStart(l),this.ybase=Math.max(this.ybase-l,0),this.ydisp=Math.max(this.ydisp-l,0),this.savedY=Math.max(this.savedY-l,0)),this.lines.maxLength=n}this.x=Math.min(this.x,t-1),this.y=Math.min(this.y,e-1),o&&(this.y+=o),this.savedX=Math.min(this.savedX,t-1),this.scrollTop=0}if(this.scrollBottom=e-1,this._isReflowEnabled&&(this._reflow(t,e),this._cols>t))for(let o=0;o<this.lines.length;o++)r+=+this.lines.get(o).resize(t,i);this._cols=t,this._rows=e,this._memoryCleanupQueue.clear(),r>.1*this.lines.length&&(this._memoryCleanupPosition=0,this._memoryCleanupQueue.enqueue(()=>this._batchedMemoryCleanup()))}_batchedMemoryCleanup(){let t=!0;this._memoryCleanupPosition>=this.lines.length&&(this._memoryCleanupPosition=0,t=!1);let e=0;for(;this._memoryCleanupPosition<this.lines.length;)if(e+=this.lines.get(this._memoryCleanupPosition++).cleanupMemory(),e>100)return!0;return t}get _isReflowEnabled(){let t=this._optionsService.rawOptions.windowsPty;return t&&t.buildNumber?this._hasScrollback&&t.backend==="conpty"&&t.buildNumber>=21376:this._hasScrollback&&!this._optionsService.rawOptions.windowsMode}_reflow(t,e){this._cols!==t&&(t>this._cols?this._reflowLarger(t,e):this._reflowSmaller(t,e))}_reflowLarger(t,e){let i=this._optionsService.rawOptions.reflowCursorLine,r=sl(this.lines,this._cols,t,this.ybase+this.y,this.getNullCell(X),i);if(r.length>0){let n=ol(this.lines,r);ll(this.lines,n.layout),this._reflowLargerAdjustViewport(t,e,n.countRemoved)}}_reflowLargerAdjustViewport(t,e,i){let r=this.getNullCell(X),n=i;for(;n-- >0;)this.ybase===0?(this.y>0&&this.y--,this.lines.length<e&&this.lines.push(new Ze(t,r))):(this.ydisp===this.ybase&&this.ydisp--,this.ybase--);this.savedY=Math.max(this.savedY-i,0)}_reflowSmaller(t,e){let i=this._optionsService.rawOptions.reflowCursorLine,r=this.getNullCell(X),n=[],o=0;for(let l=this.lines.length-1;l>=0;l--){let a=this.lines.get(l);if(!a||!a.isWrapped&&a.getTrimmedLength()<=t)continue;let u=[a];for(;a.isWrapped&&l>0;)a=this.lines.get(--l),u.unshift(a);if(!i){let I=this.ybase+this.y;if(I>=l&&I<l+u.length)continue}let h=u[u.length-1].getTrimmedLength(),c=al(u,this._cols,t),d=c.length-u.length,_;this.ybase===0&&this.y!==this.lines.length-1?_=Math.max(0,this.y-this.lines.maxLength+d):_=Math.max(0,this.lines.length-this.lines.maxLength+d);let p=[];for(let I=0;I<d;I++){let k=this.getBlankLine(X,!0);p.push(k)}p.length>0&&(n.push({start:l+u.length+o,newLines:p}),o+=p.length),u.push(...p);let m=c.length-1,f=c[m];f===0&&(m--,f=c[m]);let A=u.length-d-1,R=h;for(;A>=0;){let I=Math.min(R,f);if(u[m]===void 0)break;if(u[m].copyCellsFrom(u[A],R-I,f-I,I,!0),f-=I,f===0&&(m--,f=c[m]),R-=I,R===0){A--;let k=Math.max(A,0);R=ri(u,k,this._cols)}}for(let I=0;I<u.length;I++)c[I]<t&&u[I].setCell(c[I],r);let O=d-_;for(;O-- >0;)this.ybase===0?this.y<e-1?(this.y++,this.lines.pop()):(this.ybase++,this.ydisp++):this.ybase<Math.min(this.lines.maxLength,this.lines.length+o)-e&&(this.ybase===this.ydisp&&this.ydisp++,this.ybase++);this.savedY=Math.min(this.savedY+d,this.ybase+e-1)}if(n.length>0){let l=[],a=[];for(let f=0;f<this.lines.length;f++)a.push(this.lines.get(f));let u=this.lines.length,h=u-1,c=0,d=n[c];this.lines.length=Math.min(this.lines.maxLength,this.lines.length+o);let _=0;for(let f=Math.min(this.lines.maxLength-1,u+o-1);f>=0;f--)if(d&&d.start>h+_){for(let A=d.newLines.length-1;A>=0;A--)this.lines.set(f--,d.newLines[A]);f++,l.push({index:h+1,amount:d.newLines.length}),_+=d.newLines.length,d=n[++c]}else this.lines.set(f,a[h--]);let p=0;for(let f=l.length-1;f>=0;f--)l[f].index+=p,this.lines.onInsertEmitter.fire(l[f]),p+=l[f].amount;let m=Math.max(0,u+o-this.lines.maxLength);m>0&&this.lines.onTrimEmitter.fire(m)}}translateBufferLineToString(t,e,i=0,r){let n=this.lines.get(t);return n?n.translateToString(e,i,r):""}getWrappedRangeForLine(t){let e=t,i=t;for(;e>0&&this.lines.get(e).isWrapped;)e--;for(;i+1<this.lines.length&&this.lines.get(i+1).isWrapped;)i++;return{first:e,last:i}}setupTabStops(t){for(t!=null?this.tabs[t]||(t=this.prevStop(t)):(this.tabs={},t=0);t<this._cols;t+=this._optionsService.rawOptions.tabStopWidth)this.tabs[t]=!0}prevStop(t){for(t==null&&(t=this.x);!this.tabs[--t]&&t>0;);return t>=this._cols?this._cols-1:t<0?0:t}nextStop(t){for(t==null&&(t=this.x);!this.tabs[++t]&&t<this._cols;);return t>=this._cols?this._cols-1:t<0?0:t}clearMarkers(t){this._isClearing=!0;for(let e=0;e<this.markers.length;e++)this.markers[e].line===t&&(this.markers[e].dispose(),this.markers.splice(e--,1));this._isClearing=!1}clearAllMarkers(){this._isClearing=!0;for(let t=0;t<this.markers.length;t++)this.markers[t].dispose();this.markers.length=0,this._isClearing=!1}addMarker(t){let e=new cn(t);return this.markers.push(e),e.register(this.lines.onTrim(i=>{e.line-=i,e.line<0&&e.dispose()})),e.register(this.lines.onInsert(i=>{e.line>=i.index&&(e.line+=i.amount)})),e.register(this.lines.onDelete(i=>{e.line>=i.index&&e.line<i.index+i.amount&&e.dispose(),e.line>i.index&&(e.line-=i.amount)})),e.register(e.onDispose(()=>this._removeMarker(e))),e}_removeMarker(t){this._isClearing||this.markers.splice(this.markers.indexOf(t),1)}};var hn=class extends D{constructor(e,i){super();this._optionsService=e;this._bufferService=i;this._onBufferActivate=this._register(new v);this.onBufferActivate=this._onBufferActivate.event;this.reset(),this._register(this._optionsService.onSpecificOptionChange("scrollback",()=>this.resize(this._bufferService.cols,this._bufferService.rows))),this._register(this._optionsService.onSpecificOptionChange("tabStopWidth",()=>this.setupTabStops()))}reset(){this._normal=new $i(!0,this._optionsService,this._bufferService),this._normal.fillViewportRows(),this._alt=new $i(!1,this._optionsService,this._bufferService),this._activeBuffer=this._normal,this._onBufferActivate.fire({activeBuffer:this._normal,inactiveBuffer:this._alt}),this.setupTabStops()}get alt(){return this._alt}get active(){return this._activeBuffer}get normal(){return this._normal}activateNormalBuffer(){this._activeBuffer!==this._normal&&(this._normal.x=this._alt.x,this._normal.y=this._alt.y,this._alt.clearAllMarkers(),this._alt.clear(),this._activeBuffer=this._normal,this._onBufferActivate.fire({activeBuffer:this._normal,inactiveBuffer:this._alt}))}activateAltBuffer(e){this._activeBuffer!==this._alt&&(this._alt.fillViewportRows(e),this._alt.x=this._normal.x,this._alt.y=this._normal.y,this._activeBuffer=this._alt,this._onBufferActivate.fire({activeBuffer:this._alt,inactiveBuffer:this._normal}))}resize(e,i){this._normal.resize(e,i),this._alt.resize(e,i),this.setupTabStops(e)}setupTabStops(e){this._normal.setupTabStops(e),this._alt.setupTabStops(e)}};var ks=2,Cs=1,ni=class extends D{constructor(e){super();this.isUserScrolling=!1;this._onResize=this._register(new v);this.onResize=this._onResize.event;this._onScroll=this._register(new v);this.onScroll=this._onScroll.event;this.cols=Math.max(e.rawOptions.cols||0,ks),this.rows=Math.max(e.rawOptions.rows||0,Cs),this.buffers=this._register(new hn(e,this)),this._register(this.buffers.onBufferActivate(i=>{this._onScroll.fire(i.activeBuffer.ydisp)}))}get buffer(){return this.buffers.active}resize(e,i){let r=this.cols!==e,n=this.rows!==i;this.cols=e,this.rows=i,this.buffers.resize(e,i),this._onResize.fire({cols:e,rows:i,colsChanged:r,rowsChanged:n})}reset(){this.buffers.reset(),this.isUserScrolling=!1}scroll(e,i=!1){let r=this.buffer,n;n=this._cachedBlankLine,(!n||n.length!==this.cols||n.getFg(0)!==e.fg||n.getBg(0)!==e.bg)&&(n=r.getBlankLine(e,i),this._cachedBlankLine=n),n.isWrapped=i;let o=r.ybase+r.scrollTop,l=r.ybase+r.scrollBottom;if(r.scrollTop===0){let a=r.lines.isFull;l===r.lines.length-1?a?r.lines.recycle().copyFrom(n):r.lines.push(n.clone()):r.lines.splice(l+1,0,n.clone()),a?this.isUserScrolling&&(r.ydisp=Math.max(r.ydisp-1,0)):(r.ybase++,this.isUserScrolling||r.ydisp++)}else{let a=l-o+1;r.lines.shiftElements(o+1,a-1,-1),r.lines.set(l,n.clone())}this.isUserScrolling||(r.ydisp=r.ybase),this._onScroll.fire(r.ydisp)}scrollLines(e,i){let r=this.buffer;if(e<0){if(r.ydisp===0)return;this.isUserScrolling=!0}else e+r.ydisp>=r.ybase&&(this.isUserScrolling=!1);let n=r.ydisp;r.ydisp=Math.max(Math.min(r.ydisp+e,r.ybase),0),n!==r.ydisp&&(i||this._onScroll.fire(r.ydisp))}};ni=M([S(0,H)],ni);var si={cols:80,rows:24,cursorBlink:!1,cursorStyle:"block",cursorWidth:1,cursorInactiveStyle:"outline",customGlyphs:!0,drawBoldTextInBrightColors:!0,documentOverride:null,fastScrollModifier:"alt",fastScrollSensitivity:5,fontFamily:"monospace",fontSize:15,fontWeight:"normal",fontWeightBold:"bold",ignoreBracketedPasteMode:!1,lineHeight:1,letterSpacing:0,linkHandler:null,logLevel:"off",logger:null,scrollback:1e3,scrollOnEraseInDisplay:!1,scrollOnUserInput:!0,scrollSensitivity:1,screenReaderMode:!1,smoothScrollDuration:0,macOptionIsMeta:!1,macOptionClickForcesSelection:!1,minimumContrastRatio:1,disableStdin:!1,allowProposedApi:!1,allowTransparency:!1,tabStopWidth:8,theme:{},reflowCursorLine:!1,rescaleOverlappingGlyphs:!1,rightClickSelectsWord:Zt,windowOptions:{},windowsMode:!1,windowsPty:{},wordSeparator:" ()[]{}',\"`",altClickMovesCursor:!0,convertEol:!1,termName:"xterm",cancelEvents:!1,overviewRuler:{}},nc=["normal","bold","100","200","300","400","500","600","700","800","900"],dn=class extends D{constructor(e){super();this._onOptionChange=this._register(new v);this.onOptionChange=this._onOptionChange.event;let i={...si};for(let r in e)if(r in i)try{let n=e[r];i[r]=this._sanitizeAndValidateOption(r,n)}catch(n){console.error(n)}this.rawOptions=i,this.options={...i},this._setupOptions(),this._register(C(()=>{this.rawOptions.linkHandler=null,this.rawOptions.documentOverride=null}))}onSpecificOptionChange(e,i){return this.onOptionChange(r=>{r===e&&i(this.rawOptions[e])})}onMultipleOptionChange(e,i){return this.onOptionChange(r=>{e.indexOf(r)!==-1&&i()})}_setupOptions(){let e=r=>{if(!(r in si))throw new Error(`No option with key "${r}"`);return this.rawOptions[r]},i=(r,n)=>{if(!(r in si))throw new Error(`No option with key "${r}"`);n=this._sanitizeAndValidateOption(r,n),this.rawOptions[r]!==n&&(this.rawOptions[r]=n,this._onOptionChange.fire(r))};for(let r in this.rawOptions){let n={get:e.bind(this,r),set:i.bind(this,r)};Object.defineProperty(this.options,r,n)}}_sanitizeAndValidateOption(e,i){switch(e){case"cursorStyle":if(i||(i=si[e]),!sc(i))throw new Error(`"${i}" is not a valid value for ${e}`);break;case"wordSeparator":i||(i=si[e]);break;case"fontWeight":case"fontWeightBold":if(typeof i=="number"&&1<=i&&i<=1e3)break;i=nc.includes(i)?i:si[e];break;case"cursorWidth":i=Math.floor(i);case"lineHeight":case"tabStopWidth":if(i<1)throw new Error(`${e} cannot be less than 1, value: ${i}`);break;case"minimumContrastRatio":i=Math.max(1,Math.min(21,Math.round(i*10)/10));break;case"scrollback":if(i=Math.min(i,4294967295),i<0)throw new Error(`${e} cannot be less than 0, value: ${i}`);break;case"fastScrollSensitivity":case"scrollSensitivity":if(i<=0)throw new Error(`${e} cannot be less than or equal to 0, value: ${i}`);break;case"rows":case"cols":if(!i&&i!==0)throw new Error(`${e} must be numeric, value: ${i}`);break;case"windowsPty":i=i??{};break}return i}};function sc(s){return s==="block"||s==="underline"||s==="bar"}function oi(s,t=5){if(typeof s!="object")return s;let e=Array.isArray(s)?[]:{};for(let i in s)e[i]=t<=1?s[i]:s[i]&&oi(s[i],t-1);return e}var ul=Object.freeze({insertMode:!1}),hl=Object.freeze({applicationCursorKeys:!1,applicationKeypad:!1,bracketedPasteMode:!1,cursorBlink:void 0,cursorStyle:void 0,origin:!1,reverseWraparound:!1,sendFocus:!1,synchronizedOutput:!1,wraparound:!0}),li=class extends D{constructor(e,i,r){super();this._bufferService=e;this._logService=i;this._optionsService=r;this.isCursorInitialized=!1;this.isCursorHidden=!1;this._onData=this._register(new v);this.onData=this._onData.event;this._onUserInput=this._register(new v);this.onUserInput=this._onUserInput.event;this._onBinary=this._register(new v);this.onBinary=this._onBinary.event;this._onRequestScrollToBottom=this._register(new v);this.onRequestScrollToBottom=this._onRequestScrollToBottom.event;this.modes=oi(ul),this.decPrivateModes=oi(hl)}reset(){this.modes=oi(ul),this.decPrivateModes=oi(hl)}triggerDataEvent(e,i=!1){if(this._optionsService.rawOptions.disableStdin)return;let r=this._bufferService.buffer;i&&this._optionsService.rawOptions.scrollOnUserInput&&r.ybase!==r.ydisp&&this._onRequestScrollToBottom.fire(),i&&this._onUserInput.fire(),this._logService.debug(`sending data "${e}"`),this._logService.trace("sending data (codes)",()=>e.split("").map(n=>n.charCodeAt(0))),this._onData.fire(e)}triggerBinaryEvent(e){this._optionsService.rawOptions.disableStdin||(this._logService.debug(`sending binary "${e}"`),this._logService.trace("sending binary (codes)",()=>e.split("").map(i=>i.charCodeAt(0))),this._onBinary.fire(e))}};li=M([S(0,F),S(1,nr),S(2,H)],li);var dl={NONE:{events:0,restrict:()=>!1},X10:{events:1,restrict:s=>s.button===4||s.action!==1?!1:(s.ctrl=!1,s.alt=!1,s.shift=!1,!0)},VT200:{events:19,restrict:s=>s.action!==32},DRAG:{events:23,restrict:s=>!(s.action===32&&s.button===3)},ANY:{events:31,restrict:s=>!0}};function Ms(s,t){let e=(s.ctrl?16:0)|(s.shift?4:0)|(s.alt?8:0);return s.button===4?(e|=64,e|=s.action):(e|=s.button&3,s.button&4&&(e|=64),s.button&8&&(e|=128),s.action===32?e|=32:s.action===0&&!t&&(e|=3)),e}var Ps=String.fromCharCode,fl={DEFAULT:s=>{let t=[Ms(s,!1)+32,s.col+32,s.row+32];return t[0]>255||t[1]>255||t[2]>255?"":`\x1B[M${Ps(t[0])}${Ps(t[1])}${Ps(t[2])}`},SGR:s=>{let t=s.action===0&&s.button!==4?"m":"M";return`\x1B[<${Ms(s,!0)};${s.col};${s.row}${t}`},SGR_PIXELS:s=>{let t=s.action===0&&s.button!==4?"m":"M";return`\x1B[<${Ms(s,!0)};${s.x};${s.y}${t}`}},ai=class extends D{constructor(e,i,r){super();this._bufferService=e;this._coreService=i;this._optionsService=r;this._protocols={};this._encodings={};this._activeProtocol="";this._activeEncoding="";this._lastEvent=null;this._wheelPartialScroll=0;this._onProtocolChange=this._register(new v);this.onProtocolChange=this._onProtocolChange.event;for(let n of Object.keys(dl))this.addProtocol(n,dl[n]);for(let n of Object.keys(fl))this.addEncoding(n,fl[n]);this.reset()}addProtocol(e,i){this._protocols[e]=i}addEncoding(e,i){this._encodings[e]=i}get activeProtocol(){return this._activeProtocol}get areMouseEventsActive(){return this._protocols[this._activeProtocol].events!==0}set activeProtocol(e){if(!this._protocols[e])throw new Error(`unknown protocol "${e}"`);this._activeProtocol=e,this._onProtocolChange.fire(this._protocols[e].events)}get activeEncoding(){return this._activeEncoding}set activeEncoding(e){if(!this._encodings[e])throw new Error(`unknown encoding "${e}"`);this._activeEncoding=e}reset(){this.activeProtocol="NONE",this.activeEncoding="DEFAULT",this._lastEvent=null,this._wheelPartialScroll=0}consumeWheelEvent(e,i,r){if(e.deltaY===0||e.shiftKey||i===void 0||r===void 0)return 0;let n=i/r,o=this._applyScrollModifier(e.deltaY,e);return e.deltaMode===WheelEvent.DOM_DELTA_PIXEL?(o/=n+0,Math.abs(e.deltaY)<50&&(o*=.3),this._wheelPartialScroll+=o,o=Math.floor(Math.abs(this._wheelPartialScroll))*(this._wheelPartialScroll>0?1:-1),this._wheelPartialScroll%=1):e.deltaMode===WheelEvent.DOM_DELTA_PAGE&&(o*=this._bufferService.rows),o}_applyScrollModifier(e,i){return i.altKey||i.ctrlKey||i.shiftKey?e*this._optionsService.rawOptions.fastScrollSensitivity*this._optionsService.rawOptions.scrollSensitivity:e*this._optionsService.rawOptions.scrollSensitivity}triggerMouseEvent(e){if(e.col<0||e.col>=this._bufferService.cols||e.row<0||e.row>=this._bufferService.rows||e.button===4&&e.action===32||e.button===3&&e.action!==32||e.button!==4&&(e.action===2||e.action===3)||(e.col++,e.row++,e.action===32&&this._lastEvent&&this._equalEvents(this._lastEvent,e,this._activeEncoding==="SGR_PIXELS"))||!this._protocols[this._activeProtocol].restrict(e))return!1;let i=this._encodings[this._activeEncoding](e);return i&&(this._activeEncoding==="DEFAULT"?this._coreService.triggerBinaryEvent(i):this._coreService.triggerDataEvent(i,!0)),this._lastEvent=e,!0}explainEvents(e){return{down:!!(e&1),up:!!(e&2),drag:!!(e&4),move:!!(e&8),wheel:!!(e&16)}}_equalEvents(e,i,r){if(r){if(e.x!==i.x||e.y!==i.y)return!1}else if(e.col!==i.col||e.row!==i.row)return!1;return!(e.button!==i.button||e.action!==i.action||e.ctrl!==i.ctrl||e.alt!==i.alt||e.shift!==i.shift)}};ai=M([S(0,F),S(1,ge),S(2,H)],ai);var Os=[[768,879],[1155,1158],[1160,1161],[1425,1469],[1471,1471],[1473,1474],[1476,1477],[1479,1479],[1536,1539],[1552,1557],[1611,1630],[1648,1648],[1750,1764],[1767,1768],[1770,1773],[1807,1807],[1809,1809],[1840,1866],[1958,1968],[2027,2035],[2305,2306],[2364,2364],[2369,2376],[2381,2381],[2385,2388],[2402,2403],[2433,2433],[2492,2492],[2497,2500],[2509,2509],[2530,2531],[2561,2562],[2620,2620],[2625,2626],[2631,2632],[2635,2637],[2672,2673],[2689,2690],[2748,2748],[2753,2757],[2759,2760],[2765,2765],[2786,2787],[2817,2817],[2876,2876],[2879,2879],[2881,2883],[2893,2893],[2902,2902],[2946,2946],[3008,3008],[3021,3021],[3134,3136],[3142,3144],[3146,3149],[3157,3158],[3260,3260],[3263,3263],[3270,3270],[3276,3277],[3298,3299],[3393,3395],[3405,3405],[3530,3530],[3538,3540],[3542,3542],[3633,3633],[3636,3642],[3655,3662],[3761,3761],[3764,3769],[3771,3772],[3784,3789],[3864,3865],[3893,3893],[3895,3895],[3897,3897],[3953,3966],[3968,3972],[3974,3975],[3984,3991],[3993,4028],[4038,4038],[4141,4144],[4146,4146],[4150,4151],[4153,4153],[4184,4185],[4448,4607],[4959,4959],[5906,5908],[5938,5940],[5970,5971],[6002,6003],[6068,6069],[6071,6077],[6086,6086],[6089,6099],[6109,6109],[6155,6157],[6313,6313],[6432,6434],[6439,6440],[6450,6450],[6457,6459],[6679,6680],[6912,6915],[6964,6964],[6966,6970],[6972,6972],[6978,6978],[7019,7027],[7616,7626],[7678,7679],[8203,8207],[8234,8238],[8288,8291],[8298,8303],[8400,8431],[12330,12335],[12441,12442],[43014,43014],[43019,43019],[43045,43046],[64286,64286],[65024,65039],[65056,65059],[65279,65279],[65529,65531]],ac=[[68097,68099],[68101,68102],[68108,68111],[68152,68154],[68159,68159],[119143,119145],[119155,119170],[119173,119179],[119210,119213],[119362,119364],[917505,917505],[917536,917631],[917760,917999]],se;function cc(s,t){let e=0,i=t.length-1,r;if(s<t[0][0]||s>t[i][1])return!1;for(;i>=e;)if(r=e+i>>1,s>t[r][1])e=r+1;else if(s<t[r][0])i=r-1;else return!0;return!1}var fn=class{constructor(){this.version="6";if(!se){se=new Uint8Array(65536),se.fill(1),se[0]=0,se.fill(0,1,32),se.fill(0,127,160),se.fill(2,4352,4448),se[9001]=2,se[9002]=2,se.fill(2,11904,42192),se[12351]=1,se.fill(2,44032,55204),se.fill(2,63744,64256),se.fill(2,65040,65050),se.fill(2,65072,65136),se.fill(2,65280,65377),se.fill(2,65504,65511);for(let t=0;t<Os.length;++t)se.fill(0,Os[t][0],Os[t][1]+1)}}wcwidth(t){return t<32?0:t<127?1:t<65536?se[t]:cc(t,ac)?0:t>=131072&&t<=196605||t>=196608&&t<=262141?2:1}charProperties(t,e){let i=this.wcwidth(t),r=i===0&&e!==0;if(r){let n=Ae.extractWidth(e);n===0?r=!1:n>i&&(i=n)}return Ae.createPropertyValue(0,i,r)}};var Ae=class s{constructor(){this._providers=Object.create(null);this._active="";this._onChange=new v;this.onChange=this._onChange.event;let t=new fn;this.register(t),this._active=t.version,this._activeProvider=t}static extractShouldJoin(t){return(t&1)!==0}static extractWidth(t){return t>>1&3}static extractCharKind(t){return t>>3}static createPropertyValue(t,e,i=!1){return(t&16777215)<<3|(e&3)<<1|(i?1:0)}dispose(){this._onChange.dispose()}get versions(){return Object.keys(this._providers)}get activeVersion(){return this._active}set activeVersion(t){if(!this._providers[t])throw new Error(`unknown Unicode version "${t}"`);this._active=t,this._activeProvider=this._providers[t],this._onChange.fire(t)}register(t){this._providers[t.version]=t}wcwidth(t){return this._activeProvider.wcwidth(t)}getStringCellWidth(t){let e=0,i=0,r=t.length;for(let n=0;n<r;++n){let o=t.charCodeAt(n);if(55296<=o&&o<=56319){if(++n>=r)return e+this.wcwidth(o);let u=t.charCodeAt(n);56320<=u&&u<=57343?o=(o-55296)*1024+u-56320+65536:e+=this.wcwidth(u)}let l=this.charProperties(o,i),a=s.extractWidth(l);s.extractShouldJoin(l)&&(a-=s.extractWidth(i)),e+=a,i=l}return e}charProperties(t,e){return this._activeProvider.charProperties(t,e)}};var pn=class{constructor(){this.glevel=0;this._charsets=[]}reset(){this.charset=void 0,this._charsets=[],this.glevel=0}setgLevel(t){this.glevel=t,this.charset=this._charsets[t]}setgCharset(t,e){this._charsets[t]=e,this.glevel===t&&(this.charset=e)}};function Bs(s){let e=s.buffer.lines.get(s.buffer.ybase+s.buffer.y-1)?.get(s.cols-1),i=s.buffer.lines.get(s.buffer.ybase+s.buffer.y);i&&e&&(i.isWrapped=e[3]!==0&&e[3]!==32)}var Vi=2147483647,uc=256,ci=class s{constructor(t=32,e=32){this.maxLength=t;this.maxSubParamsLength=e;if(e>uc)throw new Error("maxSubParamsLength must not be greater than 256");this.params=new Int32Array(t),this.length=0,this._subParams=new Int32Array(e),this._subParamsLength=0,this._subParamsIdx=new Uint16Array(t),this._rejectDigits=!1,this._rejectSubDigits=!1,this._digitIsSub=!1}static fromArray(t){let e=new s;if(!t.length)return e;for(let i=Array.isArray(t[0])?1:0;i<t.length;++i){let r=t[i];if(Array.isArray(r))for(let n=0;n<r.length;++n)e.addSubParam(r[n]);else e.addParam(r)}return e}clone(){let t=new s(this.maxLength,this.maxSubParamsLength);return t.params.set(this.params),t.length=this.length,t._subParams.set(this._subParams),t._subParamsLength=this._subParamsLength,t._subParamsIdx.set(this._subParamsIdx),t._rejectDigits=this._rejectDigits,t._rejectSubDigits=this._rejectSubDigits,t._digitIsSub=this._digitIsSub,t}toArray(){let t=[];for(let e=0;e<this.length;++e){t.push(this.params[e]);let i=this._subParamsIdx[e]>>8,r=this._subParamsIdx[e]&255;r-i>0&&t.push(Array.prototype.slice.call(this._subParams,i,r))}return t}reset(){this.length=0,this._subParamsLength=0,this._rejectDigits=!1,this._rejectSubDigits=!1,this._digitIsSub=!1}addParam(t){if(this._digitIsSub=!1,this.length>=this.maxLength){this._rejectDigits=!0;return}if(t<-1)throw new Error("values lesser than -1 are not allowed");this._subParamsIdx[this.length]=this._subParamsLength<<8|this._subParamsLength,this.params[this.length++]=t>Vi?Vi:t}addSubParam(t){if(this._digitIsSub=!0,!!this.length){if(this._rejectDigits||this._subParamsLength>=this.maxSubParamsLength){this._rejectSubDigits=!0;return}if(t<-1)throw new Error("values lesser than -1 are not allowed");this._subParams[this._subParamsLength++]=t>Vi?Vi:t,this._subParamsIdx[this.length-1]++}}hasSubParams(t){return(this._subParamsIdx[t]&255)-(this._subParamsIdx[t]>>8)>0}getSubParams(t){let e=this._subParamsIdx[t]>>8,i=this._subParamsIdx[t]&255;return i-e>0?this._subParams.subarray(e,i):null}getSubParamsAll(){let t={};for(let e=0;e<this.length;++e){let i=this._subParamsIdx[e]>>8,r=this._subParamsIdx[e]&255;r-i>0&&(t[e]=this._subParams.slice(i,r))}return t}addDigit(t){let e;if(this._rejectDigits||!(e=this._digitIsSub?this._subParamsLength:this.length)||this._digitIsSub&&this._rejectSubDigits)return;let i=this._digitIsSub?this._subParams:this.params,r=i[e-1];i[e-1]=~r?Math.min(r*10+t,Vi):t}};var qi=[],mn=class{constructor(){this._state=0;this._active=qi;this._id=-1;this._handlers=Object.create(null);this._handlerFb=()=>{};this._stack={paused:!1,loopPosition:0,fallThrough:!1}}registerHandler(t,e){this._handlers[t]===void 0&&(this._handlers[t]=[]);let i=this._handlers[t];return i.push(e),{dispose:()=>{let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}}clearHandler(t){this._handlers[t]&&delete this._handlers[t]}setHandlerFallback(t){this._handlerFb=t}dispose(){this._handlers=Object.create(null),this._handlerFb=()=>{},this._active=qi}reset(){if(this._state===2)for(let t=this._stack.paused?this._stack.loopPosition-1:this._active.length-1;t>=0;--t)this._active[t].end(!1);this._stack.paused=!1,this._active=qi,this._id=-1,this._state=0}_start(){if(this._active=this._handlers[this._id]||qi,!this._active.length)this._handlerFb(this._id,"START");else for(let t=this._active.length-1;t>=0;t--)this._active[t].start()}_put(t,e,i){if(!this._active.length)this._handlerFb(this._id,"PUT",It(t,e,i));else for(let r=this._active.length-1;r>=0;r--)this._active[r].put(t,e,i)}start(){this.reset(),this._state=1}put(t,e,i){if(this._state!==3){if(this._state===1)for(;e<i;){let r=t[e++];if(r===59){this._state=2,this._start();break}if(r<48||57<r){this._state=3;return}this._id===-1&&(this._id=0),this._id=this._id*10+r-48}this._state===2&&i-e>0&&this._put(t,e,i)}}end(t,e=!0){if(this._state!==0){if(this._state!==3)if(this._state===1&&this._start(),!this._active.length)this._handlerFb(this._id,"END",t);else{let i=!1,r=this._active.length-1,n=!1;if(this._stack.paused&&(r=this._stack.loopPosition-1,i=e,n=this._stack.fallThrough,this._stack.paused=!1),!n&&i===!1){for(;r>=0&&(i=this._active[r].end(t),i!==!0);r--)if(i instanceof Promise)return this._stack.paused=!0,this._stack.loopPosition=r,this._stack.fallThrough=!1,i;r--}for(;r>=0;r--)if(i=this._active[r].end(!1),i instanceof Promise)return this._stack.paused=!0,this._stack.loopPosition=r,this._stack.fallThrough=!0,i}this._active=qi,this._id=-1,this._state=0}}},pe=class{constructor(t){this._handler=t;this._data="";this._hitLimit=!1}start(){this._data="",this._hitLimit=!1}put(t,e,i){this._hitLimit||(this._data+=It(t,e,i),this._data.length>65536&&(this._data="",this._hitLimit=!0))}end(t){let e=!1;if(this._hitLimit)e=!1;else if(t&&(e=this._handler(this._data),e instanceof Promise))return e.then(i=>(this._data="",this._hitLimit=!1,i));return this._data="",this._hitLimit=!1,e}};var Yi=[],_n=class{constructor(){this._handlers=Object.create(null);this._active=Yi;this._ident=0;this._handlerFb=()=>{};this._stack={paused:!1,loopPosition:0,fallThrough:!1}}dispose(){this._handlers=Object.create(null),this._handlerFb=()=>{},this._active=Yi}registerHandler(t,e){this._handlers[t]===void 0&&(this._handlers[t]=[]);let i=this._handlers[t];return i.push(e),{dispose:()=>{let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}}clearHandler(t){this._handlers[t]&&delete this._handlers[t]}setHandlerFallback(t){this._handlerFb=t}reset(){if(this._active.length)for(let t=this._stack.paused?this._stack.loopPosition-1:this._active.length-1;t>=0;--t)this._active[t].unhook(!1);this._stack.paused=!1,this._active=Yi,this._ident=0}hook(t,e){if(this.reset(),this._ident=t,this._active=this._handlers[t]||Yi,!this._active.length)this._handlerFb(this._ident,"HOOK",e);else for(let i=this._active.length-1;i>=0;i--)this._active[i].hook(e)}put(t,e,i){if(!this._active.length)this._handlerFb(this._ident,"PUT",It(t,e,i));else for(let r=this._active.length-1;r>=0;r--)this._active[r].put(t,e,i)}unhook(t,e=!0){if(!this._active.length)this._handlerFb(this._ident,"UNHOOK",t);else{let i=!1,r=this._active.length-1,n=!1;if(this._stack.paused&&(r=this._stack.loopPosition-1,i=e,n=this._stack.fallThrough,this._stack.paused=!1),!n&&i===!1){for(;r>=0&&(i=this._active[r].unhook(t),i!==!0);r--)if(i instanceof Promise)return this._stack.paused=!0,this._stack.loopPosition=r,this._stack.fallThrough=!1,i;r--}for(;r>=0;r--)if(i=this._active[r].unhook(!1),i instanceof Promise)return this._stack.paused=!0,this._stack.loopPosition=r,this._stack.fallThrough=!0,i}this._active=Yi,this._ident=0}},ji=new ci;ji.addParam(0);var Xi=class{constructor(t){this._handler=t;this._data="";this._params=ji;this._hitLimit=!1}hook(t){this._params=t.length>1||t.params[0]?t.clone():ji,this._data="",this._hitLimit=!1}put(t,e,i){this._hitLimit||(this._data+=It(t,e,i),this._data.length>65536&&(this._data="",this._hitLimit=!0))}unhook(t){let e=!1;if(this._hitLimit)e=!1;else if(t&&(e=this._handler(this._data,this._params),e instanceof Promise))return e.then(i=>(this._params=ji,this._data="",this._hitLimit=!1,i));return this._params=ji,this._data="",this._hitLimit=!1,e}};var Fs=class{constructor(t){this.table=new Uint8Array(t)}setDefault(t,e){this.table.fill(t<<4|e)}add(t,e,i,r){this.table[e<<8|t]=i<<4|r}addMany(t,e,i,r){for(let n=0;n<t.length;n++)this.table[e<<8|t[n]]=i<<4|r}},ke=160,hc=function(){let s=new Fs(4095),e=Array.apply(null,Array(256)).map((a,u)=>u),i=(a,u)=>e.slice(a,u),r=i(32,127),n=i(0,24);n.push(25),n.push.apply(n,i(28,32));let o=i(0,14),l;s.setDefault(1,0),s.addMany(r,0,2,0);for(l in o)s.addMany([24,26,153,154],l,3,0),s.addMany(i(128,144),l,3,0),s.addMany(i(144,152),l,3,0),s.add(156,l,0,0),s.add(27,l,11,1),s.add(157,l,4,8),s.addMany([152,158,159],l,0,7),s.add(155,l,11,3),s.add(144,l,11,9);return s.addMany(n,0,3,0),s.addMany(n,1,3,1),s.add(127,1,0,1),s.addMany(n,8,0,8),s.addMany(n,3,3,3),s.add(127,3,0,3),s.addMany(n,4,3,4),s.add(127,4,0,4),s.addMany(n,6,3,6),s.addMany(n,5,3,5),s.add(127,5,0,5),s.addMany(n,2,3,2),s.add(127,2,0,2),s.add(93,1,4,8),s.addMany(r,8,5,8),s.add(127,8,5,8),s.addMany([156,27,24,26,7],8,6,0),s.addMany(i(28,32),8,0,8),s.addMany([88,94,95],1,0,7),s.addMany(r,7,0,7),s.addMany(n,7,0,7),s.add(156,7,0,0),s.add(127,7,0,7),s.add(91,1,11,3),s.addMany(i(64,127),3,7,0),s.addMany(i(48,60),3,8,4),s.addMany([60,61,62,63],3,9,4),s.addMany(i(48,60),4,8,4),s.addMany(i(64,127),4,7,0),s.addMany([60,61,62,63],4,0,6),s.addMany(i(32,64),6,0,6),s.add(127,6,0,6),s.addMany(i(64,127),6,0,0),s.addMany(i(32,48),3,9,5),s.addMany(i(32,48),5,9,5),s.addMany(i(48,64),5,0,6),s.addMany(i(64,127),5,7,0),s.addMany(i(32,48),4,9,5),s.addMany(i(32,48),1,9,2),s.addMany(i(32,48),2,9,2),s.addMany(i(48,127),2,10,0),s.addMany(i(48,80),1,10,0),s.addMany(i(81,88),1,10,0),s.addMany([89,90,92],1,10,0),s.addMany(i(96,127),1,10,0),s.add(80,1,11,9),s.addMany(n,9,0,9),s.add(127,9,0,9),s.addMany(i(28,32),9,0,9),s.addMany(i(32,48),9,9,12),s.addMany(i(48,60),9,8,10),s.addMany([60,61,62,63],9,9,10),s.addMany(n,11,0,11),s.addMany(i(32,128),11,0,11),s.addMany(i(28,32),11,0,11),s.addMany(n,10,0,10),s.add(127,10,0,10),s.addMany(i(28,32),10,0,10),s.addMany(i(48,60),10,8,10),s.addMany([60,61,62,63],10,0,11),s.addMany(i(32,48),10,9,12),s.addMany(n,12,0,12),s.add(127,12,0,12),s.addMany(i(28,32),12,0,12),s.addMany(i(32,48),12,9,12),s.addMany(i(48,64),12,0,11),s.addMany(i(64,127),12,12,13),s.addMany(i(64,127),10,12,13),s.addMany(i(64,127),9,12,13),s.addMany(n,13,13,13),s.addMany(r,13,13,13),s.add(127,13,0,13),s.addMany([27,156,24,26],13,14,0),s.add(ke,0,2,0),s.add(ke,8,5,8),s.add(ke,6,0,6),s.add(ke,11,0,11),s.add(ke,13,13,13),s}(),bn=class extends D{constructor(e=hc){super();this._transitions=e;this._parseStack={state:0,handlers:[],handlerPos:0,transition:0,chunkPos:0};this.initialState=0,this.currentState=this.initialState,this._params=new ci,this._params.addParam(0),this._collect=0,this.precedingJoinState=0,this._printHandlerFb=(i,r,n)=>{},this._executeHandlerFb=i=>{},this._csiHandlerFb=(i,r)=>{},this._escHandlerFb=i=>{},this._errorHandlerFb=i=>i,this._printHandler=this._printHandlerFb,this._executeHandlers=Object.create(null),this._csiHandlers=Object.create(null),this._escHandlers=Object.create(null),this._register(C(()=>{this._csiHandlers=Object.create(null),this._executeHandlers=Object.create(null),this._escHandlers=Object.create(null)})),this._oscParser=this._register(new mn),this._dcsParser=this._register(new _n),this._errorHandler=this._errorHandlerFb,this.registerEscHandler({final:"\\"},()=>!0)}_identifier(e,i=[64,126]){let r=0;if(e.prefix){if(e.prefix.length>1)throw new Error("only one byte as prefix supported");if(r=e.prefix.charCodeAt(0),r&&60>r||r>63)throw new Error("prefix must be in range 0x3c .. 0x3f")}if(e.intermediates){if(e.intermediates.length>2)throw new Error("only two bytes as intermediates are supported");for(let o=0;o<e.intermediates.length;++o){let l=e.intermediates.charCodeAt(o);if(32>l||l>47)throw new Error("intermediate must be in range 0x20 .. 0x2f");r<<=8,r|=l}}if(e.final.length!==1)throw new Error("final must be a single byte");let n=e.final.charCodeAt(0);if(i[0]>n||n>i[1])throw new Error(`final must be in range ${i[0]} .. ${i[1]}`);return r<<=8,r|=n,r}identToString(e){let i=[];for(;e;)i.push(String.fromCharCode(e&255)),e>>=8;return i.reverse().join("")}setPrintHandler(e){this._printHandler=e}clearPrintHandler(){this._printHandler=this._printHandlerFb}registerEscHandler(e,i){let r=this._identifier(e,[48,126]);this._escHandlers[r]===void 0&&(this._escHandlers[r]=[]);let n=this._escHandlers[r];return n.push(i),{dispose:()=>{let o=n.indexOf(i);o!==-1&&n.splice(o,1)}}}clearEscHandler(e){this._escHandlers[this._identifier(e,[48,126])]&&delete this._escHandlers[this._identifier(e,[48,126])]}setEscHandlerFallback(e){this._escHandlerFb=e}setExecuteHandler(e,i){this._executeHandlers[e.charCodeAt(0)]=i}clearExecuteHandler(e){this._executeHandlers[e.charCodeAt(0)]&&delete this._executeHandlers[e.charCodeAt(0)]}setExecuteHandlerFallback(e){this._executeHandlerFb=e}registerCsiHandler(e,i){let r=this._identifier(e);this._csiHandlers[r]===void 0&&(this._csiHandlers[r]=[]);let n=this._csiHandlers[r];return n.push(i),{dispose:()=>{let o=n.indexOf(i);o!==-1&&n.splice(o,1)}}}clearCsiHandler(e){this._csiHandlers[this._identifier(e)]&&delete this._csiHandlers[this._identifier(e)]}setCsiHandlerFallback(e){this._csiHandlerFb=e}registerDcsHandler(e,i){return this._dcsParser.registerHandler(this._identifier(e),i)}clearDcsHandler(e){this._dcsParser.clearHandler(this._identifier(e))}setDcsHandlerFallback(e){this._dcsParser.setHandlerFallback(e)}registerOscHandler(e,i){return this._oscParser.registerHandler(e,i)}clearOscHandler(e){this._oscParser.clearHandler(e)}setOscHandlerFallback(e){this._oscParser.setHandlerFallback(e)}setErrorHandler(e){this._errorHandler=e}clearErrorHandler(){this._errorHandler=this._errorHandlerFb}reset(){this.currentState=this.initialState,this._oscParser.reset(),this._dcsParser.reset(),this._params.reset(),this._params.addParam(0),this._collect=0,this.precedingJoinState=0,this._parseStack.state!==0&&(this._parseStack.state=2,this._parseStack.handlers=[])}_preserveStack(e,i,r,n,o){this._parseStack.state=e,this._parseStack.handlers=i,this._parseStack.handlerPos=r,this._parseStack.transition=n,this._parseStack.chunkPos=o}parse(e,i,r){let n=0,o=0,l=0,a;if(this._parseStack.state)if(this._parseStack.state===2)this._parseStack.state=0,l=this._parseStack.chunkPos+1;else{if(r===void 0||this._parseStack.state===1)throw this._parseStack.state=1,new Error("improper continuation due to previous async handler, giving up parsing");let u=this._parseStack.handlers,h=this._parseStack.handlerPos-1;switch(this._parseStack.state){case 3:if(r===!1&&h>-1){for(;h>=0&&(a=u[h](this._params),a!==!0);h--)if(a instanceof Promise)return this._parseStack.handlerPos=h,a}this._parseStack.handlers=[];break;case 4:if(r===!1&&h>-1){for(;h>=0&&(a=u[h](),a!==!0);h--)if(a instanceof Promise)return this._parseStack.handlerPos=h,a}this._parseStack.handlers=[];break;case 6:if(n=e[this._parseStack.chunkPos],a=this._dcsParser.unhook(n!==24&&n!==26,r),a)return a;n===27&&(this._parseStack.transition|=1),this._params.reset(),this._params.addParam(0),this._collect=0;break;case 5:if(n=e[this._parseStack.chunkPos],a=this._oscParser.end(n!==24&&n!==26,r),a)return a;n===27&&(this._parseStack.transition|=1),this._params.reset(),this._params.addParam(0),this._collect=0;break}this._parseStack.state=0,l=this._parseStack.chunkPos+1,this.precedingJoinState=0,this.currentState=this._parseStack.transition&15}for(let u=l;u<i;++u){switch(n=e[u],o=this._transitions.table[this.currentState<<8|(n<160?n:ke)],o>>4){case 2:for(let m=u+1;;++m){if(m>=i||(n=e[m])<32||n>126&&n<ke){this._printHandler(e,u,m),u=m-1;break}if(++m>=i||(n=e[m])<32||n>126&&n<ke){this._printHandler(e,u,m),u=m-1;break}if(++m>=i||(n=e[m])<32||n>126&&n<ke){this._printHandler(e,u,m),u=m-1;break}if(++m>=i||(n=e[m])<32||n>126&&n<ke){this._printHandler(e,u,m),u=m-1;break}}break;case 3:this._executeHandlers[n]?this._executeHandlers[n]():this._executeHandlerFb(n),this.precedingJoinState=0;break;case 0:break;case 1:if(this._errorHandler({position:u,code:n,currentState:this.currentState,collect:this._collect,params:this._params,abort:!1}).abort)return;break;case 7:let c=this._csiHandlers[this._collect<<8|n],d=c?c.length-1:-1;for(;d>=0&&(a=c[d](this._params),a!==!0);d--)if(a instanceof Promise)return this._preserveStack(3,c,d,o,u),a;d<0&&this._csiHandlerFb(this._collect<<8|n,this._params),this.precedingJoinState=0;break;case 8:do switch(n){case 59:this._params.addParam(0);break;case 58:this._params.addSubParam(-1);break;default:this._params.addDigit(n-48)}while(++u<i&&(n=e[u])>47&&n<60);u--;break;case 9:this._collect<<=8,this._collect|=n;break;case 10:let _=this._escHandlers[this._collect<<8|n],p=_?_.length-1:-1;for(;p>=0&&(a=_[p](),a!==!0);p--)if(a instanceof Promise)return this._preserveStack(4,_,p,o,u),a;p<0&&this._escHandlerFb(this._collect<<8|n),this.precedingJoinState=0;break;case 11:this._params.reset(),this._params.addParam(0),this._collect=0;break;case 12:this._dcsParser.hook(this._collect<<8|n,this._params);break;case 13:for(let m=u+1;;++m)if(m>=i||(n=e[m])===24||n===26||n===27||n>127&&n<ke){this._dcsParser.put(e,u,m),u=m-1;break}break;case 14:if(a=this._dcsParser.unhook(n!==24&&n!==26),a)return this._preserveStack(6,[],0,o,u),a;n===27&&(o|=1),this._params.reset(),this._params.addParam(0),this._collect=0,this.precedingJoinState=0;break;case 4:this._oscParser.start();break;case 5:for(let m=u+1;;m++)if(m>=i||(n=e[m])<32||n>127&&n<ke){this._oscParser.put(e,u,m),u=m-1;break}break;case 6:if(a=this._oscParser.end(n!==24&&n!==26),a)return this._preserveStack(5,[],0,o,u),a;n===27&&(o|=1),this._params.reset(),this._params.addParam(0),this._collect=0,this.precedingJoinState=0;break}this.currentState=o&15}}};var dc=/^([\da-f])\/([\da-f])\/([\da-f])$|^([\da-f]{2})\/([\da-f]{2})\/([\da-f]{2})$|^([\da-f]{3})\/([\da-f]{3})\/([\da-f]{3})$|^([\da-f]{4})\/([\da-f]{4})\/([\da-f]{4})$/,fc=/^[\da-f]+$/;function Ws(s){if(!s)return;let t=s.toLowerCase();if(t.indexOf("rgb:")===0){t=t.slice(4);let e=dc.exec(t);if(e){let i=e[1]?15:e[4]?255:e[7]?4095:65535;return[Math.round(parseInt(e[1]||e[4]||e[7]||e[10],16)/i*255),Math.round(parseInt(e[2]||e[5]||e[8]||e[11],16)/i*255),Math.round(parseInt(e[3]||e[6]||e[9]||e[12],16)/i*255)]}}else if(t.indexOf("#")===0&&(t=t.slice(1),fc.exec(t)&&[3,6,9,12].includes(t.length))){let e=t.length/3,i=[0,0,0];for(let r=0;r<3;++r){let n=parseInt(t.slice(e*r,e*r+e),16);i[r]=e===1?n<<4:e===2?n:e===3?n>>4:n>>8}return i}}function Hs(s,t){let e=s.toString(16),i=e.length<2?"0"+e:e;switch(t){case 4:return e[0];case 8:return i;case 12:return(i+i).slice(0,3);default:return i+i}}function ml(s,t=16){let[e,i,r]=s;return`rgb:${Hs(e,t)}/${Hs(i,t)}/${Hs(r,t)}`}var mc={"(":0,")":1,"*":2,"+":3,"-":1,".":2},ut=131072,_l=10;function bl(s,t){if(s>24)return t.setWinLines||!1;switch(s){case 1:return!!t.restoreWin;case 2:return!!t.minimizeWin;case 3:return!!t.setWinPosition;case 4:return!!t.setWinSizePixels;case 5:return!!t.raiseWin;case 6:return!!t.lowerWin;case 7:return!!t.refreshWin;case 8:return!!t.setWinSizeChars;case 9:return!!t.maximizeWin;case 10:return!!t.fullscreenWin;case 11:return!!t.getWinState;case 13:return!!t.getWinPosition;case 14:return!!t.getWinSizePixels;case 15:return!!t.getScreenSizePixels;case 16:return!!t.getCellSizePixels;case 18:return!!t.getWinSizeChars;case 19:return!!t.getScreenSizeChars;case 20:return!!t.getIconTitle;case 21:return!!t.getWinTitle;case 22:return!!t.pushTitle;case 23:return!!t.popTitle;case 24:return!!t.setWinLines}return!1}var vl=5e3,gl=0,vn=class extends D{constructor(e,i,r,n,o,l,a,u,h=new bn){super();this._bufferService=e;this._charsetService=i;this._coreService=r;this._logService=n;this._optionsService=o;this._oscLinkService=l;this._coreMouseService=a;this._unicodeService=u;this._parser=h;this._parseBuffer=new Uint32Array(4096);this._stringDecoder=new er;this._utf8Decoder=new tr;this._windowTitle="";this._iconName="";this._windowTitleStack=[];this._iconNameStack=[];this._curAttrData=X.clone();this._eraseAttrDataInternal=X.clone();this._onRequestBell=this._register(new v);this.onRequestBell=this._onRequestBell.event;this._onRequestRefreshRows=this._register(new v);this.onRequestRefreshRows=this._onRequestRefreshRows.event;this._onRequestReset=this._register(new v);this.onRequestReset=this._onRequestReset.event;this._onRequestSendFocus=this._register(new v);this.onRequestSendFocus=this._onRequestSendFocus.event;this._onRequestSyncScrollBar=this._register(new v);this.onRequestSyncScrollBar=this._onRequestSyncScrollBar.event;this._onRequestWindowsOptionsReport=this._register(new v);this.onRequestWindowsOptionsReport=this._onRequestWindowsOptionsReport.event;this._onA11yChar=this._register(new v);this.onA11yChar=this._onA11yChar.event;this._onA11yTab=this._register(new v);this.onA11yTab=this._onA11yTab.event;this._onCursorMove=this._register(new v);this.onCursorMove=this._onCursorMove.event;this._onLineFeed=this._register(new v);this.onLineFeed=this._onLineFeed.event;this._onScroll=this._register(new v);this.onScroll=this._onScroll.event;this._onTitleChange=this._register(new v);this.onTitleChange=this._onTitleChange.event;this._onColor=this._register(new v);this.onColor=this._onColor.event;this._parseStack={paused:!1,cursorStartX:0,cursorStartY:0,decodedLength:0,position:0};this._specialColors=[256,257,258];this._register(this._parser),this._dirtyRowTracker=new Zi(this._bufferService),this._activeBuffer=this._bufferService.buffer,this._register(this._bufferService.buffers.onBufferActivate(c=>this._activeBuffer=c.activeBuffer)),this._parser.setCsiHandlerFallback((c,d)=>{this._logService.debug("Unknown CSI code: ",{identifier:this._parser.identToString(c),params:d.toArray()})}),this._parser.setEscHandlerFallback(c=>{this._logService.debug("Unknown ESC code: ",{identifier:this._parser.identToString(c)})}),this._parser.setExecuteHandlerFallback(c=>{this._logService.debug("Unknown EXECUTE code: ",{code:c})}),this._parser.setOscHandlerFallback((c,d,_)=>{this._logService.debug("Unknown OSC code: ",{identifier:c,action:d,data:_})}),this._parser.setDcsHandlerFallback((c,d,_)=>{d==="HOOK"&&(_=_.toArray()),this._logService.debug("Unknown DCS code: ",{identifier:this._parser.identToString(c),action:d,payload:_})}),this._parser.setPrintHandler((c,d,_)=>this.print(c,d,_)),this._parser.registerCsiHandler({final:"@"},c=>this.insertChars(c)),this._parser.registerCsiHandler({intermediates:" ",final:"@"},c=>this.scrollLeft(c)),this._parser.registerCsiHandler({final:"A"},c=>this.cursorUp(c)),this._parser.registerCsiHandler({intermediates:" ",final:"A"},c=>this.scrollRight(c)),this._parser.registerCsiHandler({final:"B"},c=>this.cursorDown(c)),this._parser.registerCsiHandler({final:"C"},c=>this.cursorForward(c)),this._parser.registerCsiHandler({final:"D"},c=>this.cursorBackward(c)),this._parser.registerCsiHandler({final:"E"},c=>this.cursorNextLine(c)),this._parser.registerCsiHandler({final:"F"},c=>this.cursorPrecedingLine(c)),this._parser.registerCsiHandler({final:"G"},c=>this.cursorCharAbsolute(c)),this._parser.registerCsiHandler({final:"H"},c=>this.cursorPosition(c)),this._parser.registerCsiHandler({final:"I"},c=>this.cursorForwardTab(c)),this._parser.registerCsiHandler({final:"J"},c=>this.eraseInDisplay(c,!1)),this._parser.registerCsiHandler({prefix:"?",final:"J"},c=>this.eraseInDisplay(c,!0)),this._parser.registerCsiHandler({final:"K"},c=>this.eraseInLine(c,!1)),this._parser.registerCsiHandler({prefix:"?",final:"K"},c=>this.eraseInLine(c,!0)),this._parser.registerCsiHandler({final:"L"},c=>this.insertLines(c)),this._parser.registerCsiHandler({final:"M"},c=>this.deleteLines(c)),this._parser.registerCsiHandler({final:"P"},c=>this.deleteChars(c)),this._parser.registerCsiHandler({final:"S"},c=>this.scrollUp(c)),this._parser.registerCsiHandler({final:"T"},c=>this.scrollDown(c)),this._parser.registerCsiHandler({final:"X"},c=>this.eraseChars(c)),this._parser.registerCsiHandler({final:"Z"},c=>this.cursorBackwardTab(c)),this._parser.registerCsiHandler({final:"`"},c=>this.charPosAbsolute(c)),this._parser.registerCsiHandler({final:"a"},c=>this.hPositionRelative(c)),this._parser.registerCsiHandler({final:"b"},c=>this.repeatPrecedingCharacter(c)),this._parser.registerCsiHandler({final:"c"},c=>this.sendDeviceAttributesPrimary(c)),this._parser.registerCsiHandler({prefix:">",final:"c"},c=>this.sendDeviceAttributesSecondary(c)),this._parser.registerCsiHandler({final:"d"},c=>this.linePosAbsolute(c)),this._parser.registerCsiHandler({final:"e"},c=>this.vPositionRelative(c)),this._parser.registerCsiHandler({final:"f"},c=>this.hVPosition(c)),this._parser.registerCsiHandler({final:"g"},c=>this.tabClear(c)),this._parser.registerCsiHandler({final:"h"},c=>this.setMode(c)),this._parser.registerCsiHandler({prefix:"?",final:"h"},c=>this.setModePrivate(c)),this._parser.registerCsiHandler({final:"l"},c=>this.resetMode(c)),this._parser.registerCsiHandler({prefix:"?",final:"l"},c=>this.resetModePrivate(c)),this._parser.registerCsiHandler({final:"m"},c=>this.charAttributes(c)),this._parser.registerCsiHandler({final:"n"},c=>this.deviceStatus(c)),this._parser.registerCsiHandler({prefix:"?",final:"n"},c=>this.deviceStatusPrivate(c)),this._parser.registerCsiHandler({intermediates:"!",final:"p"},c=>this.softReset(c)),this._parser.registerCsiHandler({intermediates:" ",final:"q"},c=>this.setCursorStyle(c)),this._parser.registerCsiHandler({final:"r"},c=>this.setScrollRegion(c)),this._parser.registerCsiHandler({final:"s"},c=>this.saveCursor(c)),this._parser.registerCsiHandler({final:"t"},c=>this.windowOptions(c)),this._parser.registerCsiHandler({final:"u"},c=>this.restoreCursor(c)),this._parser.registerCsiHandler({intermediates:"'",final:"}"},c=>this.insertColumns(c)),this._parser.registerCsiHandler({intermediates:"'",final:"~"},c=>this.deleteColumns(c)),this._parser.registerCsiHandler({intermediates:'"',final:"q"},c=>this.selectProtected(c)),this._parser.registerCsiHandler({intermediates:"$",final:"p"},c=>this.requestMode(c,!0)),this._parser.registerCsiHandler({prefix:"?",intermediates:"$",final:"p"},c=>this.requestMode(c,!1)),this._parser.setExecuteHandler(b.BEL,()=>this.bell()),this._parser.setExecuteHandler(b.LF,()=>this.lineFeed()),this._parser.setExecuteHandler(b.VT,()=>this.lineFeed()),this._parser.setExecuteHandler(b.FF,()=>this.lineFeed()),this._parser.setExecuteHandler(b.CR,()=>this.carriageReturn()),this._parser.setExecuteHandler(b.BS,()=>this.backspace()),this._parser.setExecuteHandler(b.HT,()=>this.tab()),this._parser.setExecuteHandler(b.SO,()=>this.shiftOut()),this._parser.setExecuteHandler(b.SI,()=>this.shiftIn()),this._parser.setExecuteHandler(Ai.IND,()=>this.index()),this._parser.setExecuteHandler(Ai.NEL,()=>this.nextLine()),this._parser.setExecuteHandler(Ai.HTS,()=>this.tabSet()),this._parser.registerEscHandler({final:"7"},()=>this.saveCursor()),this._parser.registerEscHandler({final:"8"},()=>this.restoreCursor()),this._parser.registerEscHandler({final:"D"},()=>this.index()),this._parser.registerEscHandler({final:"E"},()=>this.nextLine()),this._parser.registerEscHandler({final:"H"},()=>this.tabSet()),this._parser.registerEscHandler({final:"M"},()=>this.reverseIndex()),this._parser.registerEscHandler({final:"="},()=>this.keypadApplicationMode()),this._parser.registerEscHandler({final:">"},()=>this.keypadNumericMode()),this._parser.registerEscHandler({final:"c"},()=>this.fullReset()),this._parser.registerEscHandler({final:"n"},()=>this.setgLevel(2)),this._parser.registerEscHandler({final:"o"},()=>this.setgLevel(3)),this._parser.registerEscHandler({final:"|"},()=>this.setgLevel(3)),this._parser.registerEscHandler({final:"}"},()=>this.setgLevel(2)),this._parser.registerEscHandler({final:"~"},()=>this.setgLevel(1)),this._parser.registerEscHandler({intermediates:"%",final:"@"},()=>this.selectDefaultCharset()),this._parser.registerEscHandler({intermediates:"%",final:"G"},()=>this.selectDefaultCharset());for(let c in ne)this._parser.registerEscHandler({intermediates:"(",final:c},()=>this.selectCharset("("+c)),this._parser.registerEscHandler({intermediates:")",final:c},()=>this.selectCharset(")"+c)),this._parser.registerEscHandler({intermediates:"*",final:c},()=>this.selectCharset("*"+c)),this._parser.registerEscHandler({intermediates:"+",final:c},()=>this.selectCharset("+"+c)),this._parser.registerEscHandler({intermediates:"-",final:c},()=>this.selectCharset("-"+c)),this._parser.registerEscHandler({intermediates:".",final:c},()=>this.selectCharset("."+c)),this._parser.registerEscHandler({intermediates:"/",final:c},()=>this.selectCharset("/"+c));this._parser.registerEscHandler({intermediates:"#",final:"8"},()=>this.screenAlignmentPattern()),this._parser.setErrorHandler(c=>(this._logService.error("Parsing error: ",c),c)),this._parser.registerDcsHandler({intermediates:"$",final:"q"},new Xi((c,d)=>this.requestStatusString(c,d)))}getAttrData(){return this._curAttrData}_preserveStack(e,i,r,n){this._parseStack.paused=!0,this._parseStack.cursorStartX=e,this._parseStack.cursorStartY=i,this._parseStack.decodedLength=r,this._parseStack.position=n}_logSlowResolvingAsync(e){this._logService.logLevel<=3&&Promise.race([e,new Promise((i,r)=>setTimeout(()=>r("#SLOW_TIMEOUT"),vl))]).catch(i=>{if(i!=="#SLOW_TIMEOUT")throw i;console.warn(`async parser handler taking longer than ${vl} ms`)})}_getCurrentLinkId(){return this._curAttrData.extended.urlId}parse(e,i){let r,n=this._activeBuffer.x,o=this._activeBuffer.y,l=0,a=this._parseStack.paused;if(a){if(r=this._parser.parse(this._parseBuffer,this._parseStack.decodedLength,i))return this._logSlowResolvingAsync(r),r;n=this._parseStack.cursorStartX,o=this._parseStack.cursorStartY,this._parseStack.paused=!1,e.length>ut&&(l=this._parseStack.position+ut)}if(this._logService.logLevel<=1&&this._logService.debug(`parsing data ${typeof e=="string"?` "${e}"`:` "${Array.prototype.map.call(e,c=>String.fromCharCode(c)).join("")}"`}`),this._logService.logLevel===0&&this._logService.trace("parsing data (codes)",typeof e=="string"?e.split("").map(c=>c.charCodeAt(0)):e),this._parseBuffer.length<e.length&&this._parseBuffer.length<ut&&(this._parseBuffer=new Uint32Array(Math.min(e.length,ut))),a||this._dirtyRowTracker.clearRange(),e.length>ut)for(let c=l;c<e.length;c+=ut){let d=c+ut<e.length?c+ut:e.length,_=typeof e=="string"?this._stringDecoder.decode(e.substring(c,d),this._parseBuffer):this._utf8Decoder.decode(e.subarray(c,d),this._parseBuffer);if(r=this._parser.parse(this._parseBuffer,_))return this._preserveStack(n,o,_,c),this._logSlowResolvingAsync(r),r}else if(!a){let c=typeof e=="string"?this._stringDecoder.decode(e,this._parseBuffer):this._utf8Decoder.decode(e,this._parseBuffer);if(r=this._parser.parse(this._parseBuffer,c))return this._preserveStack(n,o,c,0),this._logSlowResolvingAsync(r),r}(this._activeBuffer.x!==n||this._activeBuffer.y!==o)&&this._onCursorMove.fire();let u=this._dirtyRowTracker.end+(this._bufferService.buffer.ybase-this._bufferService.buffer.ydisp),h=this._dirtyRowTracker.start+(this._bufferService.buffer.ybase-this._bufferService.buffer.ydisp);h<this._bufferService.rows&&this._onRequestRefreshRows.fire({start:Math.min(h,this._bufferService.rows-1),end:Math.min(u,this._bufferService.rows-1)})}print(e,i,r){let n,o,l=this._charsetService.charset,a=this._optionsService.rawOptions.screenReaderMode,u=this._bufferService.cols,h=this._coreService.decPrivateModes.wraparound,c=this._coreService.modes.insertMode,d=this._curAttrData,_=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y);this._dirtyRowTracker.markDirty(this._activeBuffer.y),this._activeBuffer.x&&r-i>0&&_.getWidth(this._activeBuffer.x-1)===2&&_.setCellFromCodepoint(this._activeBuffer.x-1,0,1,d);let p=this._parser.precedingJoinState;for(let m=i;m<r;++m){if(n=e[m],n<127&&l){let O=l[String.fromCharCode(n)];O&&(n=O.charCodeAt(0))}let f=this._unicodeService.charProperties(n,p);o=Ae.extractWidth(f);let A=Ae.extractShouldJoin(f),R=A?Ae.extractWidth(p):0;if(p=f,a&&this._onA11yChar.fire(Ce(n)),this._getCurrentLinkId()&&this._oscLinkService.addLineToLink(this._getCurrentLinkId(),this._activeBuffer.ybase+this._activeBuffer.y),this._activeBuffer.x+o-R>u){if(h){let O=_,I=this._activeBuffer.x-R;for(this._activeBuffer.x=R,this._activeBuffer.y++,this._activeBuffer.y===this._activeBuffer.scrollBottom+1?(this._activeBuffer.y--,this._bufferService.scroll(this._eraseAttrData(),!0)):(this._activeBuffer.y>=this._bufferService.rows&&(this._activeBuffer.y=this._bufferService.rows-1),this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y).isWrapped=!0),_=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y),R>0&&_ instanceof Ze&&_.copyCellsFrom(O,I,0,R,!1);I<u;)O.setCellFromCodepoint(I++,0,1,d)}else if(this._activeBuffer.x=u-1,o===2)continue}if(A&&this._activeBuffer.x){let O=_.getWidth(this._activeBuffer.x-1)?1:2;_.addCodepointToCell(this._activeBuffer.x-O,n,o);for(let I=o-R;--I>=0;)_.setCellFromCodepoint(this._activeBuffer.x++,0,0,d);continue}if(c&&(_.insertCells(this._activeBuffer.x,o-R,this._activeBuffer.getNullCell(d)),_.getWidth(u-1)===2&&_.setCellFromCodepoint(u-1,0,1,d)),_.setCellFromCodepoint(this._activeBuffer.x++,n,o,d),o>0)for(;--o;)_.setCellFromCodepoint(this._activeBuffer.x++,0,0,d)}this._parser.precedingJoinState=p,this._activeBuffer.x<u&&r-i>0&&_.getWidth(this._activeBuffer.x)===0&&!_.hasContent(this._activeBuffer.x)&&_.setCellFromCodepoint(this._activeBuffer.x,0,1,d),this._dirtyRowTracker.markDirty(this._activeBuffer.y)}registerCsiHandler(e,i){return e.final==="t"&&!e.prefix&&!e.intermediates?this._parser.registerCsiHandler(e,r=>bl(r.params[0],this._optionsService.rawOptions.windowOptions)?i(r):!0):this._parser.registerCsiHandler(e,i)}registerDcsHandler(e,i){return this._parser.registerDcsHandler(e,new Xi(i))}registerEscHandler(e,i){return this._parser.registerEscHandler(e,i)}registerOscHandler(e,i){return this._parser.registerOscHandler(e,new pe(i))}bell(){return this._onRequestBell.fire(),!0}lineFeed(){return this._dirtyRowTracker.markDirty(this._activeBuffer.y),this._optionsService.rawOptions.convertEol&&(this._activeBuffer.x=0),this._activeBuffer.y++,this._activeBuffer.y===this._activeBuffer.scrollBottom+1?(this._activeBuffer.y--,this._bufferService.scroll(this._eraseAttrData())):this._activeBuffer.y>=this._bufferService.rows?this._activeBuffer.y=this._bufferService.rows-1:this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y).isWrapped=!1,this._activeBuffer.x>=this._bufferService.cols&&this._activeBuffer.x--,this._dirtyRowTracker.markDirty(this._activeBuffer.y),this._onLineFeed.fire(),!0}carriageReturn(){return this._activeBuffer.x=0,!0}backspace(){if(!this._coreService.decPrivateModes.reverseWraparound)return this._restrictCursor(),this._activeBuffer.x>0&&this._activeBuffer.x--,!0;if(this._restrictCursor(this._bufferService.cols),this._activeBuffer.x>0)this._activeBuffer.x--;else if(this._activeBuffer.x===0&&this._activeBuffer.y>this._activeBuffer.scrollTop&&this._activeBuffer.y<=this._activeBuffer.scrollBottom&&this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y)?.isWrapped){this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y).isWrapped=!1,this._activeBuffer.y--,this._activeBuffer.x=this._bufferService.cols-1;let e=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y);e.hasWidth(this._activeBuffer.x)&&!e.hasContent(this._activeBuffer.x)&&this._activeBuffer.x--}return this._restrictCursor(),!0}tab(){if(this._activeBuffer.x>=this._bufferService.cols)return!0;let e=this._activeBuffer.x;return this._activeBuffer.x=this._activeBuffer.nextStop(),this._optionsService.rawOptions.screenReaderMode&&this._onA11yTab.fire(this._activeBuffer.x-e),!0}shiftOut(){return this._charsetService.setgLevel(1),!0}shiftIn(){return this._charsetService.setgLevel(0),!0}_restrictCursor(e=this._bufferService.cols-1){this._activeBuffer.x=Math.min(e,Math.max(0,this._activeBuffer.x)),this._activeBuffer.y=this._coreService.decPrivateModes.origin?Math.min(this._activeBuffer.scrollBottom,Math.max(this._activeBuffer.scrollTop,this._activeBuffer.y)):Math.min(this._bufferService.rows-1,Math.max(0,this._activeBuffer.y)),this._dirtyRowTracker.markDirty(this._activeBuffer.y)}_setCursor(e,i){this._dirtyRowTracker.markDirty(this._activeBuffer.y),this._coreService.decPrivateModes.origin?(this._activeBuffer.x=e,this._activeBuffer.y=this._activeBuffer.scrollTop+i):(this._activeBuffer.x=e,this._activeBuffer.y=i),this._restrictCursor(),this._dirtyRowTracker.markDirty(this._activeBuffer.y)}_moveCursor(e,i){this._restrictCursor(),this._setCursor(this._activeBuffer.x+e,this._activeBuffer.y+i)}cursorUp(e){let i=this._activeBuffer.y-this._activeBuffer.scrollTop;return i>=0?this._moveCursor(0,-Math.min(i,e.params[0]||1)):this._moveCursor(0,-(e.params[0]||1)),!0}cursorDown(e){let i=this._activeBuffer.scrollBottom-this._activeBuffer.y;return i>=0?this._moveCursor(0,Math.min(i,e.params[0]||1)):this._moveCursor(0,e.params[0]||1),!0}cursorForward(e){return this._moveCursor(e.params[0]||1,0),!0}cursorBackward(e){return this._moveCursor(-(e.params[0]||1),0),!0}cursorNextLine(e){return this.cursorDown(e),this._activeBuffer.x=0,!0}cursorPrecedingLine(e){return this.cursorUp(e),this._activeBuffer.x=0,!0}cursorCharAbsolute(e){return this._setCursor((e.params[0]||1)-1,this._activeBuffer.y),!0}cursorPosition(e){return this._setCursor(e.length>=2?(e.params[1]||1)-1:0,(e.params[0]||1)-1),!0}charPosAbsolute(e){return this._setCursor((e.params[0]||1)-1,this._activeBuffer.y),!0}hPositionRelative(e){return this._moveCursor(e.params[0]||1,0),!0}linePosAbsolute(e){return this._setCursor(this._activeBuffer.x,(e.params[0]||1)-1),!0}vPositionRelative(e){return this._moveCursor(0,e.params[0]||1),!0}hVPosition(e){return this.cursorPosition(e),!0}tabClear(e){let i=e.params[0];return i===0?delete this._activeBuffer.tabs[this._activeBuffer.x]:i===3&&(this._activeBuffer.tabs={}),!0}cursorForwardTab(e){if(this._activeBuffer.x>=this._bufferService.cols)return!0;let i=e.params[0]||1;for(;i--;)this._activeBuffer.x=this._activeBuffer.nextStop();return!0}cursorBackwardTab(e){if(this._activeBuffer.x>=this._bufferService.cols)return!0;let i=e.params[0]||1;for(;i--;)this._activeBuffer.x=this._activeBuffer.prevStop();return!0}selectProtected(e){let i=e.params[0];return i===1&&(this._curAttrData.bg|=536870912),(i===2||i===0)&&(this._curAttrData.bg&=-536870913),!0}_eraseInBufferLine(e,i,r,n=!1,o=!1){let l=this._activeBuffer.lines.get(this._activeBuffer.ybase+e);l.replaceCells(i,r,this._activeBuffer.getNullCell(this._eraseAttrData()),o),n&&(l.isWrapped=!1)}_resetBufferLine(e,i=!1){let r=this._activeBuffer.lines.get(this._activeBuffer.ybase+e);r&&(r.fill(this._activeBuffer.getNullCell(this._eraseAttrData()),i),this._bufferService.buffer.clearMarkers(this._activeBuffer.ybase+e),r.isWrapped=!1)}eraseInDisplay(e,i=!1){this._restrictCursor(this._bufferService.cols);let r;switch(e.params[0]){case 0:for(r=this._activeBuffer.y,this._dirtyRowTracker.markDirty(r),this._eraseInBufferLine(r++,this._activeBuffer.x,this._bufferService.cols,this._activeBuffer.x===0,i);r<this._bufferService.rows;r++)this._resetBufferLine(r,i);this._dirtyRowTracker.markDirty(r);break;case 1:for(r=this._activeBuffer.y,this._dirtyRowTracker.markDirty(r),this._eraseInBufferLine(r,0,this._activeBuffer.x+1,!0,i),this._activeBuffer.x+1>=this._bufferService.cols&&(this._activeBuffer.lines.get(r+1).isWrapped=!1);r--;)this._resetBufferLine(r,i);this._dirtyRowTracker.markDirty(0);break;case 2:if(this._optionsService.rawOptions.scrollOnEraseInDisplay){for(r=this._bufferService.rows,this._dirtyRowTracker.markRangeDirty(0,r-1);r--&&!this._activeBuffer.lines.get(this._activeBuffer.ybase+r)?.getTrimmedLength(););for(;r>=0;r--)this._bufferService.scroll(this._eraseAttrData())}else{for(r=this._bufferService.rows,this._dirtyRowTracker.markDirty(r-1);r--;)this._resetBufferLine(r,i);this._dirtyRowTracker.markDirty(0)}break;case 3:let n=this._activeBuffer.lines.length-this._bufferService.rows;n>0&&(this._activeBuffer.lines.trimStart(n),this._activeBuffer.ybase=Math.max(this._activeBuffer.ybase-n,0),this._activeBuffer.ydisp=Math.max(this._activeBuffer.ydisp-n,0),this._onScroll.fire(0));break}return!0}eraseInLine(e,i=!1){switch(this._restrictCursor(this._bufferService.cols),e.params[0]){case 0:this._eraseInBufferLine(this._activeBuffer.y,this._activeBuffer.x,this._bufferService.cols,this._activeBuffer.x===0,i);break;case 1:this._eraseInBufferLine(this._activeBuffer.y,0,this._activeBuffer.x+1,!1,i);break;case 2:this._eraseInBufferLine(this._activeBuffer.y,0,this._bufferService.cols,!0,i);break}return this._dirtyRowTracker.markDirty(this._activeBuffer.y),!0}insertLines(e){this._restrictCursor();let i=e.params[0]||1;if(this._activeBuffer.y>this._activeBuffer.scrollBottom||this._activeBuffer.y<this._activeBuffer.scrollTop)return!0;let r=this._activeBuffer.ybase+this._activeBuffer.y,n=this._bufferService.rows-1-this._activeBuffer.scrollBottom,o=this._bufferService.rows-1+this._activeBuffer.ybase-n+1;for(;i--;)this._activeBuffer.lines.splice(o-1,1),this._activeBuffer.lines.splice(r,0,this._activeBuffer.getBlankLine(this._eraseAttrData()));return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.y,this._activeBuffer.scrollBottom),this._activeBuffer.x=0,!0}deleteLines(e){this._restrictCursor();let i=e.params[0]||1;if(this._activeBuffer.y>this._activeBuffer.scrollBottom||this._activeBuffer.y<this._activeBuffer.scrollTop)return!0;let r=this._activeBuffer.ybase+this._activeBuffer.y,n;for(n=this._bufferService.rows-1-this._activeBuffer.scrollBottom,n=this._bufferService.rows-1+this._activeBuffer.ybase-n;i--;)this._activeBuffer.lines.splice(r,1),this._activeBuffer.lines.splice(n,0,this._activeBuffer.getBlankLine(this._eraseAttrData()));return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.y,this._activeBuffer.scrollBottom),this._activeBuffer.x=0,!0}insertChars(e){this._restrictCursor();let i=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y);return i&&(i.insertCells(this._activeBuffer.x,e.params[0]||1,this._activeBuffer.getNullCell(this._eraseAttrData())),this._dirtyRowTracker.markDirty(this._activeBuffer.y)),!0}deleteChars(e){this._restrictCursor();let i=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y);return i&&(i.deleteCells(this._activeBuffer.x,e.params[0]||1,this._activeBuffer.getNullCell(this._eraseAttrData())),this._dirtyRowTracker.markDirty(this._activeBuffer.y)),!0}scrollUp(e){let i=e.params[0]||1;for(;i--;)this._activeBuffer.lines.splice(this._activeBuffer.ybase+this._activeBuffer.scrollTop,1),this._activeBuffer.lines.splice(this._activeBuffer.ybase+this._activeBuffer.scrollBottom,0,this._activeBuffer.getBlankLine(this._eraseAttrData()));return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom),!0}scrollDown(e){let i=e.params[0]||1;for(;i--;)this._activeBuffer.lines.splice(this._activeBuffer.ybase+this._activeBuffer.scrollBottom,1),this._activeBuffer.lines.splice(this._activeBuffer.ybase+this._activeBuffer.scrollTop,0,this._activeBuffer.getBlankLine(X));return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom),!0}scrollLeft(e){if(this._activeBuffer.y>this._activeBuffer.scrollBottom||this._activeBuffer.y<this._activeBuffer.scrollTop)return!0;let i=e.params[0]||1;for(let r=this._activeBuffer.scrollTop;r<=this._activeBuffer.scrollBottom;++r){let n=this._activeBuffer.lines.get(this._activeBuffer.ybase+r);n.deleteCells(0,i,this._activeBuffer.getNullCell(this._eraseAttrData())),n.isWrapped=!1}return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom),!0}scrollRight(e){if(this._activeBuffer.y>this._activeBuffer.scrollBottom||this._activeBuffer.y<this._activeBuffer.scrollTop)return!0;let i=e.params[0]||1;for(let r=this._activeBuffer.scrollTop;r<=this._activeBuffer.scrollBottom;++r){let n=this._activeBuffer.lines.get(this._activeBuffer.ybase+r);n.insertCells(0,i,this._activeBuffer.getNullCell(this._eraseAttrData())),n.isWrapped=!1}return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom),!0}insertColumns(e){if(this._activeBuffer.y>this._activeBuffer.scrollBottom||this._activeBuffer.y<this._activeBuffer.scrollTop)return!0;let i=e.params[0]||1;for(let r=this._activeBuffer.scrollTop;r<=this._activeBuffer.scrollBottom;++r){let n=this._activeBuffer.lines.get(this._activeBuffer.ybase+r);n.insertCells(this._activeBuffer.x,i,this._activeBuffer.getNullCell(this._eraseAttrData())),n.isWrapped=!1}return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom),!0}deleteColumns(e){if(this._activeBuffer.y>this._activeBuffer.scrollBottom||this._activeBuffer.y<this._activeBuffer.scrollTop)return!0;let i=e.params[0]||1;for(let r=this._activeBuffer.scrollTop;r<=this._activeBuffer.scrollBottom;++r){let n=this._activeBuffer.lines.get(this._activeBuffer.ybase+r);n.deleteCells(this._activeBuffer.x,i,this._activeBuffer.getNullCell(this._eraseAttrData())),n.isWrapped=!1}return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom),!0}eraseChars(e){this._restrictCursor();let i=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y);return i&&(i.replaceCells(this._activeBuffer.x,this._activeBuffer.x+(e.params[0]||1),this._activeBuffer.getNullCell(this._eraseAttrData())),this._dirtyRowTracker.markDirty(this._activeBuffer.y)),!0}repeatPrecedingCharacter(e){let i=this._parser.precedingJoinState;if(!i)return!0;let r=e.params[0]||1,n=Ae.extractWidth(i),o=this._activeBuffer.x-n,a=this._activeBuffer.lines.get(this._activeBuffer.ybase+this._activeBuffer.y).getString(o),u=new Uint32Array(a.length*r),h=0;for(let d=0;d<a.length;){let _=a.codePointAt(d)||0;u[h++]=_,d+=_>65535?2:1}let c=h;for(let d=1;d<r;++d)u.copyWithin(c,0,h),c+=h;return this.print(u,0,c),!0}sendDeviceAttributesPrimary(e){return e.params[0]>0||(this._is("xterm")||this._is("rxvt-unicode")||this._is("screen")?this._coreService.triggerDataEvent(b.ESC+"[?1;2c"):this._is("linux")&&this._coreService.triggerDataEvent(b.ESC+"[?6c")),!0}sendDeviceAttributesSecondary(e){return e.params[0]>0||(this._is("xterm")?this._coreService.triggerDataEvent(b.ESC+"[>0;276;0c"):this._is("rxvt-unicode")?this._coreService.triggerDataEvent(b.ESC+"[>85;95;0c"):this._is("linux")?this._coreService.triggerDataEvent(e.params[0]+"c"):this._is("screen")&&this._coreService.triggerDataEvent(b.ESC+"[>83;40003;0c")),!0}_is(e){return(this._optionsService.rawOptions.termName+"").indexOf(e)===0}setMode(e){for(let i=0;i<e.length;i++)switch(e.params[i]){case 4:this._coreService.modes.insertMode=!0;break;case 20:this._optionsService.options.convertEol=!0;break}return!0}setModePrivate(e){for(let i=0;i<e.length;i++)switch(e.params[i]){case 1:this._coreService.decPrivateModes.applicationCursorKeys=!0;break;case 2:this._charsetService.setgCharset(0,Je),this._charsetService.setgCharset(1,Je),this._charsetService.setgCharset(2,Je),this._charsetService.setgCharset(3,Je);break;case 3:this._optionsService.rawOptions.windowOptions.setWinLines&&(this._bufferService.resize(132,this._bufferService.rows),this._onRequestReset.fire());break;case 6:this._coreService.decPrivateModes.origin=!0,this._setCursor(0,0);break;case 7:this._coreService.decPrivateModes.wraparound=!0;break;case 12:this._optionsService.options.cursorBlink=!0;break;case 45:this._coreService.decPrivateModes.reverseWraparound=!0;break;case 66:this._logService.debug("Serial port requested application keypad."),this._coreService.decPrivateModes.applicationKeypad=!0,this._onRequestSyncScrollBar.fire();break;case 9:this._coreMouseService.activeProtocol="X10";break;case 1e3:this._coreMouseService.activeProtocol="VT200";break;case 1002:this._coreMouseService.activeProtocol="DRAG";break;case 1003:this._coreMouseService.activeProtocol="ANY";break;case 1004:this._coreService.decPrivateModes.sendFocus=!0,this._onRequestSendFocus.fire();break;case 1005:this._logService.debug("DECSET 1005 not supported (see #2507)");break;case 1006:this._coreMouseService.activeEncoding="SGR";break;case 1015:this._logService.debug("DECSET 1015 not supported (see #2507)");break;case 1016:this._coreMouseService.activeEncoding="SGR_PIXELS";break;case 25:this._coreService.isCursorHidden=!1;break;case 1048:this.saveCursor();break;case 1049:this.saveCursor();case 47:case 1047:this._bufferService.buffers.activateAltBuffer(this._eraseAttrData()),this._coreService.isCursorInitialized=!0,this._onRequestRefreshRows.fire(void 0),this._onRequestSyncScrollBar.fire();break;case 2004:this._coreService.decPrivateModes.bracketedPasteMode=!0;break;case 2026:this._coreService.decPrivateModes.synchronizedOutput=!0;break}return!0}resetMode(e){for(let i=0;i<e.length;i++)switch(e.params[i]){case 4:this._coreService.modes.insertMode=!1;break;case 20:this._optionsService.options.convertEol=!1;break}return!0}resetModePrivate(e){for(let i=0;i<e.length;i++)switch(e.params[i]){case 1:this._coreService.decPrivateModes.applicationCursorKeys=!1;break;case 3:this._optionsService.rawOptions.windowOptions.setWinLines&&(this._bufferService.resize(80,this._bufferService.rows),this._onRequestReset.fire());break;case 6:this._coreService.decPrivateModes.origin=!1,this._setCursor(0,0);break;case 7:this._coreService.decPrivateModes.wraparound=!1;break;case 12:this._optionsService.options.cursorBlink=!1;break;case 45:this._coreService.decPrivateModes.reverseWraparound=!1;break;case 66:this._logService.debug("Switching back to normal keypad."),this._coreService.decPrivateModes.applicationKeypad=!1,this._onRequestSyncScrollBar.fire();break;case 9:case 1e3:case 1002:case 1003:this._coreMouseService.activeProtocol="NONE";break;case 1004:this._coreService.decPrivateModes.sendFocus=!1;break;case 1005:this._logService.debug("DECRST 1005 not supported (see #2507)");break;case 1006:this._coreMouseService.activeEncoding="DEFAULT";break;case 1015:this._logService.debug("DECRST 1015 not supported (see #2507)");break;case 1016:this._coreMouseService.activeEncoding="DEFAULT";break;case 25:this._coreService.isCursorHidden=!0;break;case 1048:this.restoreCursor();break;case 1049:case 47:case 1047:this._bufferService.buffers.activateNormalBuffer(),e.params[i]===1049&&this.restoreCursor(),this._coreService.isCursorInitialized=!0,this._onRequestRefreshRows.fire(void 0),this._onRequestSyncScrollBar.fire();break;case 2004:this._coreService.decPrivateModes.bracketedPasteMode=!1;break;case 2026:this._coreService.decPrivateModes.synchronizedOutput=!1,this._onRequestRefreshRows.fire(void 0);break}return!0}requestMode(e,i){let r;(P=>(P[P.NOT_RECOGNIZED=0]="NOT_RECOGNIZED",P[P.SET=1]="SET",P[P.RESET=2]="RESET",P[P.PERMANENTLY_SET=3]="PERMANENTLY_SET",P[P.PERMANENTLY_RESET=4]="PERMANENTLY_RESET"))(r||={});let n=this._coreService.decPrivateModes,{activeProtocol:o,activeEncoding:l}=this._coreMouseService,a=this._coreService,{buffers:u,cols:h}=this._bufferService,{active:c,alt:d}=u,_=this._optionsService.rawOptions,p=(A,R)=>(a.triggerDataEvent(`${b.ESC}[${i?"":"?"}${A};${R}$y`),!0),m=A=>A?1:2,f=e.params[0];return i?f===2?p(f,4):f===4?p(f,m(a.modes.insertMode)):f===12?p(f,3):f===20?p(f,m(_.convertEol)):p(f,0):f===1?p(f,m(n.applicationCursorKeys)):f===3?p(f,_.windowOptions.setWinLines?h===80?2:h===132?1:0:0):f===6?p(f,m(n.origin)):f===7?p(f,m(n.wraparound)):f===8?p(f,3):f===9?p(f,m(o==="X10")):f===12?p(f,m(_.cursorBlink)):f===25?p(f,m(!a.isCursorHidden)):f===45?p(f,m(n.reverseWraparound)):f===66?p(f,m(n.applicationKeypad)):f===67?p(f,4):f===1e3?p(f,m(o==="VT200")):f===1002?p(f,m(o==="DRAG")):f===1003?p(f,m(o==="ANY")):f===1004?p(f,m(n.sendFocus)):f===1005?p(f,4):f===1006?p(f,m(l==="SGR")):f===1015?p(f,4):f===1016?p(f,m(l==="SGR_PIXELS")):f===1048?p(f,1):f===47||f===1047||f===1049?p(f,m(c===d)):f===2004?p(f,m(n.bracketedPasteMode)):f===2026?p(f,m(n.synchronizedOutput)):p(f,0)}_updateAttrColor(e,i,r,n,o){return i===2?(e|=50331648,e&=-16777216,e|=De.fromColorRGB([r,n,o])):i===5&&(e&=-50331904,e|=33554432|r&255),e}_extractColor(e,i,r){let n=[0,0,-1,0,0,0],o=0,l=0;do{if(n[l+o]=e.params[i+l],e.hasSubParams(i+l)){let a=e.getSubParams(i+l),u=0;do n[1]===5&&(o=1),n[l+u+1+o]=a[u];while(++u<a.length&&u+l+1+o<n.length);break}if(n[1]===5&&l+o>=2||n[1]===2&&l+o>=5)break;n[1]&&(o=1)}while(++l+i<e.length&&l+o<n.length);for(let a=2;a<n.length;++a)n[a]===-1&&(n[a]=0);switch(n[0]){case 38:r.fg=this._updateAttrColor(r.fg,n[1],n[3],n[4],n[5]);break;case 48:r.bg=this._updateAttrColor(r.bg,n[1],n[3],n[4],n[5]);break;case 58:r.extended=r.extended.clone(),r.extended.underlineColor=this._updateAttrColor(r.extended.underlineColor,n[1],n[3],n[4],n[5])}return l}_processUnderline(e,i){i.extended=i.extended.clone(),(!~e||e>5)&&(e=1),i.extended.underlineStyle=e,i.fg|=268435456,e===0&&(i.fg&=-268435457),i.updateExtended()}_processSGR0(e){e.fg=X.fg,e.bg=X.bg,e.extended=e.extended.clone(),e.extended.underlineStyle=0,e.extended.underlineColor&=-67108864,e.updateExtended()}charAttributes(e){if(e.length===1&&e.params[0]===0)return this._processSGR0(this._curAttrData),!0;let i=e.length,r,n=this._curAttrData;for(let o=0;o<i;o++)r=e.params[o],r>=30&&r<=37?(n.fg&=-50331904,n.fg|=16777216|r-30):r>=40&&r<=47?(n.bg&=-50331904,n.bg|=16777216|r-40):r>=90&&r<=97?(n.fg&=-50331904,n.fg|=16777216|r-90|8):r>=100&&r<=107?(n.bg&=-50331904,n.bg|=16777216|r-100|8):r===0?this._processSGR0(n):r===1?n.fg|=134217728:r===3?n.bg|=67108864:r===4?(n.fg|=268435456,this._processUnderline(e.hasSubParams(o)?e.getSubParams(o)[0]:1,n)):r===5?n.fg|=536870912:r===7?n.fg|=67108864:r===8?n.fg|=1073741824:r===9?n.fg|=2147483648:r===2?n.bg|=134217728:r===21?this._processUnderline(2,n):r===22?(n.fg&=-134217729,n.bg&=-134217729):r===23?n.bg&=-67108865:r===24?(n.fg&=-268435457,this._processUnderline(0,n)):r===25?n.fg&=-536870913:r===27?n.fg&=-67108865:r===28?n.fg&=-1073741825:r===29?n.fg&=2147483647:r===39?(n.fg&=-67108864,n.fg|=X.fg&16777215):r===49?(n.bg&=-67108864,n.bg|=X.bg&16777215):r===38||r===48||r===58?o+=this._extractColor(e,o,n):r===53?n.bg|=1073741824:r===55?n.bg&=-1073741825:r===59?(n.extended=n.extended.clone(),n.extended.underlineColor=-1,n.updateExtended()):r===100?(n.fg&=-67108864,n.fg|=X.fg&16777215,n.bg&=-67108864,n.bg|=X.bg&16777215):this._logService.debug("Unknown SGR attribute: %d.",r);return!0}deviceStatus(e){switch(e.params[0]){case 5:this._coreService.triggerDataEvent(`${b.ESC}[0n`);break;case 6:let i=this._activeBuffer.y+1,r=this._activeBuffer.x+1;this._coreService.triggerDataEvent(`${b.ESC}[${i};${r}R`);break}return!0}deviceStatusPrivate(e){switch(e.params[0]){case 6:let i=this._activeBuffer.y+1,r=this._activeBuffer.x+1;this._coreService.triggerDataEvent(`${b.ESC}[?${i};${r}R`);break;case 15:break;case 25:break;case 26:break;case 53:break}return!0}softReset(e){return this._coreService.isCursorHidden=!1,this._onRequestSyncScrollBar.fire(),this._activeBuffer.scrollTop=0,this._activeBuffer.scrollBottom=this._bufferService.rows-1,this._curAttrData=X.clone(),this._coreService.reset(),this._charsetService.reset(),this._activeBuffer.savedX=0,this._activeBuffer.savedY=this._activeBuffer.ybase,this._activeBuffer.savedCurAttrData.fg=this._curAttrData.fg,this._activeBuffer.savedCurAttrData.bg=this._curAttrData.bg,this._activeBuffer.savedCharset=this._charsetService.charset,this._coreService.decPrivateModes.origin=!1,!0}setCursorStyle(e){let i=e.length===0?1:e.params[0];if(i===0)this._coreService.decPrivateModes.cursorStyle=void 0,this._coreService.decPrivateModes.cursorBlink=void 0;else{switch(i){case 1:case 2:this._coreService.decPrivateModes.cursorStyle="block";break;case 3:case 4:this._coreService.decPrivateModes.cursorStyle="underline";break;case 5:case 6:this._coreService.decPrivateModes.cursorStyle="bar";break}let r=i%2===1;this._coreService.decPrivateModes.cursorBlink=r}return!0}setScrollRegion(e){let i=e.params[0]||1,r;return(e.length<2||(r=e.params[1])>this._bufferService.rows||r===0)&&(r=this._bufferService.rows),r>i&&(this._activeBuffer.scrollTop=i-1,this._activeBuffer.scrollBottom=r-1,this._setCursor(0,0)),!0}windowOptions(e){if(!bl(e.params[0],this._optionsService.rawOptions.windowOptions))return!0;let i=e.length>1?e.params[1]:0;switch(e.params[0]){case 14:i!==2&&this._onRequestWindowsOptionsReport.fire(0);break;case 16:this._onRequestWindowsOptionsReport.fire(1);break;case 18:this._bufferService&&this._coreService.triggerDataEvent(`${b.ESC}[8;${this._bufferService.rows};${this._bufferService.cols}t`);break;case 22:(i===0||i===2)&&(this._windowTitleStack.push(this._windowTitle),this._windowTitleStack.length>_l&&this._windowTitleStack.shift()),(i===0||i===1)&&(this._iconNameStack.push(this._iconName),this._iconNameStack.length>_l&&this._iconNameStack.shift());break;case 23:(i===0||i===2)&&this._windowTitleStack.length&&this.setTitle(this._windowTitleStack.pop()),(i===0||i===1)&&this._iconNameStack.length&&this.setIconName(this._iconNameStack.pop());break}return!0}saveCursor(e){return this._activeBuffer.savedX=this._activeBuffer.x,this._activeBuffer.savedY=this._activeBuffer.ybase+this._activeBuffer.y,this._activeBuffer.savedCurAttrData.fg=this._curAttrData.fg,this._activeBuffer.savedCurAttrData.bg=this._curAttrData.bg,this._activeBuffer.savedCharset=this._charsetService.charset,!0}restoreCursor(e){return this._activeBuffer.x=this._activeBuffer.savedX||0,this._activeBuffer.y=Math.max(this._activeBuffer.savedY-this._activeBuffer.ybase,0),this._curAttrData.fg=this._activeBuffer.savedCurAttrData.fg,this._curAttrData.bg=this._activeBuffer.savedCurAttrData.bg,this._charsetService.charset=this._savedCharset,this._activeBuffer.savedCharset&&(this._charsetService.charset=this._activeBuffer.savedCharset),this._restrictCursor(),!0}setTitle(e){return this._windowTitle=e,this._onTitleChange.fire(e),!0}setIconName(e){return this._iconName=e,!0}setOrReportIndexedColor(e){let i=[],r=e.split(";");for(;r.length>1;){let n=r.shift(),o=r.shift();if(/^\d+$/.exec(n)){let l=parseInt(n);if(Sl(l))if(o==="?")i.push({type:0,index:l});else{let a=Ws(o);a&&i.push({type:1,index:l,color:a})}}}return i.length&&this._onColor.fire(i),!0}setHyperlink(e){let i=e.indexOf(";");if(i===-1)return!0;let r=e.slice(0,i).trim(),n=e.slice(i+1);return n?this._createHyperlink(r,n):r.trim()?!1:this._finishHyperlink()}_createHyperlink(e,i){this._getCurrentLinkId()&&this._finishHyperlink();let r=e.split(":"),n,o=r.findIndex(l=>l.startsWith("id="));return o!==-1&&(n=r[o].slice(3)||void 0),this._curAttrData.extended=this._curAttrData.extended.clone(),this._curAttrData.extended.urlId=this._oscLinkService.registerLink({id:n,uri:i}),this._curAttrData.updateExtended(),!0}_finishHyperlink(){return this._curAttrData.extended=this._curAttrData.extended.clone(),this._curAttrData.extended.urlId=0,this._curAttrData.updateExtended(),!0}_setOrReportSpecialColor(e,i){let r=e.split(";");for(let n=0;n<r.length&&!(i>=this._specialColors.length);++n,++i)if(r[n]==="?")this._onColor.fire([{type:0,index:this._specialColors[i]}]);else{let o=Ws(r[n]);o&&this._onColor.fire([{type:1,index:this._specialColors[i],color:o}])}return!0}setOrReportFgColor(e){return this._setOrReportSpecialColor(e,0)}setOrReportBgColor(e){return this._setOrReportSpecialColor(e,1)}setOrReportCursorColor(e){return this._setOrReportSpecialColor(e,2)}restoreIndexedColor(e){if(!e)return this._onColor.fire([{type:2}]),!0;let i=[],r=e.split(";");for(let n=0;n<r.length;++n)if(/^\d+$/.exec(r[n])){let o=parseInt(r[n]);Sl(o)&&i.push({type:2,index:o})}return i.length&&this._onColor.fire(i),!0}restoreFgColor(e){return this._onColor.fire([{type:2,index:256}]),!0}restoreBgColor(e){return this._onColor.fire([{type:2,index:257}]),!0}restoreCursorColor(e){return this._onColor.fire([{type:2,index:258}]),!0}nextLine(){return this._activeBuffer.x=0,this.index(),!0}keypadApplicationMode(){return this._logService.debug("Serial port requested application keypad."),this._coreService.decPrivateModes.applicationKeypad=!0,this._onRequestSyncScrollBar.fire(),!0}keypadNumericMode(){return this._logService.debug("Switching back to normal keypad."),this._coreService.decPrivateModes.applicationKeypad=!1,this._onRequestSyncScrollBar.fire(),!0}selectDefaultCharset(){return this._charsetService.setgLevel(0),this._charsetService.setgCharset(0,Je),!0}selectCharset(e){return e.length!==2?(this.selectDefaultCharset(),!0):(e[0]==="/"||this._charsetService.setgCharset(mc[e[0]],ne[e[1]]||Je),!0)}index(){return this._restrictCursor(),this._activeBuffer.y++,this._activeBuffer.y===this._activeBuffer.scrollBottom+1?(this._activeBuffer.y--,this._bufferService.scroll(this._eraseAttrData())):this._activeBuffer.y>=this._bufferService.rows&&(this._activeBuffer.y=this._bufferService.rows-1),this._restrictCursor(),!0}tabSet(){return this._activeBuffer.tabs[this._activeBuffer.x]=!0,!0}reverseIndex(){if(this._restrictCursor(),this._activeBuffer.y===this._activeBuffer.scrollTop){let e=this._activeBuffer.scrollBottom-this._activeBuffer.scrollTop;this._activeBuffer.lines.shiftElements(this._activeBuffer.ybase+this._activeBuffer.y,e,1),this._activeBuffer.lines.set(this._activeBuffer.ybase+this._activeBuffer.y,this._activeBuffer.getBlankLine(this._eraseAttrData())),this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop,this._activeBuffer.scrollBottom)}else this._activeBuffer.y--,this._restrictCursor();return!0}fullReset(){return this._parser.reset(),this._onRequestReset.fire(),!0}reset(){this._curAttrData=X.clone(),this._eraseAttrDataInternal=X.clone()}_eraseAttrData(){return this._eraseAttrDataInternal.bg&=-67108864,this._eraseAttrDataInternal.bg|=this._curAttrData.bg&67108863,this._eraseAttrDataInternal}setgLevel(e){return this._charsetService.setgLevel(e),!0}screenAlignmentPattern(){let e=new q;e.content=1<<22|69,e.fg=this._curAttrData.fg,e.bg=this._curAttrData.bg,this._setCursor(0,0);for(let i=0;i<this._bufferService.rows;++i){let r=this._activeBuffer.ybase+this._activeBuffer.y+i,n=this._activeBuffer.lines.get(r);n&&(n.fill(e),n.isWrapped=!1)}return this._dirtyRowTracker.markAllDirty(),this._setCursor(0,0),!0}requestStatusString(e,i){let r=a=>(this._coreService.triggerDataEvent(`${b.ESC}${a}${b.ESC}\\`),!0),n=this._bufferService.buffer,o=this._optionsService.rawOptions,l={block:2,underline:4,bar:6};return r(e==='"q'?`P1$r${this._curAttrData.isProtected()?1:0}"q`:e==='"p'?'P1$r61;1"p':e==="r"?`P1$r${n.scrollTop+1};${n.scrollBottom+1}r`:e==="m"?"P1$r0m":e===" q"?`P1$r${l[o.cursorStyle]-(o.cursorBlink?1:0)} q`:"P0$r")}markRangeDirty(e,i){this._dirtyRowTracker.markRangeDirty(e,i)}},Zi=class{constructor(t){this._bufferService=t;this.clearRange()}clearRange(){this.start=this._bufferService.buffer.y,this.end=this._bufferService.buffer.y}markDirty(t){t<this.start?this.start=t:t>this.end&&(this.end=t)}markRangeDirty(t,e){t>e&&(gl=t,t=e,e=gl),t<this.start&&(this.start=t),e>this.end&&(this.end=e)}markAllDirty(){this.markRangeDirty(0,this._bufferService.rows-1)}};Zi=M([S(0,F)],Zi);function Sl(s){return 0<=s&&s<256}var _c=5e7,El=12,bc=50,gn=class extends D{constructor(e){super();this._action=e;this._writeBuffer=[];this._callbacks=[];this._pendingData=0;this._bufferOffset=0;this._isSyncWriting=!1;this._syncCalls=0;this._didUserInput=!1;this._onWriteParsed=this._register(new v);this.onWriteParsed=this._onWriteParsed.event}handleUserInput(){this._didUserInput=!0}writeSync(e,i){if(i!==void 0&&this._syncCalls>i){this._syncCalls=0;return}if(this._pendingData+=e.length,this._writeBuffer.push(e),this._callbacks.push(void 0),this._syncCalls++,this._isSyncWriting)return;this._isSyncWriting=!0;let r;for(;r=this._writeBuffer.shift();){this._action(r);let n=this._callbacks.shift();n&&n()}this._pendingData=0,this._bufferOffset=2147483647,this._isSyncWriting=!1,this._syncCalls=0}write(e,i){if(this._pendingData>_c)throw new Error("write data discarded, use flow control to avoid losing data");if(!this._writeBuffer.length){if(this._bufferOffset=0,this._didUserInput){this._didUserInput=!1,this._pendingData+=e.length,this._writeBuffer.push(e),this._callbacks.push(i),this._innerWrite();return}setTimeout(()=>this._innerWrite())}this._pendingData+=e.length,this._writeBuffer.push(e),this._callbacks.push(i)}_innerWrite(e=0,i=!0){let r=e||performance.now();for(;this._writeBuffer.length>this._bufferOffset;){let n=this._writeBuffer[this._bufferOffset],o=this._action(n,i);if(o){let a=u=>performance.now()-r>=El?setTimeout(()=>this._innerWrite(0,u)):this._innerWrite(r,u);o.catch(u=>(queueMicrotask(()=>{throw u}),Promise.resolve(!1))).then(a);return}let l=this._callbacks[this._bufferOffset];if(l&&l(),this._bufferOffset++,this._pendingData-=n.length,performance.now()-r>=El)break}this._writeBuffer.length>this._bufferOffset?(this._bufferOffset>bc&&(this._writeBuffer=this._writeBuffer.slice(this._bufferOffset),this._callbacks=this._callbacks.slice(this._bufferOffset),this._bufferOffset=0),setTimeout(()=>this._innerWrite())):(this._writeBuffer.length=0,this._callbacks.length=0,this._pendingData=0,this._bufferOffset=0),this._onWriteParsed.fire()}};var ui=class{constructor(t){this._bufferService=t;this._nextId=1;this._entriesWithId=new Map;this._dataByLinkId=new Map}registerLink(t){let e=this._bufferService.buffer;if(t.id===void 0){let a=e.addMarker(e.ybase+e.y),u={data:t,id:this._nextId++,lines:[a]};return a.onDispose(()=>this._removeMarkerFromLink(u,a)),this._dataByLinkId.set(u.id,u),u.id}let i=t,r=this._getEntryIdKey(i),n=this._entriesWithId.get(r);if(n)return this.addLineToLink(n.id,e.ybase+e.y),n.id;let o=e.addMarker(e.ybase+e.y),l={id:this._nextId++,key:this._getEntryIdKey(i),data:i,lines:[o]};return o.onDispose(()=>this._removeMarkerFromLink(l,o)),this._entriesWithId.set(l.key,l),this._dataByLinkId.set(l.id,l),l.id}addLineToLink(t,e){let i=this._dataByLinkId.get(t);if(i&&i.lines.every(r=>r.line!==e)){let r=this._bufferService.buffer.addMarker(e);i.lines.push(r),r.onDispose(()=>this._removeMarkerFromLink(i,r))}}getLinkData(t){return this._dataByLinkId.get(t)?.data}_getEntryIdKey(t){return`${t.id};;${t.uri}`}_removeMarkerFromLink(t,e){let i=t.lines.indexOf(e);i!==-1&&(t.lines.splice(i,1),t.lines.length===0&&(t.data.id!==void 0&&this._entriesWithId.delete(t.key),this._dataByLinkId.delete(t.id)))}};ui=M([S(0,F)],ui);var Tl=!1,Sn=class extends D{constructor(e){super();this._windowsWrappingHeuristics=this._register(new ye);this._onBinary=this._register(new v);this.onBinary=this._onBinary.event;this._onData=this._register(new v);this.onData=this._onData.event;this._onLineFeed=this._register(new v);this.onLineFeed=this._onLineFeed.event;this._onResize=this._register(new v);this.onResize=this._onResize.event;this._onWriteParsed=this._register(new v);this.onWriteParsed=this._onWriteParsed.event;this._onScroll=this._register(new v);this._instantiationService=new ln,this.optionsService=this._register(new dn(e)),this._instantiationService.setService(H,this.optionsService),this._bufferService=this._register(this._instantiationService.createInstance(ni)),this._instantiationService.setService(F,this._bufferService),this._logService=this._register(this._instantiationService.createInstance(ii)),this._instantiationService.setService(nr,this._logService),this.coreService=this._register(this._instantiationService.createInstance(li)),this._instantiationService.setService(ge,this.coreService),this.coreMouseService=this._register(this._instantiationService.createInstance(ai)),this._instantiationService.setService(rr,this.coreMouseService),this.unicodeService=this._register(this._instantiationService.createInstance(Ae)),this._instantiationService.setService(Js,this.unicodeService),this._charsetService=this._instantiationService.createInstance(pn),this._instantiationService.setService(Zs,this._charsetService),this._oscLinkService=this._instantiationService.createInstance(ui),this._instantiationService.setService(sr,this._oscLinkService),this._inputHandler=this._register(new vn(this._bufferService,this._charsetService,this.coreService,this._logService,this.optionsService,this._oscLinkService,this.coreMouseService,this.unicodeService)),this._register($.forward(this._inputHandler.onLineFeed,this._onLineFeed)),this._register(this._inputHandler),this._register($.forward(this._bufferService.onResize,this._onResize)),this._register($.forward(this.coreService.onData,this._onData)),this._register($.forward(this.coreService.onBinary,this._onBinary)),this._register(this.coreService.onRequestScrollToBottom(()=>this.scrollToBottom(!0))),this._register(this.coreService.onUserInput(()=>this._writeBuffer.handleUserInput())),this._register(this.optionsService.onMultipleOptionChange(["windowsMode","windowsPty"],()=>this._handleWindowsPtyOptionChange())),this._register(this._bufferService.onScroll(()=>{this._onScroll.fire({position:this._bufferService.buffer.ydisp}),this._inputHandler.markRangeDirty(this._bufferService.buffer.scrollTop,this._bufferService.buffer.scrollBottom)})),this._writeBuffer=this._register(new gn((i,r)=>this._inputHandler.parse(i,r))),this._register($.forward(this._writeBuffer.onWriteParsed,this._onWriteParsed))}get onScroll(){return this._onScrollApi||(this._onScrollApi=this._register(new v),this._onScroll.event(e=>{this._onScrollApi?.fire(e.position)})),this._onScrollApi.event}get cols(){return this._bufferService.cols}get rows(){return this._bufferService.rows}get buffers(){return this._bufferService.buffers}get options(){return this.optionsService.options}set options(e){for(let i in e)this.optionsService.options[i]=e[i]}write(e,i){this._writeBuffer.write(e,i)}writeSync(e,i){this._logService.logLevel<=3&&!Tl&&(this._logService.warn("writeSync is unreliable and will be removed soon."),Tl=!0),this._writeBuffer.writeSync(e,i)}input(e,i=!0){this.coreService.triggerDataEvent(e,i)}resize(e,i){isNaN(e)||isNaN(i)||(e=Math.max(e,ks),i=Math.max(i,Cs),this._bufferService.resize(e,i))}scroll(e,i=!1){this._bufferService.scroll(e,i)}scrollLines(e,i){this._bufferService.scrollLines(e,i)}scrollPages(e){this.scrollLines(e*(this.rows-1))}scrollToTop(){this.scrollLines(-this._bufferService.buffer.ydisp)}scrollToBottom(e){this.scrollLines(this._bufferService.buffer.ybase-this._bufferService.buffer.ydisp)}scrollToLine(e){let i=e-this._bufferService.buffer.ydisp;i!==0&&this.scrollLines(i)}registerEscHandler(e,i){return this._inputHandler.registerEscHandler(e,i)}registerDcsHandler(e,i){return this._inputHandler.registerDcsHandler(e,i)}registerCsiHandler(e,i){return this._inputHandler.registerCsiHandler(e,i)}registerOscHandler(e,i){return this._inputHandler.registerOscHandler(e,i)}_setup(){this._handleWindowsPtyOptionChange()}reset(){this._inputHandler.reset(),this._bufferService.reset(),this._charsetService.reset(),this.coreService.reset(),this.coreMouseService.reset()}_handleWindowsPtyOptionChange(){let e=!1,i=this.optionsService.rawOptions.windowsPty;i&&i.buildNumber!==void 0&&i.buildNumber!==void 0?e=i.backend==="conpty"&&i.buildNumber<21376:this.optionsService.rawOptions.windowsMode&&(e=!0),e?this._enableWindowsWrappingHeuristics():this._windowsWrappingHeuristics.clear()}_enableWindowsWrappingHeuristics(){if(!this._windowsWrappingHeuristics.value){let e=[];e.push(this.onLineFeed(Bs.bind(null,this._bufferService))),e.push(this.registerCsiHandler({final:"H"},()=>(Bs(this._bufferService),!1))),this._windowsWrappingHeuristics.value=C(()=>{for(let i of e)i.dispose()})}}};var gc={48:["0",")"],49:["1","!"],50:["2","@"],51:["3","#"],52:["4","$"],53:["5","%"],54:["6","^"],55:["7","&"],56:["8","*"],57:["9","("],186:[";",":"],187:["=","+"],188:[",","<"],189:["-","_"],190:[".",">"],191:["/","?"],192:["`","~"],219:["[","{"],220:["\\","|"],221:["]","}"],222:["'",'"']};function Il(s,t,e,i){let r={type:0,cancel:!1,key:void 0},n=(s.shiftKey?1:0)|(s.altKey?2:0)|(s.ctrlKey?4:0)|(s.metaKey?8:0);switch(s.keyCode){case 0:s.key==="UIKeyInputUpArrow"?t?r.key=b.ESC+"OA":r.key=b.ESC+"[A":s.key==="UIKeyInputLeftArrow"?t?r.key=b.ESC+"OD":r.key=b.ESC+"[D":s.key==="UIKeyInputRightArrow"?t?r.key=b.ESC+"OC":r.key=b.ESC+"[C":s.key==="UIKeyInputDownArrow"&&(t?r.key=b.ESC+"OB":r.key=b.ESC+"[B");break;case 8:r.key=s.ctrlKey?"\b":b.DEL,s.altKey&&(r.key=b.ESC+r.key);break;case 9:if(s.shiftKey){r.key=b.ESC+"[Z";break}r.key=b.HT,r.cancel=!0;break;case 13:r.key=s.altKey?b.ESC+b.CR:b.CR,r.cancel=!0;break;case 27:r.key=b.ESC,s.altKey&&(r.key=b.ESC+b.ESC),r.cancel=!0;break;case 37:if(s.metaKey)break;n?r.key=b.ESC+"[1;"+(n+1)+"D":t?r.key=b.ESC+"OD":r.key=b.ESC+"[D";break;case 39:if(s.metaKey)break;n?r.key=b.ESC+"[1;"+(n+1)+"C":t?r.key=b.ESC+"OC":r.key=b.ESC+"[C";break;case 38:if(s.metaKey)break;n?r.key=b.ESC+"[1;"+(n+1)+"A":t?r.key=b.ESC+"OA":r.key=b.ESC+"[A";break;case 40:if(s.metaKey)break;n?r.key=b.ESC+"[1;"+(n+1)+"B":t?r.key=b.ESC+"OB":r.key=b.ESC+"[B";break;case 45:!s.shiftKey&&!s.ctrlKey&&(r.key=b.ESC+"[2~");break;case 46:n?r.key=b.ESC+"[3;"+(n+1)+"~":r.key=b.ESC+"[3~";break;case 36:n?r.key=b.ESC+"[1;"+(n+1)+"H":t?r.key=b.ESC+"OH":r.key=b.ESC+"[H";break;case 35:n?r.key=b.ESC+"[1;"+(n+1)+"F":t?r.key=b.ESC+"OF":r.key=b.ESC+"[F";break;case 33:s.shiftKey?r.type=2:s.ctrlKey?r.key=b.ESC+"[5;"+(n+1)+"~":r.key=b.ESC+"[5~";break;case 34:s.shiftKey?r.type=3:s.ctrlKey?r.key=b.ESC+"[6;"+(n+1)+"~":r.key=b.ESC+"[6~";break;case 112:n?r.key=b.ESC+"[1;"+(n+1)+"P":r.key=b.ESC+"OP";break;case 113:n?r.key=b.ESC+"[1;"+(n+1)+"Q":r.key=b.ESC+"OQ";break;case 114:n?r.key=b.ESC+"[1;"+(n+1)+"R":r.key=b.ESC+"OR";break;case 115:n?r.key=b.ESC+"[1;"+(n+1)+"S":r.key=b.ESC+"OS";break;case 116:n?r.key=b.ESC+"[15;"+(n+1)+"~":r.key=b.ESC+"[15~";break;case 117:n?r.key=b.ESC+"[17;"+(n+1)+"~":r.key=b.ESC+"[17~";break;case 118:n?r.key=b.ESC+"[18;"+(n+1)+"~":r.key=b.ESC+"[18~";break;case 119:n?r.key=b.ESC+"[19;"+(n+1)+"~":r.key=b.ESC+"[19~";break;case 120:n?r.key=b.ESC+"[20;"+(n+1)+"~":r.key=b.ESC+"[20~";break;case 121:n?r.key=b.ESC+"[21;"+(n+1)+"~":r.key=b.ESC+"[21~";break;case 122:n?r.key=b.ESC+"[23;"+(n+1)+"~":r.key=b.ESC+"[23~";break;case 123:n?r.key=b.ESC+"[24;"+(n+1)+"~":r.key=b.ESC+"[24~";break;default:if(s.ctrlKey&&!s.shiftKey&&!s.altKey&&!s.metaKey)s.keyCode>=65&&s.keyCode<=90?r.key=String.fromCharCode(s.keyCode-64):s.keyCode===32?r.key=b.NUL:s.keyCode>=51&&s.keyCode<=55?r.key=String.fromCharCode(s.keyCode-51+27):s.keyCode===56?r.key=b.DEL:s.keyCode===219?r.key=b.ESC:s.keyCode===220?r.key=b.FS:s.keyCode===221&&(r.key=b.GS);else if((!e||i)&&s.altKey&&!s.metaKey){let l=gc[s.keyCode]?.[s.shiftKey?1:0];if(l)r.key=b.ESC+l;else if(s.keyCode>=65&&s.keyCode<=90){let a=s.ctrlKey?s.keyCode-64:s.keyCode+32,u=String.fromCharCode(a);s.shiftKey&&(u=u.toUpperCase()),r.key=b.ESC+u}else if(s.keyCode===32)r.key=b.ESC+(s.ctrlKey?b.NUL:" ");else if(s.key==="Dead"&&s.code.startsWith("Key")){let a=s.code.slice(3,4);s.shiftKey||(a=a.toLowerCase()),r.key=b.ESC+a,r.cancel=!0}}else e&&!s.altKey&&!s.ctrlKey&&!s.shiftKey&&s.metaKey?s.keyCode===65&&(r.type=1):s.key&&!s.ctrlKey&&!s.altKey&&!s.metaKey&&s.keyCode>=48&&s.key.length===1?r.key=s.key:s.key&&s.ctrlKey&&(s.key==="_"&&(r.key=b.US),s.key==="@"&&(r.key=b.NUL));break}return r}var ee=0,En=class{constructor(t){this._getKey=t;this._array=[];this._insertedValues=[];this._flushInsertedTask=new Jt;this._isFlushingInserted=!1;this._deletedIndices=[];this._flushDeletedTask=new Jt;this._isFlushingDeleted=!1}clear(){this._array.length=0,this._insertedValues.length=0,this._flushInsertedTask.clear(),this._isFlushingInserted=!1,this._deletedIndices.length=0,this._flushDeletedTask.clear(),this._isFlushingDeleted=!1}insert(t){this._flushCleanupDeleted(),this._insertedValues.length===0&&this._flushInsertedTask.enqueue(()=>this._flushInserted()),this._insertedValues.push(t)}_flushInserted(){let t=this._insertedValues.sort((n,o)=>this._getKey(n)-this._getKey(o)),e=0,i=0,r=new Array(this._array.length+this._insertedValues.length);for(let n=0;n<r.length;n++)i>=this._array.length||this._getKey(t[e])<=this._getKey(this._array[i])?(r[n]=t[e],e++):r[n]=this._array[i++];this._array=r,this._insertedValues.length=0}_flushCleanupInserted(){!this._isFlushingInserted&&this._insertedValues.length>0&&this._flushInsertedTask.flush()}delete(t){if(this._flushCleanupInserted(),this._array.length===0)return!1;let e=this._getKey(t);if(e===void 0||(ee=this._search(e),ee===-1)||this._getKey(this._array[ee])!==e)return!1;do if(this._array[ee]===t)return this._deletedIndices.length===0&&this._flushDeletedTask.enqueue(()=>this._flushDeleted()),this._deletedIndices.push(ee),!0;while(++ee<this._array.length&&this._getKey(this._array[ee])===e);return!1}_flushDeleted(){this._isFlushingDeleted=!0;let t=this._deletedIndices.sort((n,o)=>n-o),e=0,i=new Array(this._array.length-t.length),r=0;for(let n=0;n<this._array.length;n++)t[e]===n?e++:i[r++]=this._array[n];this._array=i,this._deletedIndices.length=0,this._isFlushingDeleted=!1}_flushCleanupDeleted(){!this._isFlushingDeleted&&this._deletedIndices.length>0&&this._flushDeletedTask.flush()}*getKeyIterator(t){if(this._flushCleanupInserted(),this._flushCleanupDeleted(),this._array.length!==0&&(ee=this._search(t),!(ee<0||ee>=this._array.length)&&this._getKey(this._array[ee])===t))do yield this._array[ee];while(++ee<this._array.length&&this._getKey(this._array[ee])===t)}forEachByKey(t,e){if(this._flushCleanupInserted(),this._flushCleanupDeleted(),this._array.length!==0&&(ee=this._search(t),!(ee<0||ee>=this._array.length)&&this._getKey(this._array[ee])===t))do e(this._array[ee]);while(++ee<this._array.length&&this._getKey(this._array[ee])===t)}values(){return this._flushCleanupInserted(),this._flushCleanupDeleted(),[...this._array].values()}_search(t){let e=0,i=this._array.length-1;for(;i>=e;){let r=e+i>>1,n=this._getKey(this._array[r]);if(n>t)i=r-1;else if(n<t)e=r+1;else{for(;r>0&&this._getKey(this._array[r-1])===t;)r--;return r}}return e}};var Us=0,yl=0,Tn=class extends D{constructor(){super();this._decorations=new En(e=>e?.marker.line);this._onDecorationRegistered=this._register(new v);this.onDecorationRegistered=this._onDecorationRegistered.event;this._onDecorationRemoved=this._register(new v);this.onDecorationRemoved=this._onDecorationRemoved.event;this._register(C(()=>this.reset()))}get decorations(){return this._decorations.values()}registerDecoration(e){if(e.marker.isDisposed)return;let i=new Ks(e);if(i){let r=i.marker.onDispose(()=>i.dispose()),n=i.onDispose(()=>{n.dispose(),i&&(this._decorations.delete(i)&&this._onDecorationRemoved.fire(i),r.dispose())});this._decorations.insert(i),this._onDecorationRegistered.fire(i)}return i}reset(){for(let e of this._decorations.values())e.dispose();this._decorations.clear()}*getDecorationsAtCell(e,i,r){let n=0,o=0;for(let l of this._decorations.getKeyIterator(i))n=l.options.x??0,o=n+(l.options.width??1),e>=n&&e<o&&(!r||(l.options.layer??"bottom")===r)&&(yield l)}forEachDecorationAtCell(e,i,r,n){this._decorations.forEachByKey(i,o=>{Us=o.options.x??0,yl=Us+(o.options.width??1),e>=Us&&e<yl&&(!r||(o.options.layer??"bottom")===r)&&n(o)})}},Ks=class extends Ee{constructor(e){super();this.options=e;this.onRenderEmitter=this.add(new v);this.onRender=this.onRenderEmitter.event;this._onDispose=this.add(new v);this.onDispose=this._onDispose.event;this._cachedBg=null;this._cachedFg=null;this.marker=e.marker,this.options.overviewRulerOptions&&!this.options.overviewRulerOptions.position&&(this.options.overviewRulerOptions.position="full")}get backgroundColorRGB(){return this._cachedBg===null&&(this.options.backgroundColor?this._cachedBg=z.toColor(this.options.backgroundColor):this._cachedBg=void 0),this._cachedBg}get foregroundColorRGB(){return this._cachedFg===null&&(this.options.foregroundColor?this._cachedFg=z.toColor(this.options.foregroundColor):this._cachedFg=void 0),this._cachedFg}dispose(){this._onDispose.fire(),super.dispose()}};var Sc=1e3,In=class{constructor(t,e=Sc){this._renderCallback=t;this._debounceThresholdMS=e;this._lastRefreshMs=0;this._additionalRefreshRequested=!1}dispose(){this._refreshTimeoutID&&clearTimeout(this._refreshTimeoutID)}refresh(t,e,i){this._rowCount=i,t=t!==void 0?t:0,e=e!==void 0?e:this._rowCount-1,this._rowStart=this._rowStart!==void 0?Math.min(this._rowStart,t):t,this._rowEnd=this._rowEnd!==void 0?Math.max(this._rowEnd,e):e;let r=performance.now();if(r-this._lastRefreshMs>=this._debounceThresholdMS)this._lastRefreshMs=r,this._innerRefresh();else if(!this._additionalRefreshRequested){let n=r-this._lastRefreshMs,o=this._debounceThresholdMS-n;this._additionalRefreshRequested=!0,this._refreshTimeoutID=window.setTimeout(()=>{this._lastRefreshMs=performance.now(),this._innerRefresh(),this._additionalRefreshRequested=!1,this._refreshTimeoutID=void 0},o)}}_innerRefresh(){if(this._rowStart===void 0||this._rowEnd===void 0||this._rowCount===void 0)return;let t=Math.max(this._rowStart,0),e=Math.min(this._rowEnd,this._rowCount-1);this._rowStart=void 0,this._rowEnd=void 0,this._renderCallback(t,e)}};var xl=20;var wl=!1,Tt=class extends D{constructor(e,i,r,n){super();this._terminal=e;this._coreBrowserService=r;this._renderService=n;this._rowColumns=new WeakMap;this._liveRegionLineCount=0;this._charsToConsume=[];this._charsToAnnounce="";let o=this._coreBrowserService.mainDocument;this._accessibilityContainer=o.createElement("div"),this._accessibilityContainer.classList.add("xterm-accessibility"),this._rowContainer=o.createElement("div"),this._rowContainer.setAttribute("role","list"),this._rowContainer.classList.add("xterm-accessibility-tree"),this._rowElements=[];for(let l=0;l<this._terminal.rows;l++)this._rowElements[l]=this._createAccessibilityTreeNode(),this._rowContainer.appendChild(this._rowElements[l]);if(this._topBoundaryFocusListener=l=>this._handleBoundaryFocus(l,0),this._bottomBoundaryFocusListener=l=>this._handleBoundaryFocus(l,1),this._rowElements[0].addEventListener("focus",this._topBoundaryFocusListener),this._rowElements[this._rowElements.length-1].addEventListener("focus",this._bottomBoundaryFocusListener),this._accessibilityContainer.appendChild(this._rowContainer),this._liveRegion=o.createElement("div"),this._liveRegion.classList.add("live-region"),this._liveRegion.setAttribute("aria-live","assertive"),this._accessibilityContainer.appendChild(this._liveRegion),this._liveRegionDebouncer=this._register(new In(this._renderRows.bind(this))),!this._terminal.element)throw new Error("Cannot enable accessibility before Terminal.open");wl?(this._accessibilityContainer.classList.add("debug"),this._rowContainer.classList.add("debug"),this._debugRootContainer=o.createElement("div"),this._debugRootContainer.classList.add("xterm"),this._debugRootContainer.appendChild(o.createTextNode("------start a11y------")),this._debugRootContainer.appendChild(this._accessibilityContainer),this._debugRootContainer.appendChild(o.createTextNode("------end a11y------")),this._terminal.element.insertAdjacentElement("afterend",this._debugRootContainer)):this._terminal.element.insertAdjacentElement("afterbegin",this._accessibilityContainer),this._register(this._terminal.onResize(l=>this._handleResize(l.rows))),this._register(this._terminal.onRender(l=>this._refreshRows(l.start,l.end))),this._register(this._terminal.onScroll(()=>this._refreshRows())),this._register(this._terminal.onA11yChar(l=>this._handleChar(l))),this._register(this._terminal.onLineFeed(()=>this._handleChar(`
`))),this._register(this._terminal.onA11yTab(l=>this._handleTab(l))),this._register(this._terminal.onKey(l=>this._handleKey(l.key))),this._register(this._terminal.onBlur(()=>this._clearLiveRegion())),this._register(this._renderService.onDimensionsChange(()=>this._refreshRowsDimensions())),this._register(L(o,"selectionchange",()=>this._handleSelectionChange())),this._register(this._coreBrowserService.onDprChange(()=>this._refreshRowsDimensions())),this._refreshRowsDimensions(),this._refreshRows(),this._register(C(()=>{wl?this._debugRootContainer.remove():this._accessibilityContainer.remove(),this._rowElements.length=0}))}_handleTab(e){for(let i=0;i<e;i++)this._handleChar(" ")}_handleChar(e){this._liveRegionLineCount<xl+1&&(this._charsToConsume.length>0?this._charsToConsume.shift()!==e&&(this._charsToAnnounce+=e):this._charsToAnnounce+=e,e===`
`&&(this._liveRegionLineCount++,this._liveRegionLineCount===xl+1&&(this._liveRegion.textContent+=_i.get())))}_clearLiveRegion(){this._liveRegion.textContent="",this._liveRegionLineCount=0}_handleKey(e){this._clearLiveRegion(),/\p{Control}/u.test(e)||this._charsToConsume.push(e)}_refreshRows(e,i){this._liveRegionDebouncer.refresh(e,i,this._terminal.rows)}_renderRows(e,i){let r=this._terminal.buffer,n=r.lines.length.toString();for(let o=e;o<=i;o++){let l=r.lines.get(r.ydisp+o),a=[],u=l?.translateToString(!0,void 0,void 0,a)||"",h=(r.ydisp+o+1).toString(),c=this._rowElements[o];c&&(u.length===0?(c.textContent="\xA0",this._rowColumns.set(c,[0,1])):(c.textContent=u,this._rowColumns.set(c,a)),c.setAttribute("aria-posinset",h),c.setAttribute("aria-setsize",n),this._alignRowWidth(c))}this._announceCharacters()}_announceCharacters(){this._charsToAnnounce.length!==0&&(this._liveRegion.textContent+=this._charsToAnnounce,this._charsToAnnounce="")}_handleBoundaryFocus(e,i){let r=e.target,n=this._rowElements[i===0?1:this._rowElements.length-2],o=r.getAttribute("aria-posinset"),l=i===0?"1":`${this._terminal.buffer.lines.length}`;if(o===l||e.relatedTarget!==n)return;let a,u;if(i===0?(a=r,u=this._rowElements.pop(),this._rowContainer.removeChild(u)):(a=this._rowElements.shift(),u=r,this._rowContainer.removeChild(a)),a.removeEventListener("focus",this._topBoundaryFocusListener),u.removeEventListener("focus",this._bottomBoundaryFocusListener),i===0){let h=this._createAccessibilityTreeNode();this._rowElements.unshift(h),this._rowContainer.insertAdjacentElement("afterbegin",h)}else{let h=this._createAccessibilityTreeNode();this._rowElements.push(h),this._rowContainer.appendChild(h)}this._rowElements[0].addEventListener("focus",this._topBoundaryFocusListener),this._rowElements[this._rowElements.length-1].addEventListener("focus",this._bottomBoundaryFocusListener),this._terminal.scrollLines(i===0?-1:1),this._rowElements[i===0?1:this._rowElements.length-2].focus(),e.preventDefault(),e.stopImmediatePropagation()}_handleSelectionChange(){if(this._rowElements.length===0)return;let e=this._coreBrowserService.mainDocument.getSelection();if(!e)return;if(e.isCollapsed){this._rowContainer.contains(e.anchorNode)&&this._terminal.clearSelection();return}if(!e.anchorNode||!e.focusNode){console.error("anchorNode and/or focusNode are null");return}let i={node:e.anchorNode,offset:e.anchorOffset},r={node:e.focusNode,offset:e.focusOffset};if((i.node.compareDocumentPosition(r.node)&Node.DOCUMENT_POSITION_PRECEDING||i.node===r.node&&i.offset>r.offset)&&([i,r]=[r,i]),i.node.compareDocumentPosition(this._rowElements[0])&(Node.DOCUMENT_POSITION_CONTAINED_BY|Node.DOCUMENT_POSITION_FOLLOWING)&&(i={node:this._rowElements[0].childNodes[0],offset:0}),!this._rowContainer.contains(i.node))return;let n=this._rowElements.slice(-1)[0];if(r.node.compareDocumentPosition(n)&(Node.DOCUMENT_POSITION_CONTAINED_BY|Node.DOCUMENT_POSITION_PRECEDING)&&(r={node:n,offset:n.textContent?.length??0}),!this._rowContainer.contains(r.node))return;let o=({node:u,offset:h})=>{let c=u instanceof Text?u.parentNode:u,d=parseInt(c?.getAttribute("aria-posinset"),10)-1;if(isNaN(d))return console.warn("row is invalid. Race condition?"),null;let _=this._rowColumns.get(c);if(!_)return console.warn("columns is null. Race condition?"),null;let p=h<_.length?_[h]:_.slice(-1)[0]+1;return p>=this._terminal.cols&&(++d,p=0),{row:d,column:p}},l=o(i),a=o(r);if(!(!l||!a)){if(l.row>a.row||l.row===a.row&&l.column>=a.column)throw new Error("invalid range");this._terminal.select(l.column,l.row,(a.row-l.row)*this._terminal.cols-l.column+a.column)}}_handleResize(e){this._rowElements[this._rowElements.length-1].removeEventListener("focus",this._bottomBoundaryFocusListener);for(let i=this._rowContainer.children.length;i<this._terminal.rows;i++)this._rowElements[i]=this._createAccessibilityTreeNode(),this._rowContainer.appendChild(this._rowElements[i]);for(;this._rowElements.length>e;)this._rowContainer.removeChild(this._rowElements.pop());this._rowElements[this._rowElements.length-1].addEventListener("focus",this._bottomBoundaryFocusListener),this._refreshRowsDimensions()}_createAccessibilityTreeNode(){let e=this._coreBrowserService.mainDocument.createElement("div");return e.setAttribute("role","listitem"),e.tabIndex=-1,this._refreshRowDimensions(e),e}_refreshRowsDimensions(){if(this._renderService.dimensions.css.cell.height){Object.assign(this._accessibilityContainer.style,{width:`${this._renderService.dimensions.css.canvas.width}px`,fontSize:`${this._terminal.options.fontSize}px`}),this._rowElements.length!==this._terminal.rows&&this._handleResize(this._terminal.rows);for(let e=0;e<this._terminal.rows;e++)this._refreshRowDimensions(this._rowElements[e]),this._alignRowWidth(this._rowElements[e])}}_refreshRowDimensions(e){e.style.height=`${this._renderService.dimensions.css.cell.height}px`}_alignRowWidth(e){e.style.transform="";let i=e.getBoundingClientRect().width,r=this._rowColumns.get(e)?.slice(-1)?.[0];if(!r)return;let n=r*this._renderService.dimensions.css.cell.width;e.style.transform=`scaleX(${n/i})`}};Tt=M([S(1,xt),S(2,ae),S(3,ce)],Tt);var hi=class extends D{constructor(e,i,r,n,o){super();this._element=e;this._mouseService=i;this._renderService=r;this._bufferService=n;this._linkProviderService=o;this._linkCacheDisposables=[];this._isMouseOut=!0;this._wasResized=!1;this._activeLine=-1;this._onShowLinkUnderline=this._register(new v);this.onShowLinkUnderline=this._onShowLinkUnderline.event;this._onHideLinkUnderline=this._register(new v);this.onHideLinkUnderline=this._onHideLinkUnderline.event;this._register(C(()=>{Ne(this._linkCacheDisposables),this._linkCacheDisposables.length=0,this._lastMouseEvent=void 0,this._activeProviderReplies?.clear()})),this._register(this._bufferService.onResize(()=>{this._clearCurrentLink(),this._wasResized=!0})),this._register(L(this._element,"mouseleave",()=>{this._isMouseOut=!0,this._clearCurrentLink()})),this._register(L(this._element,"mousemove",this._handleMouseMove.bind(this))),this._register(L(this._element,"mousedown",this._handleMouseDown.bind(this))),this._register(L(this._element,"mouseup",this._handleMouseUp.bind(this)))}get currentLink(){return this._currentLink}_handleMouseMove(e){this._lastMouseEvent=e;let i=this._positionFromMouseEvent(e,this._element,this._mouseService);if(!i)return;this._isMouseOut=!1;let r=e.composedPath();for(let n=0;n<r.length;n++){let o=r[n];if(o.classList.contains("xterm"))break;if(o.classList.contains("xterm-hover"))return}(!this._lastBufferCell||i.x!==this._lastBufferCell.x||i.y!==this._lastBufferCell.y)&&(this._handleHover(i),this._lastBufferCell=i)}_handleHover(e){if(this._activeLine!==e.y||this._wasResized){this._clearCurrentLink(),this._askForLink(e,!1),this._wasResized=!1;return}this._currentLink&&this._linkAtPosition(this._currentLink.link,e)||(this._clearCurrentLink(),this._askForLink(e,!0))}_askForLink(e,i){(!this._activeProviderReplies||!i)&&(this._activeProviderReplies?.forEach(n=>{n?.forEach(o=>{o.link.dispose&&o.link.dispose()})}),this._activeProviderReplies=new Map,this._activeLine=e.y);let r=!1;for(let[n,o]of this._linkProviderService.linkProviders.entries())i?this._activeProviderReplies?.get(n)&&(r=this._checkLinkProviderResult(n,e,r)):o.provideLinks(e.y,l=>{if(this._isMouseOut)return;let a=l?.map(u=>({link:u}));this._activeProviderReplies?.set(n,a),r=this._checkLinkProviderResult(n,e,r),this._activeProviderReplies?.size===this._linkProviderService.linkProviders.length&&this._removeIntersectingLinks(e.y,this._activeProviderReplies)})}_removeIntersectingLinks(e,i){let r=new Set;for(let n=0;n<i.size;n++){let o=i.get(n);if(o)for(let l=0;l<o.length;l++){let a=o[l],u=a.link.range.start.y<e?0:a.link.range.start.x,h=a.link.range.end.y>e?this._bufferService.cols:a.link.range.end.x;for(let c=u;c<=h;c++){if(r.has(c)){o.splice(l--,1);break}r.add(c)}}}}_checkLinkProviderResult(e,i,r){if(!this._activeProviderReplies)return r;let n=this._activeProviderReplies.get(e),o=!1;for(let l=0;l<e;l++)(!this._activeProviderReplies.has(l)||this._activeProviderReplies.get(l))&&(o=!0);if(!o&&n){let l=n.find(a=>this._linkAtPosition(a.link,i));l&&(r=!0,this._handleNewLink(l))}if(this._activeProviderReplies.size===this._linkProviderService.linkProviders.length&&!r)for(let l=0;l<this._activeProviderReplies.size;l++){let a=this._activeProviderReplies.get(l)?.find(u=>this._linkAtPosition(u.link,i));if(a){r=!0,this._handleNewLink(a);break}}return r}_handleMouseDown(){this._mouseDownLink=this._currentLink}_handleMouseUp(e){if(!this._currentLink)return;let i=this._positionFromMouseEvent(e,this._element,this._mouseService);i&&this._mouseDownLink&&Ec(this._mouseDownLink.link,this._currentLink.link)&&this._linkAtPosition(this._currentLink.link,i)&&this._currentLink.link.activate(e,this._currentLink.link.text)}_clearCurrentLink(e,i){!this._currentLink||!this._lastMouseEvent||(!e||!i||this._currentLink.link.range.start.y>=e&&this._currentLink.link.range.end.y<=i)&&(this._linkLeave(this._element,this._currentLink.link,this._lastMouseEvent),this._currentLink=void 0,Ne(this._linkCacheDisposables),this._linkCacheDisposables.length=0)}_handleNewLink(e){if(!this._lastMouseEvent)return;let i=this._positionFromMouseEvent(this._lastMouseEvent,this._element,this._mouseService);i&&this._linkAtPosition(e.link,i)&&(this._currentLink=e,this._currentLink.state={decorations:{underline:e.link.decorations===void 0?!0:e.link.decorations.underline,pointerCursor:e.link.decorations===void 0?!0:e.link.decorations.pointerCursor},isHovered:!0},this._linkHover(this._element,e.link,this._lastMouseEvent),e.link.decorations={},Object.defineProperties(e.link.decorations,{pointerCursor:{get:()=>this._currentLink?.state?.decorations.pointerCursor,set:r=>{this._currentLink?.state&&this._currentLink.state.decorations.pointerCursor!==r&&(this._currentLink.state.decorations.pointerCursor=r,this._currentLink.state.isHovered&&this._element.classList.toggle("xterm-cursor-pointer",r))}},underline:{get:()=>this._currentLink?.state?.decorations.underline,set:r=>{this._currentLink?.state&&this._currentLink?.state?.decorations.underline!==r&&(this._currentLink.state.decorations.underline=r,this._currentLink.state.isHovered&&this._fireUnderlineEvent(e.link,r))}}}),this._linkCacheDisposables.push(this._renderService.onRenderedViewportChange(r=>{if(!this._currentLink)return;let n=r.start===0?0:r.start+1+this._bufferService.buffer.ydisp,o=this._bufferService.buffer.ydisp+1+r.end;if(this._currentLink.link.range.start.y>=n&&this._currentLink.link.range.end.y<=o&&(this._clearCurrentLink(n,o),this._lastMouseEvent)){let l=this._positionFromMouseEvent(this._lastMouseEvent,this._element,this._mouseService);l&&this._askForLink(l,!1)}})))}_linkHover(e,i,r){this._currentLink?.state&&(this._currentLink.state.isHovered=!0,this._currentLink.state.decorations.underline&&this._fireUnderlineEvent(i,!0),this._currentLink.state.decorations.pointerCursor&&e.classList.add("xterm-cursor-pointer")),i.hover&&i.hover(r,i.text)}_fireUnderlineEvent(e,i){let r=e.range,n=this._bufferService.buffer.ydisp,o=this._createLinkUnderlineEvent(r.start.x-1,r.start.y-n-1,r.end.x,r.end.y-n-1,void 0);(i?this._onShowLinkUnderline:this._onHideLinkUnderline).fire(o)}_linkLeave(e,i,r){this._currentLink?.state&&(this._currentLink.state.isHovered=!1,this._currentLink.state.decorations.underline&&this._fireUnderlineEvent(i,!1),this._currentLink.state.decorations.pointerCursor&&e.classList.remove("xterm-cursor-pointer")),i.leave&&i.leave(r,i.text)}_linkAtPosition(e,i){let r=e.range.start.y*this._bufferService.cols+e.range.start.x,n=e.range.end.y*this._bufferService.cols+e.range.end.x,o=i.y*this._bufferService.cols+i.x;return r<=o&&o<=n}_positionFromMouseEvent(e,i,r){let n=r.getCoords(e,i,this._bufferService.cols,this._bufferService.rows);if(n)return{x:n[0],y:n[1]+this._bufferService.buffer.ydisp}}_createLinkUnderlineEvent(e,i,r,n,o){return{x1:e,y1:i,x2:r,y2:n,cols:this._bufferService.cols,fg:o}}};hi=M([S(1,Dt),S(2,ce),S(3,F),S(4,lr)],hi);function Ec(s,t){return s.text===t.text&&s.range.start.x===t.range.start.x&&s.range.start.y===t.range.start.y&&s.range.end.x===t.range.end.x&&s.range.end.y===t.range.end.y}var yn=class extends Sn{constructor(e={}){super(e);this._linkifier=this._register(new ye);this.browser=tn;this._keyDownHandled=!1;this._keyDownSeen=!1;this._keyPressHandled=!1;this._unprocessedDeadKey=!1;this._accessibilityManager=this._register(new ye);this._onCursorMove=this._register(new v);this.onCursorMove=this._onCursorMove.event;this._onKey=this._register(new v);this.onKey=this._onKey.event;this._onRender=this._register(new v);this.onRender=this._onRender.event;this._onSelectionChange=this._register(new v);this.onSelectionChange=this._onSelectionChange.event;this._onTitleChange=this._register(new v);this.onTitleChange=this._onTitleChange.event;this._onBell=this._register(new v);this.onBell=this._onBell.event;this._onFocus=this._register(new v);this._onBlur=this._register(new v);this._onA11yCharEmitter=this._register(new v);this._onA11yTabEmitter=this._register(new v);this._onWillOpen=this._register(new v);this._setup(),this._decorationService=this._instantiationService.createInstance(Tn),this._instantiationService.setService(Be,this._decorationService),this._linkProviderService=this._instantiationService.createInstance(Qr),this._instantiationService.setService(lr,this._linkProviderService),this._linkProviderService.registerLinkProvider(this._instantiationService.createInstance(wt)),this._register(this._inputHandler.onRequestBell(()=>this._onBell.fire())),this._register(this._inputHandler.onRequestRefreshRows(i=>this.refresh(i?.start??0,i?.end??this.rows-1))),this._register(this._inputHandler.onRequestSendFocus(()=>this._reportFocus())),this._register(this._inputHandler.onRequestReset(()=>this.reset())),this._register(this._inputHandler.onRequestWindowsOptionsReport(i=>this._reportWindowsOptions(i))),this._register(this._inputHandler.onColor(i=>this._handleColorEvent(i))),this._register($.forward(this._inputHandler.onCursorMove,this._onCursorMove)),this._register($.forward(this._inputHandler.onTitleChange,this._onTitleChange)),this._register($.forward(this._inputHandler.onA11yChar,this._onA11yCharEmitter)),this._register($.forward(this._inputHandler.onA11yTab,this._onA11yTabEmitter)),this._register(this._bufferService.onResize(i=>this._afterResize(i.cols,i.rows))),this._register(C(()=>{this._customKeyEventHandler=void 0,this.element?.parentNode?.removeChild(this.element)}))}get linkifier(){return this._linkifier.value}get onFocus(){return this._onFocus.event}get onBlur(){return this._onBlur.event}get onA11yChar(){return this._onA11yCharEmitter.event}get onA11yTab(){return this._onA11yTabEmitter.event}get onWillOpen(){return this._onWillOpen.event}_handleColorEvent(e){if(this._themeService)for(let i of e){let r,n="";switch(i.index){case 256:r="foreground",n="10";break;case 257:r="background",n="11";break;case 258:r="cursor",n="12";break;default:r="ansi",n="4;"+i.index}switch(i.type){case 0:let o=U.toColorRGB(r==="ansi"?this._themeService.colors.ansi[i.index]:this._themeService.colors[r]);this.coreService.triggerDataEvent(`${b.ESC}]${n};${ml(o)}${fs.ST}`);break;case 1:if(r==="ansi")this._themeService.modifyColors(l=>l.ansi[i.index]=j.toColor(...i.color));else{let l=r;this._themeService.modifyColors(a=>a[l]=j.toColor(...i.color))}break;case 2:this._themeService.restoreColor(i.index);break}}}_setup(){super._setup(),this._customKeyEventHandler=void 0}get buffer(){return this.buffers.active}focus(){this.textarea&&this.textarea.focus({preventScroll:!0})}_handleScreenReaderModeOptionChange(e){e?!this._accessibilityManager.value&&this._renderService&&(this._accessibilityManager.value=this._instantiationService.createInstance(Tt,this)):this._accessibilityManager.clear()}_handleTextAreaFocus(e){this.coreService.decPrivateModes.sendFocus&&this.coreService.triggerDataEvent(b.ESC+"[I"),this.element.classList.add("focus"),this._showCursor(),this._onFocus.fire()}blur(){return this.textarea?.blur()}_handleTextAreaBlur(){this.textarea.value="",this.refresh(this.buffer.y,this.buffer.y),this.coreService.decPrivateModes.sendFocus&&this.coreService.triggerDataEvent(b.ESC+"[O"),this.element.classList.remove("focus"),this._onBlur.fire()}_syncTextArea(){if(!this.textarea||!this.buffer.isCursorInViewport||this._compositionHelper.isComposing||!this._renderService)return;let e=this.buffer.ybase+this.buffer.y,i=this.buffer.lines.get(e);if(!i)return;let r=Math.min(this.buffer.x,this.cols-1),n=this._renderService.dimensions.css.cell.height,o=i.getWidth(r),l=this._renderService.dimensions.css.cell.width*o,a=this.buffer.y*this._renderService.dimensions.css.cell.height,u=r*this._renderService.dimensions.css.cell.width;this.textarea.style.left=u+"px",this.textarea.style.top=a+"px",this.textarea.style.width=l+"px",this.textarea.style.height=n+"px",this.textarea.style.lineHeight=n+"px",this.textarea.style.zIndex="-5"}_initGlobal(){this._bindKeys(),this._register(L(this.element,"copy",i=>{this.hasSelection()&&Vs(i,this._selectionService)}));let e=i=>qs(i,this.textarea,this.coreService,this.optionsService);this._register(L(this.textarea,"paste",e)),this._register(L(this.element,"paste",e)),Ss?this._register(L(this.element,"mousedown",i=>{i.button===2&&Pn(i,this.textarea,this.screenElement,this._selectionService,this.options.rightClickSelectsWord)})):this._register(L(this.element,"contextmenu",i=>{Pn(i,this.textarea,this.screenElement,this._selectionService,this.options.rightClickSelectsWord)})),Bi&&this._register(L(this.element,"auxclick",i=>{i.button===1&&Mn(i,this.textarea,this.screenElement)}))}_bindKeys(){this._register(L(this.textarea,"keyup",e=>this._keyUp(e),!0)),this._register(L(this.textarea,"keydown",e=>this._keyDown(e),!0)),this._register(L(this.textarea,"keypress",e=>this._keyPress(e),!0)),this._register(L(this.textarea,"compositionstart",()=>this._compositionHelper.compositionstart())),this._register(L(this.textarea,"compositionupdate",e=>this._compositionHelper.compositionupdate(e))),this._register(L(this.textarea,"compositionend",()=>this._compositionHelper.compositionend())),this._register(L(this.textarea,"input",e=>this._inputEvent(e),!0)),this._register(this.onRender(()=>this._compositionHelper.updateCompositionElements()))}open(e){if(!e)throw new Error("Terminal requires a parent element.");if(e.isConnected||this._logService.debug("Terminal.open was called on an element that was not attached to the DOM"),this.element?.ownerDocument.defaultView&&this._coreBrowserService){this.element.ownerDocument.defaultView!==this._coreBrowserService.window&&(this._coreBrowserService.window=this.element.ownerDocument.defaultView);return}this._document=e.ownerDocument,this.options.documentOverride&&this.options.documentOverride instanceof Document&&(this._document=this.optionsService.rawOptions.documentOverride),this.element=this._document.createElement("div"),this.element.dir="ltr",this.element.classList.add("terminal"),this.element.classList.add("xterm"),e.appendChild(this.element);let i=this._document.createDocumentFragment();this._viewportElement=this._document.createElement("div"),this._viewportElement.classList.add("xterm-viewport"),i.appendChild(this._viewportElement),this.screenElement=this._document.createElement("div"),this.screenElement.classList.add("xterm-screen"),this._register(L(this.screenElement,"mousemove",o=>this.updateCursorStyle(o))),this._helperContainer=this._document.createElement("div"),this._helperContainer.classList.add("xterm-helpers"),this.screenElement.appendChild(this._helperContainer),i.appendChild(this.screenElement);let r=this.textarea=this._document.createElement("textarea");this.textarea.classList.add("xterm-helper-textarea"),this.textarea.setAttribute("aria-label",mi.get()),Ts||this.textarea.setAttribute("aria-multiline","false"),this.textarea.setAttribute("autocorrect","off"),this.textarea.setAttribute("autocapitalize","off"),this.textarea.setAttribute("spellcheck","false"),this.textarea.tabIndex=0,this._register(this.optionsService.onSpecificOptionChange("disableStdin",()=>r.readOnly=this.optionsService.rawOptions.disableStdin)),this.textarea.readOnly=this.optionsService.rawOptions.disableStdin,this._coreBrowserService=this._register(this._instantiationService.createInstance(Jr,this.textarea,e.ownerDocument.defaultView??window,this._document??typeof window<"u"?window.document:null)),this._instantiationService.setService(ae,this._coreBrowserService),this._register(L(this.textarea,"focus",o=>this._handleTextAreaFocus(o))),this._register(L(this.textarea,"blur",()=>this._handleTextAreaBlur())),this._helperContainer.appendChild(this.textarea),this._charSizeService=this._instantiationService.createInstance(jt,this._document,this._helperContainer),this._instantiationService.setService(nt,this._charSizeService),this._themeService=this._instantiationService.createInstance(ti),this._instantiationService.setService(Re,this._themeService),this._characterJoinerService=this._instantiationService.createInstance(ct),this._instantiationService.setService(or,this._characterJoinerService),this._renderService=this._register(this._instantiationService.createInstance(Qt,this.rows,this.screenElement)),this._instantiationService.setService(ce,this._renderService),this._register(this._renderService.onRenderedViewportChange(o=>this._onRender.fire(o))),this.onResize(o=>this._renderService.resize(o.cols,o.rows)),this._compositionView=this._document.createElement("div"),this._compositionView.classList.add("composition-view"),this._compositionHelper=this._instantiationService.createInstance($t,this.textarea,this._compositionView),this._helperContainer.appendChild(this._compositionView),this._mouseService=this._instantiationService.createInstance(Xt),this._instantiationService.setService(Dt,this._mouseService);let n=this._linkifier.value=this._register(this._instantiationService.createInstance(hi,this.screenElement));this.element.appendChild(i);try{this._onWillOpen.fire(this.element)}catch{}this._renderService.hasRenderer()||this._renderService.setRenderer(this._createRenderer()),this._register(this.onCursorMove(()=>{this._renderService.handleCursorMove(),this._syncTextArea()})),this._register(this.onResize(()=>this._renderService.handleResize(this.cols,this.rows))),this._register(this.onBlur(()=>this._renderService.handleBlur())),this._register(this.onFocus(()=>this._renderService.handleFocus())),this._viewport=this._register(this._instantiationService.createInstance(zt,this.element,this.screenElement)),this._register(this._viewport.onRequestScrollLines(o=>{super.scrollLines(o,!1),this.refresh(0,this.rows-1)})),this._selectionService=this._register(this._instantiationService.createInstance(ei,this.element,this.screenElement,n)),this._instantiationService.setService(Qs,this._selectionService),this._register(this._selectionService.onRequestScrollLines(o=>this.scrollLines(o.amount,o.suppressScrollEvent))),this._register(this._selectionService.onSelectionChange(()=>this._onSelectionChange.fire())),this._register(this._selectionService.onRequestRedraw(o=>this._renderService.handleSelectionChanged(o.start,o.end,o.columnSelectMode))),this._register(this._selectionService.onLinuxMouseSelection(o=>{this.textarea.value=o,this.textarea.focus(),this.textarea.select()})),this._register($.any(this._onScroll.event,this._inputHandler.onScroll)(()=>{this._selectionService.refresh(),this._viewport?.queueSync()})),this._register(this._instantiationService.createInstance(Gt,this.screenElement)),this._register(L(this.element,"mousedown",o=>this._selectionService.handleMouseDown(o))),this.coreMouseService.areMouseEventsActive?(this._selectionService.disable(),this.element.classList.add("enable-mouse-events")):this._selectionService.enable(),this.options.screenReaderMode&&(this._accessibilityManager.value=this._instantiationService.createInstance(Tt,this)),this._register(this.optionsService.onSpecificOptionChange("screenReaderMode",o=>this._handleScreenReaderModeOptionChange(o))),this.options.overviewRuler.width&&(this._overviewRulerRenderer=this._register(this._instantiationService.createInstance(bt,this._viewportElement,this.screenElement))),this.optionsService.onSpecificOptionChange("overviewRuler",o=>{!this._overviewRulerRenderer&&o&&this._viewportElement&&this.screenElement&&(this._overviewRulerRenderer=this._register(this._instantiationService.createInstance(bt,this._viewportElement,this.screenElement)))}),this._charSizeService.measure(),this.refresh(0,this.rows-1),this._initGlobal(),this.bindMouse()}_createRenderer(){return this._instantiationService.createInstance(Yt,this,this._document,this.element,this.screenElement,this._viewportElement,this._helperContainer,this.linkifier)}bindMouse(){let e=this,i=this.element;function r(l){let a=e._mouseService.getMouseReportCoords(l,e.screenElement);if(!a)return!1;let u,h;switch(l.overrideType||l.type){case"mousemove":h=32,l.buttons===void 0?(u=3,l.button!==void 0&&(u=l.button<3?l.button:3)):u=l.buttons&1?0:l.buttons&4?1:l.buttons&2?2:3;break;case"mouseup":h=0,u=l.button<3?l.button:3;break;case"mousedown":h=1,u=l.button<3?l.button:3;break;case"wheel":if(e._customWheelEventHandler&&e._customWheelEventHandler(l)===!1)return!1;let c=l.deltaY;if(c===0||e.coreMouseService.consumeWheelEvent(l,e._renderService?.dimensions?.device?.cell?.height,e._coreBrowserService?.dpr)===0)return!1;h=c<0?0:1,u=4;break;default:return!1}return h===void 0||u===void 0||u>4?!1:e.coreMouseService.triggerMouseEvent({col:a.col,row:a.row,x:a.x,y:a.y,button:u,action:h,ctrl:l.ctrlKey,alt:l.altKey,shift:l.shiftKey})}let n={mouseup:null,wheel:null,mousedrag:null,mousemove:null},o={mouseup:l=>(r(l),l.buttons||(this._document.removeEventListener("mouseup",n.mouseup),n.mousedrag&&this._document.removeEventListener("mousemove",n.mousedrag)),this.cancel(l)),wheel:l=>(r(l),this.cancel(l,!0)),mousedrag:l=>{l.buttons&&r(l)},mousemove:l=>{l.buttons||r(l)}};this._register(this.coreMouseService.onProtocolChange(l=>{l?(this.optionsService.rawOptions.logLevel==="debug"&&this._logService.debug("Binding to mouse events:",this.coreMouseService.explainEvents(l)),this.element.classList.add("enable-mouse-events"),this._selectionService.disable()):(this._logService.debug("Unbinding from mouse events."),this.element.classList.remove("enable-mouse-events"),this._selectionService.enable()),l&8?n.mousemove||(i.addEventListener("mousemove",o.mousemove),n.mousemove=o.mousemove):(i.removeEventListener("mousemove",n.mousemove),n.mousemove=null),l&16?n.wheel||(i.addEventListener("wheel",o.wheel,{passive:!1}),n.wheel=o.wheel):(i.removeEventListener("wheel",n.wheel),n.wheel=null),l&2?n.mouseup||(n.mouseup=o.mouseup):(this._document.removeEventListener("mouseup",n.mouseup),n.mouseup=null),l&4?n.mousedrag||(n.mousedrag=o.mousedrag):(this._document.removeEventListener("mousemove",n.mousedrag),n.mousedrag=null)})),this.coreMouseService.activeProtocol=this.coreMouseService.activeProtocol,this._register(L(i,"mousedown",l=>{if(l.preventDefault(),this.focus(),!(!this.coreMouseService.areMouseEventsActive||this._selectionService.shouldForceSelection(l)))return r(l),n.mouseup&&this._document.addEventListener("mouseup",n.mouseup),n.mousedrag&&this._document.addEventListener("mousemove",n.mousedrag),this.cancel(l)})),this._register(L(i,"wheel",l=>{if(!n.wheel){if(this._customWheelEventHandler&&this._customWheelEventHandler(l)===!1)return!1;if(!this.buffer.hasScrollback){if(l.deltaY===0)return!1;if(e.coreMouseService.consumeWheelEvent(l,e._renderService?.dimensions?.device?.cell?.height,e._coreBrowserService?.dpr)===0)return this.cancel(l,!0);let h=b.ESC+(this.coreService.decPrivateModes.applicationCursorKeys?"O":"[")+(l.deltaY<0?"A":"B");return this.coreService.triggerDataEvent(h,!0),this.cancel(l,!0)}}},{passive:!1}))}refresh(e,i){this._renderService?.refreshRows(e,i)}updateCursorStyle(e){this._selectionService?.shouldColumnSelect(e)?this.element.classList.add("column-select"):this.element.classList.remove("column-select")}_showCursor(){this.coreService.isCursorInitialized||(this.coreService.isCursorInitialized=!0,this.refresh(this.buffer.y,this.buffer.y))}scrollLines(e,i){this._viewport?this._viewport.scrollLines(e):super.scrollLines(e,i),this.refresh(0,this.rows-1)}scrollPages(e){this.scrollLines(e*(this.rows-1))}scrollToTop(){this.scrollLines(-this._bufferService.buffer.ydisp)}scrollToBottom(e){e&&this._viewport?this._viewport.scrollToLine(this.buffer.ybase,!0):this.scrollLines(this._bufferService.buffer.ybase-this._bufferService.buffer.ydisp)}scrollToLine(e){let i=e-this._bufferService.buffer.ydisp;i!==0&&this.scrollLines(i)}paste(e){Cn(e,this.textarea,this.coreService,this.optionsService)}attachCustomKeyEventHandler(e){this._customKeyEventHandler=e}attachCustomWheelEventHandler(e){this._customWheelEventHandler=e}registerLinkProvider(e){return this._linkProviderService.registerLinkProvider(e)}registerCharacterJoiner(e){if(!this._characterJoinerService)throw new Error("Terminal must be opened first");let i=this._characterJoinerService.register(e);return this.refresh(0,this.rows-1),i}deregisterCharacterJoiner(e){if(!this._characterJoinerService)throw new Error("Terminal must be opened first");this._characterJoinerService.deregister(e)&&this.refresh(0,this.rows-1)}get markers(){return this.buffer.markers}registerMarker(e){return this.buffer.addMarker(this.buffer.ybase+this.buffer.y+e)}registerDecoration(e){return this._decorationService.registerDecoration(e)}hasSelection(){return this._selectionService?this._selectionService.hasSelection:!1}select(e,i,r){this._selectionService.setSelection(e,i,r)}getSelection(){return this._selectionService?this._selectionService.selectionText:""}getSelectionPosition(){if(!(!this._selectionService||!this._selectionService.hasSelection))return{start:{x:this._selectionService.selectionStart[0],y:this._selectionService.selectionStart[1]},end:{x:this._selectionService.selectionEnd[0],y:this._selectionService.selectionEnd[1]}}}clearSelection(){this._selectionService?.clearSelection()}selectAll(){this._selectionService?.selectAll()}selectLines(e,i){this._selectionService?.selectLines(e,i)}_keyDown(e){if(this._keyDownHandled=!1,this._keyDownSeen=!0,this._customKeyEventHandler&&this._customKeyEventHandler(e)===!1)return!1;let i=this.browser.isMac&&this.options.macOptionIsMeta&&e.altKey;if(!i&&!this._compositionHelper.keydown(e))return this.options.scrollOnUserInput&&this.buffer.ybase!==this.buffer.ydisp&&this.scrollToBottom(!0),!1;!i&&(e.key==="Dead"||e.key==="AltGraph")&&(this._unprocessedDeadKey=!0);let r=Il(e,this.coreService.decPrivateModes.applicationCursorKeys,this.browser.isMac,this.options.macOptionIsMeta);if(this.updateCursorStyle(e),r.type===3||r.type===2){let n=this.rows-1;return this.scrollLines(r.type===2?-n:n),this.cancel(e,!0)}if(r.type===1&&this.selectAll(),this._isThirdLevelShift(this.browser,e)||(r.cancel&&this.cancel(e,!0),!r.key)||e.key&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.length===1&&e.key.charCodeAt(0)>=65&&e.key.charCodeAt(0)<=90)return!0;if(this._unprocessedDeadKey)return this._unprocessedDeadKey=!1,!0;if((r.key===b.ETX||r.key===b.CR)&&(this.textarea.value=""),this._onKey.fire({key:r.key,domEvent:e}),this._showCursor(),this.coreService.triggerDataEvent(r.key,!0),!this.optionsService.rawOptions.screenReaderMode||e.altKey||e.ctrlKey)return this.cancel(e,!0);this._keyDownHandled=!0}_isThirdLevelShift(e,i){let r=e.isMac&&!this.options.macOptionIsMeta&&i.altKey&&!i.ctrlKey&&!i.metaKey||e.isWindows&&i.altKey&&i.ctrlKey&&!i.metaKey||e.isWindows&&i.getModifierState("AltGraph");return i.type==="keypress"?r:r&&(!i.keyCode||i.keyCode>47)}_keyUp(e){this._keyDownSeen=!1,!(this._customKeyEventHandler&&this._customKeyEventHandler(e)===!1)&&(Tc(e)||this.focus(),this.updateCursorStyle(e),this._keyPressHandled=!1)}_keyPress(e){let i;if(this._keyPressHandled=!1,this._keyDownHandled||this._customKeyEventHandler&&this._customKeyEventHandler(e)===!1)return!1;if(this.cancel(e),e.charCode)i=e.charCode;else if(e.which===null||e.which===void 0)i=e.keyCode;else if(e.which!==0&&e.charCode!==0)i=e.which;else return!1;return!i||(e.altKey||e.ctrlKey||e.metaKey)&&!this._isThirdLevelShift(this.browser,e)?!1:(i=String.fromCharCode(i),this._onKey.fire({key:i,domEvent:e}),this._showCursor(),this.coreService.triggerDataEvent(i,!0),this._keyPressHandled=!0,this._unprocessedDeadKey=!1,!0)}_inputEvent(e){if(e.data&&e.inputType==="insertText"&&(!e.composed||!this._keyDownSeen)&&!this.optionsService.rawOptions.screenReaderMode){if(this._keyPressHandled)return!1;this._unprocessedDeadKey=!1;let i=e.data;return this.coreService.triggerDataEvent(i,!0),this.cancel(e),!0}return!1}resize(e,i){if(e===this.cols&&i===this.rows){this._charSizeService&&!this._charSizeService.hasValidSize&&this._charSizeService.measure();return}super.resize(e,i)}_afterResize(e,i){this._charSizeService?.measure()}clear(){if(!(this.buffer.ybase===0&&this.buffer.y===0)){this.buffer.clearAllMarkers(),this.buffer.lines.set(0,this.buffer.lines.get(this.buffer.ybase+this.buffer.y)),this.buffer.lines.length=1,this.buffer.ydisp=0,this.buffer.ybase=0,this.buffer.y=0;for(let e=1;e<this.rows;e++)this.buffer.lines.push(this.buffer.getBlankLine(X));this._onScroll.fire({position:this.buffer.ydisp}),this.refresh(0,this.rows-1)}}reset(){this.options.rows=this.rows,this.options.cols=this.cols;let e=this._customKeyEventHandler;this._setup(),super.reset(),this._selectionService?.reset(),this._decorationService.reset(),this._customKeyEventHandler=e,this.refresh(0,this.rows-1)}clearTextureAtlas(){this._renderService?.clearTextureAtlas()}_reportFocus(){this.element?.classList.contains("focus")?this.coreService.triggerDataEvent(b.ESC+"[I"):this.coreService.triggerDataEvent(b.ESC+"[O")}_reportWindowsOptions(e){if(this._renderService)switch(e){case 0:let i=this._renderService.dimensions.css.canvas.width.toFixed(0),r=this._renderService.dimensions.css.canvas.height.toFixed(0);this.coreService.triggerDataEvent(`${b.ESC}[4;${r};${i}t`);break;case 1:let n=this._renderService.dimensions.css.cell.width.toFixed(0),o=this._renderService.dimensions.css.cell.height.toFixed(0);this.coreService.triggerDataEvent(`${b.ESC}[6;${o};${n}t`);break}}cancel(e,i){if(!(!this.options.cancelEvents&&!i))return e.preventDefault(),e.stopPropagation(),!1}};function Tc(s){return s.keyCode===16||s.keyCode===17||s.keyCode===18}var xn=class{constructor(){this._addons=[]}dispose(){for(let t=this._addons.length-1;t>=0;t--)this._addons[t].instance.dispose()}loadAddon(t,e){let i={instance:e,dispose:e.dispose,isDisposed:!1};this._addons.push(i),e.dispose=()=>this._wrappedAddonDispose(i),e.activate(t)}_wrappedAddonDispose(t){if(t.isDisposed)return;let e=-1;for(let i=0;i<this._addons.length;i++)if(this._addons[i]===t){e=i;break}if(e===-1)throw new Error("Could not dispose an addon that has not been loaded");t.isDisposed=!0,t.dispose.apply(t.instance),this._addons.splice(e,1)}};var wn=class{constructor(t){this._line=t}get isWrapped(){return this._line.isWrapped}get length(){return this._line.length}getCell(t,e){if(!(t<0||t>=this._line.length))return e?(this._line.loadCell(t,e),e):this._line.loadCell(t,new q)}translateToString(t,e,i){return this._line.translateToString(t,e,i)}};var Ji=class{constructor(t,e){this._buffer=t;this.type=e}init(t){return this._buffer=t,this}get cursorY(){return this._buffer.y}get cursorX(){return this._buffer.x}get viewportY(){return this._buffer.ydisp}get baseY(){return this._buffer.ybase}get length(){return this._buffer.lines.length}getLine(t){let e=this._buffer.lines.get(t);if(e)return new wn(e)}getNullCell(){return new q}};var Dn=class extends D{constructor(e){super();this._core=e;this._onBufferChange=this._register(new v);this.onBufferChange=this._onBufferChange.event;this._normal=new Ji(this._core.buffers.normal,"normal"),this._alternate=new Ji(this._core.buffers.alt,"alternate"),this._core.buffers.onBufferActivate(()=>this._onBufferChange.fire(this.active))}get active(){if(this._core.buffers.active===this._core.buffers.normal)return this.normal;if(this._core.buffers.active===this._core.buffers.alt)return this.alternate;throw new Error("Active buffer is neither normal nor alternate")}get normal(){return this._normal.init(this._core.buffers.normal)}get alternate(){return this._alternate.init(this._core.buffers.alt)}};var Rn=class{constructor(t){this._core=t}registerCsiHandler(t,e){return this._core.registerCsiHandler(t,i=>e(i.toArray()))}addCsiHandler(t,e){return this.registerCsiHandler(t,e)}registerDcsHandler(t,e){return this._core.registerDcsHandler(t,(i,r)=>e(i,r.toArray()))}addDcsHandler(t,e){return this.registerDcsHandler(t,e)}registerEscHandler(t,e){return this._core.registerEscHandler(t,e)}addEscHandler(t,e){return this.registerEscHandler(t,e)}registerOscHandler(t,e){return this._core.registerOscHandler(t,e)}addOscHandler(t,e){return this.registerOscHandler(t,e)}};var Ln=class{constructor(t){this._core=t}register(t){this._core.unicodeService.register(t)}get versions(){return this._core.unicodeService.versions}get activeVersion(){return this._core.unicodeService.activeVersion}set activeVersion(t){this._core.unicodeService.activeVersion=t}};var Ic=["cols","rows"],Ue=0,Dl=class extends D{constructor(t){super(),this._core=this._register(new yn(t)),this._addonManager=this._register(new xn),this._publicOptions={...this._core.options};let e=r=>this._core.options[r],i=(r,n)=>{this._checkReadonlyOptions(r),this._core.options[r]=n};for(let r in this._core.options){let n={get:e.bind(this,r),set:i.bind(this,r)};Object.defineProperty(this._publicOptions,r,n)}}_checkReadonlyOptions(t){if(Ic.includes(t))throw new Error(`Option "${t}" can only be set in the constructor`)}_checkProposedApi(){if(!this._core.optionsService.rawOptions.allowProposedApi)throw new Error("You must set the allowProposedApi option to true to use proposed API")}get onBell(){return this._core.onBell}get onBinary(){return this._core.onBinary}get onCursorMove(){return this._core.onCursorMove}get onData(){return this._core.onData}get onKey(){return this._core.onKey}get onLineFeed(){return this._core.onLineFeed}get onRender(){return this._core.onRender}get onResize(){return this._core.onResize}get onScroll(){return this._core.onScroll}get onSelectionChange(){return this._core.onSelectionChange}get onTitleChange(){return this._core.onTitleChange}get onWriteParsed(){return this._core.onWriteParsed}get element(){return this._core.element}get parser(){return this._parser||(this._parser=new Rn(this._core)),this._parser}get unicode(){return this._checkProposedApi(),new Ln(this._core)}get textarea(){return this._core.textarea}get rows(){return this._core.rows}get cols(){return this._core.cols}get buffer(){return this._buffer||(this._buffer=this._register(new Dn(this._core))),this._buffer}get markers(){return this._checkProposedApi(),this._core.markers}get modes(){let t=this._core.coreService.decPrivateModes,e="none";switch(this._core.coreMouseService.activeProtocol){case"X10":e="x10";break;case"VT200":e="vt200";break;case"DRAG":e="drag";break;case"ANY":e="any";break}return{applicationCursorKeysMode:t.applicationCursorKeys,applicationKeypadMode:t.applicationKeypad,bracketedPasteMode:t.bracketedPasteMode,insertMode:this._core.coreService.modes.insertMode,mouseTrackingMode:e,originMode:t.origin,reverseWraparoundMode:t.reverseWraparound,sendFocusMode:t.sendFocus,synchronizedOutputMode:t.synchronizedOutput,wraparoundMode:t.wraparound}}get options(){return this._publicOptions}set options(t){for(let e in t)this._publicOptions[e]=t[e]}blur(){this._core.blur()}focus(){this._core.focus()}input(t,e=!0){this._core.input(t,e)}resize(t,e){this._verifyIntegers(t,e),this._core.resize(t,e)}open(t){this._core.open(t)}attachCustomKeyEventHandler(t){this._core.attachCustomKeyEventHandler(t)}attachCustomWheelEventHandler(t){this._core.attachCustomWheelEventHandler(t)}registerLinkProvider(t){return this._core.registerLinkProvider(t)}registerCharacterJoiner(t){return this._checkProposedApi(),this._core.registerCharacterJoiner(t)}deregisterCharacterJoiner(t){this._checkProposedApi(),this._core.deregisterCharacterJoiner(t)}registerMarker(t=0){return this._verifyIntegers(t),this._core.registerMarker(t)}registerDecoration(t){return this._checkProposedApi(),this._verifyPositiveIntegers(t.x??0,t.width??0,t.height??0),this._core.registerDecoration(t)}hasSelection(){return this._core.hasSelection()}select(t,e,i){this._verifyIntegers(t,e,i),this._core.select(t,e,i)}getSelection(){return this._core.getSelection()}getSelectionPosition(){return this._core.getSelectionPosition()}clearSelection(){this._core.clearSelection()}selectAll(){this._core.selectAll()}selectLines(t,e){this._verifyIntegers(t,e),this._core.selectLines(t,e)}dispose(){super.dispose()}scrollLines(t){this._verifyIntegers(t),this._core.scrollLines(t)}scrollPages(t){this._verifyIntegers(t),this._core.scrollPages(t)}scrollToTop(){this._core.scrollToTop()}scrollToBottom(){this._core.scrollToBottom()}scrollToLine(t){this._verifyIntegers(t),this._core.scrollToLine(t)}clear(){this._core.clear()}write(t,e){this._core.write(t,e)}writeln(t,e){this._core.write(t),this._core.write(`\r
`,e)}paste(t){this._core.paste(t)}refresh(t,e){this._verifyIntegers(t,e),this._core.refresh(t,e)}reset(){this._core.reset()}clearTextureAtlas(){this._core.clearTextureAtlas()}loadAddon(t){this._addonManager.loadAddon(this,t)}static get strings(){return{get promptLabel(){return mi.get()},set promptLabel(t){mi.set(t)},get tooMuchOutput(){return _i.get()},set tooMuchOutput(t){_i.set(t)}}}_verifyIntegers(...t){for(Ue of t)if(Ue===1/0||isNaN(Ue)||Ue%1!==0)throw new Error("This API only accepts integers")}_verifyPositiveIntegers(...t){for(Ue of t)if(Ue&&(Ue===1/0||isNaN(Ue)||Ue%1!==0||Ue<0))throw new Error("This API only accepts positive integers")}};
return Dl;
})();

return Terminal
}
// Shared by the Host and the generated client. Only incompatible UI API
// changes require a protocol bump; a new release alone does not.
const UI_PROTOCOL = 3
const RPC_PATH = `/local-ssh/v${UI_PROTOCOL}`
const compatibleHost = state => state.uiProtocol === UI_PROTOCOL
const DEFAULT_TIMEOUT_SEC = 60
const SHELL_INPUT_BYTES = 16 * 1024
const TAG_LIMIT = 16
// External sources have no vault identity. Keep aliases in separate folders,
// but never change the credentials of a previously imported destination.
const importIdentity = p => JSON.stringify([p.folder, p.name, p.host, p.port, p.username])
const IMPORT_KEY_LIMIT = 16

// Shared by the browser and Host. The file itself determines whether a
// password is needed. This is a UI hint, never a substitute for decryption.
function keyFileKind(text) {
  if (typeof text !== 'string' || text.length > 65536) return 'invalid'
  const pem = text.trim()
  if (pem.startsWith('PuTTY-User-Key-File-')) {
    const ppk = /^PuTTY-User-Key-File-[23]: (?:ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp(?:256|384|521))\r?\nEncryption: (none|aes256-cbc)\r?\n/.exec(pem)
    if (!ppk || !/\nPrivate-MAC: (?:[a-f\d]{40}|[a-f\d]{64})$/i.test(pem)) return 'invalid'
    return ppk[1] === 'none' ? 'plain' : 'encrypted'
  }
  const header = /^-----BEGIN ((?:OPENSSH |ENCRYPTED |RSA |EC )?PRIVATE KEY)-----\r?\n/.exec(pem)
  if (!header || !pem.endsWith(`-----END ${header[1]}-----`)) return 'invalid'
  if (header[1] === 'ENCRYPTED PRIVATE KEY') return 'encrypted'
  const prefix = pem.slice(header[0].length, header[0].length + 256)
  if (header[1] !== 'OPENSSH PRIVATE KEY') {
    return /^(?:Proc-Type: 4,ENCRYPTED\r?\n)?DEK-Info: /.test(prefix) ? 'encrypted' : 'plain'
  }
  // OpenSSH's PEM label is the same for encrypted and plain keys. Read the
  // length-prefixed cipher and KDF names, not the comment or the filename.
  try {
    const bytes = atob(prefix.replace(/\r?\n/g, '').slice(0, 72))
    if (!bytes.startsWith('openssh-key-v1\0')) return 'invalid'
    let pos = 15
    function readName() {
      if (bytes.slice(pos, pos + 3) !== '\0\0\0') return ''
      const length = bytes.charCodeAt(pos + 3)
      pos += 4
      if (!length || length > 32 || pos + length > bytes.length) return ''
      const name = bytes.slice(pos, pos + length)
      pos += length
      return name
    }
    const cipher = readName(), kdf = readName()
    if (cipher === 'none' && kdf === 'none') return 'plain'
    if (cipher && cipher !== 'none' && kdf === 'bcrypt') return 'encrypted'
  } catch { /* malformed header */ }
  return 'invalid'
}

// Display hints only. The isolated worker still has to unlock the key and
// prove that it can sign. All byte strings below are binary strings (atob).
const sshKeyCurves = [
  { name: 'nistp256', size: 32, oid: '\x2a\x86\x48\xce\x3d\x03\x01\x07' },
  { name: 'nistp384', size: 48, oid: '\x2b\x81\x04\x00\x22' },
  { name: 'nistp521', size: 66, oid: '\x2b\x81\x04\x00\x23' },
]

function sshKeyType(type) {
  if (type === 'ssh-ed25519') return 'Ed25519'
  if (type === 'ssh-rsa') return 'RSA'
  if (sshKeyCurves.some(c => type === `ecdsa-sha2-${c.name}`)) return 'ECDSA'
  return null
}

function keyRequire(ok) {
  if (!ok) throw new Error('badKey')
}

// Every nested reader is confined to its parent field. Read unsigned lengths
// without signed bit shifts; a 64 KiB PEM needs at most two DER length bytes.
function keyReader(bytes) {
  let pos = 0
  function take(size) {
    keyRequire(size <= bytes.length - pos)
    const start = pos
    pos += size
    return bytes.slice(start, pos)
  }
  function uint(size) {
    let value = 0
    for (const byte of take(size)) value = value * 256 + byte.charCodeAt(0)
    return value
  }
  function der(tag) {
    keyRequire(uint(1) === tag)
    let size = uint(1)
    if (size >= 128) {
      keyRequire(size === 129 || size === 130)
      const width = size - 128
      size = uint(width)
      keyRequire(size >= (width === 1 ? 128 : 256))
    }
    return take(size)
  }
  return {
    take, der, uint32: () => uint(4), field: () => take(uint(4)),
    get left() { return bytes.length - pos },
    get tag() { return bytes.charCodeAt(pos) },
  }
}

// DER positive INTEGER and SSH positive mpint share the same sign padding.
function keyPositive(value, max) {
  keyRequire(value.length <= max && value.charCodeAt(0) < 128 &&
    (value[0] !== '\0' || value.charCodeAt(1) >= 128))
}

function keyRSAPrivate(n, d, p, q, coefficient) {
  for (const field of [d, p, q, coefficient]) keyPositive(field, n.length)
  keyRequire(p.length + q.length >= n.length && p.length + q.length <= n.length + 2)
}

// Only a complete, exactly shaped public blob may reach the output encoder.
// In a clear OpenSSH file also check the duplicated public fields, private
// field boundaries, comment and padding. Never use the latter as output.
function keyBlobInfo(blob, plain) {
  const pub = keyReader(blob), priv = plain && keyReader(plain)
  const name = pub.field(), keyType = sshKeyType(name)
  keyRequire(keyType)
  if (priv) keyRequire(priv.uint32() === priv.uint32() && priv.field() === name)
  if (keyType === 'Ed25519') {
    const point = pub.field()
    keyRequire(point.length === 32 && /[^\0]/.test(point))
    if (priv) {
      keyRequire(priv.field() === point)
      const pair = priv.field()
      keyRequire(pair.length === 64 && pair.slice(32) === point)
    }
  } else if (keyType === 'RSA') {
    const e = pub.field(), n = pub.field()
    keyPositive(e, 9)
    keyPositive(n, 2049)
    keyRequire(e !== '\x01' && (e.length < 9 || e[0] === '\0') && e.charCodeAt(e.length - 1) % 2 === 1)
    keyRequire(n.length >= 65 && (n.length < 2049 || n[0] === '\0') && n.charCodeAt(n.length - 1) % 2 === 1)
    if (priv) {
      keyRequire(priv.field() === n && priv.field() === e)
      const d = priv.field(), coefficient = priv.field()
      keyRSAPrivate(n, d, priv.field(), priv.field(), coefficient)
    }
  } else {
    const curve = pub.field(), point = pub.field()
    const size = sshKeyCurves.find(c => curve === c.name)?.size
    keyRequire(size && name === `ecdsa-sha2-${curve}` && point.length === 1 + 2 * size &&
      point[0] === '\x04' && /[^\0]/.test(point.slice(1)))
    if (size === 66) keyRequire(point.charCodeAt(1) <= 1 && point.charCodeAt(67) <= 1)
    if (priv) {
      keyRequire(priv.field() === curve && priv.field() === point)
      const scalar = priv.field()
      // ssh2 always prepends a zero byte to its fixed-width EC scalar.
      if (scalar.length === size + 1 && scalar[0] === '\0') keyRequire(/[^\0]/.test(scalar))
      else keyPositive(scalar, size)
    }
  }
  keyRequire(!pub.left)
  if (priv) {
    priv.field() // comment
    const padding = priv.left
    keyRequire(padding < 8 && priv.take(padding) === '\x01\x02\x03\x04\x05\x06\x07'.slice(0, padding))
  }
  return { keyType, publicKey: `${name} ${btoa(blob)}` }
}

function publicKeyInfo(line) {
  if (typeof line !== 'string' || line.length > 4096) return null
  try {
    const info = keyBlobInfo(atob(line.slice(line.indexOf(' ') + 1)))
    // Exact re-encoding checks the prefix, single space, padding and absence
    // of a comment or additional lines, even where atob tolerates whitespace.
    return info.publicKey === line ? info : null
  } catch { return null }
}

function publicKeyPreview(line) {
  const info = publicKeyInfo(line)
  if (!info) return null
  const [name, body] = info.publicKey.split(' ')
  return `${name} ${body.slice(0, 12)}…${body.slice(-10)}`
}

function keyOpenSSHInfo(data) {
  const file = keyReader(data)
  keyRequire(file.take(15) === 'openssh-key-v1\0')
  const cipher = file.field(), kdf = file.field(), options = keyReader(file.field())
  const plain = cipher === 'none'
  let block = 8, auth = 0
  if (plain) keyRequire(kdf === 'none' && !options.left)
  else {
    const gcm = /^aes(?:128|256)-gcm(?:@openssh\.com)?$/.test(cipher)
    keyRequire(kdf === 'bcrypt' && (gcm || /^aes(?:128|192|256)-(?:ctr|cbc)$/.test(cipher) || cipher === '3des-cbc'))
    const salt = options.field(), rounds = options.uint32()
    keyRequire(salt.length >= 8 && salt.length <= 128 && rounds >= 1 && rounds <= 1024 && !options.left)
    if (cipher !== '3des-cbc') block = 16
    if (gcm) auth = 16
  }
  keyRequire(file.uint32() === 1)
  const blob = file.field(), payload = file.field()
  keyRequire(file.left === auth && payload.length % block === 0 && payload.length > blob.length + 16)
  const info = keyBlobInfo(blob, plain ? payload : null)
  if (info.keyType === 'Ed25519') keyRequire(payload.length >= blob.length + 80)
  return info
}

function keyDEROnly(bytes, tag) {
  const reader = keyReader(bytes), value = reader.der(tag)
  keyRequire(!reader.left)
  return value
}

function keySSHField(value) {
  // Bounded by the 64 KiB PEM input, including its base64 expansion.
  return String.fromCharCode(0, 0, value.length >> 8, value.length & 255) + value
}

function keyDERInfo(label, data) {
  const curveOf = oid => sshKeyCurves.find(c => oid === c.oid)
  let file = keyReader(keyDEROnly(data, 0x30)), rsa = label === 'RSA PRIVATE KEY', curve
  if (label === 'PRIVATE KEY') { // PKCS#8 PrivateKeyInfo
    keyRequire(file.der(2) === '\0')
    const algorithm = keyReader(file.der(0x30)), oid = algorithm.der(6)
    if (oid === '\x2b\x65\x70') {
      keyRequire(!algorithm.left && keyDEROnly(file.der(4), 4).length === 32 && !file.left)
      return { keyType: 'Ed25519', publicKey: null }
    }
    rsa = oid === '\x2a\x86\x48\x86\xf7\x0d\x01\x01\x01' // rsaEncryption
    if (rsa) keyRequire(algorithm.der(5) === '')
    else {
      keyRequire(oid === '\x2a\x86\x48\xce\x3d\x02\x01') // id-ecPublicKey
      curve = curveOf(algorithm.der(6))
      keyRequire(curve)
    }
    const inner = file.der(4)
    keyRequire(!algorithm.left && !file.left)
    file = keyReader(keyDEROnly(inner, 0x30))
  }
  if (rsa) { // PKCS#1, two primes. Only n and e are public.
    keyRequire(file.der(2) === '\0')
    const n = file.der(2), e = file.der(2), d = file.der(2), p = file.der(2), q = file.der(2)
    keyPositive(file.der(2), p.length)
    keyPositive(file.der(2), q.length)
    keyRSAPrivate(n, d, p, q, file.der(2))
    keyRequire(!file.left)
    return keyBlobInfo(keySSHField('ssh-rsa') + keySSHField(e) + keySSHField(n))
  }
  // SEC1 ECPrivateKey. The curve may come from the PKCS#8 wrapper; the
  // public point is optional. Do not derive it from the private octets.
  keyRequire(file.der(2) === '\x01')
  const scalar = file.der(4)
  if (file.tag === 0xa0) {
    const inner = curveOf(keyDEROnly(file.der(0xa0), 6))
    keyRequire(inner && (!curve || inner === curve))
    curve = inner
  }
  keyRequire(curve && scalar.length === curve.size && /[^\0]/.test(scalar))
  if (!file.left) return { keyType: 'ECDSA', publicKey: null }
  const bits = keyDEROnly(file.der(0xa1), 3)
  keyRequire(!file.left && bits[0] === '\0')
  return keyBlobInfo(keySSHField(`ecdsa-sha2-${curve.name}`) + keySSHField(curve.name) + keySSHField(bits.slice(1)))
}

function keyFileInfo(text) {
  try {
    keyRequire(typeof text === 'string' && text.length <= 65536)
    if (text.trimStart().startsWith('PuTTY-User-Key-File-')) {
      const fields = text.trim().split(/\r?\n/)
      const n = Number(/^Public-Lines: (\d+)$/.exec(fields[3])?.[1])
      keyRequire(n > 0 && n <= 100 && /^(?:Private-Lines: \d+|Key-Derivation: Argon2(?:id|i|d))$/.test(fields[4 + n]))
      const info = publicKeyInfo(fields[0].split(': ')[1] + ' ' + fields.slice(4, 4 + n).join(''))
      keyRequire(info)
      return info
    }
    const lines = text.trim().split(/\r?\n/)
    const label = /^-----BEGIN ((?:OPENSSH |RSA |EC )?PRIVATE KEY)-----$/.exec(lines.shift())?.[1]
    keyRequire(label && lines.pop() === `-----END ${label}-----`)
    const encrypted = lines[0] === 'Proc-Type: 4,ENCRYPTED'
    let block
    if (encrypted) {
      keyRequire(label === 'RSA PRIVATE KEY' || label === 'EC PRIVATE KEY')
      lines.shift()
      const [, cipher, iv] = /^DEK-Info: (AES-(?:128|192|256)-(?:CBC|CTR)|DES-EDE3-CBC),([\da-f]+)$/i.exec(lines.shift())
      block = /^AES/i.test(cipher) ? 16 : 8
      keyRequire(iv.length === 2 * block && lines.shift() === '')
      if (/-CTR$/i.test(cipher)) block = 1
    }
    const body = lines.join(''), data = atob(body)
    keyRequire(data.length && btoa(data) === body)
    if (encrypted) {
      const rsa = label === 'RSA PRIVATE KEY'
      keyRequire(data.length >= (rsa ? 256 : 48) && data.length % block === 0)
      return { keyType: rsa ? 'RSA' : 'ECDSA', publicKey: null }
    }
    return label === 'OPENSSH PRIVATE KEY' ? keyOpenSSHInfo(data) : keyDERInfo(label, data)
  } catch {
    // Includes encrypted PKCS#8: its algorithm and public key are not visible.
    return { keyType: null, publicKey: null }
  }
}

// Unlike the OpenSSH public blob, a PEM EC point can be ignored by the
// authentication parser. Check it against the worker before offering a copy.
function keyDisplayInfo(text) {
  const info = keyFileInfo(text)
  return { ...info, verifyPoint: info.keyType === 'ECDSA' && !text.trimStart().startsWith('-----BEGIN OPENSSH ') }
}

// Normalize only the outer representation. The worker still checks the
// actual structure, KDF limits, passphrase and a local signature.
function privateKeyInput(value) {
  if (typeof value !== 'string' || value.length > 65536) return ''
  let text = value.trim().replace(/\r\n?/g, '\n')
  if (text.startsWith('-----BEGIN ') && !text.includes('\n')) text = text.replace(/\\r\\n|\\n/g, '\n')
  if (text.startsWith('PuTTY-User-Key-File-')) return text
  const block = /^-----BEGIN ((?:OPENSSH |EC |RSA |ENCRYPTED )?PRIVATE KEY)-----([\s\S]+)-----END \1-----$/.exec(text)
  if (block) {
    const body = block[2].trim().split('\n').map(s => s.trim()).join('\n')
    if (/-----/.test(body)) return ''
    const content = body.startsWith('Proc-Type:') ? body : body.replace(/\s/g, '').match(/.{1,64}/g)?.join('\n')
    return content ? `-----BEGIN ${block[1]}-----\n${content}\n-----END ${block[1]}-----` : ''
  }
  // A bare Base64 private envelope is accepted only when the binary format
  // identifies itself. A one-line OpenSSH public key is never a private key.
  if (!/^[A-Za-z0-9+/=\s]+$/.test(text)) return ''
  try {
    const bytes = atob(text)
    let label = 'OPENSSH '
    if (!bytes.startsWith('openssh-key-v1\0')) {
      const der = keyReader(keyDEROnly(bytes, 0x30))
      if (der.tag === 0x30) {
        const algorithm = keyReader(der.der(0x30))
        keyRequire(algorithm.der(6) === '\x2a\x86\x48\x86\xf7\x0d\x01\x05\x0d' && der.tag === 4)
        label = 'ENCRYPTED '
      } else {
        const version = der.der(2)
        keyRequire(version === '\0' || version === '\x01')
        label = der.tag === 2 ? 'RSA ' : der.tag === 4 ? 'EC ' : der.tag === 0x30 ? '' : null
        keyRequire(label !== null)
      }
    }
    const body = btoa(bytes).match(/.{1,64}/g).join('\n')
    const pem = `-----BEGIN ${label}PRIVATE KEY-----\n${body}\n-----END ${label}PRIVATE KEY-----`
    return pem.length <= 65536 ? pem : ''
  } catch { return '' }
}

async function privateKeyFileText(file) {
  if (file.size > 65536) throw new Error('tooLarge')
  const bytes = new Uint8Array(await file.arrayBuffer())
  try {
    if (bytes[0] === 0x30 || bytes[0] === 0x6f && bytes[14] === 0) {
      const pem = privateKeyInput(btoa(String.fromCharCode(...bytes)))
      if (pem) return pem
    }
    const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8'
    return new TextDecoder(encoding, { fatal: true }).decode(bytes)
  } finally { bytes.fill(0) }
}

// Tag names are local to a profile. Use the same case-insensitive identity
// for suggestions and filtering, without rewriting another profile's color.
const ssTagPresets = [
  ['tgBlue', '#3b82f6'], ['tgCyan', '#06b6d4'], ['tgTeal', '#0d9488'], ['tgGreen', '#65a30d'],
  ['tgAmber', '#eab308'], ['tgOrange', '#f97316'], ['tgRed', '#ef4444'], ['tgPink', '#ec4899'],
  ['tgPurple', '#a855f7'], ['tgGray', '#64748b'],
]
const ssTagName = name => name.trim().normalize('NFC')
const ssTagKey = name => ssTagName(name).toLowerCase()

function ssTagError(tags, index) {
  const { name, color } = tags[index]
  const value = ssTagName(name)
  if (!value) return 'tgEmpty'
  if (/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name)) return 'tgUnsafe'
  if (value.length > 24) return 'tgLong'
  if (tags.some((other, i) => i !== index && ssTagKey(other.name) === value.toLowerCase())) return 'tgDuplicate'
  if (!/^#[0-9a-f]{6}$/i.test(color)) return 'badTags'
  return ''
}

function ssNextColor(tags) {
  const free = ssTagPresets.find(([, color]) => !tags.some(tag => tag.color === color))
  return (free ?? ssTagPresets[tags.length % ssTagPresets.length])[1]
}

function ssEditedTags(tags, { index, name, color }) {
  const next = tags.slice()
  next[index] = { name: ssTagName(name), color }
  return next
}

// A finished name can be saved directly. Never guess what a partial search
// means: it might refer to one of several existing labels.
function ssSaveCandidate(tags, query, options, selected) {
  const name = ssTagName(query)
  if (!name || selected) return tags
  const key = name.toLowerCase()
  const match = options.find(tag => tag.key === key)
  if (match) return [...tags, { name: match.name, color: match.color }]
  if (options.length) return null
  return [...tags, { name, color: ssNextColor(tags) }]
}

// Keep arrow selection distinct from the implicit first search match. Repeated
// Enter may never add a second item after the first one clears the search.
function ssTagCursor(count, cursor, query, selected) {
  if (cursor >= 0 && cursor < count) return cursor
  return query && !selected && count ? 0 : -1
}

function ssTagStep(count, active, direction) {
  if (!count) return -1
  if (direction === 'ArrowDown') return (active + 1) % count
  return active <= 0 ? count - 1 : active - 1
}

// Pin one edge while filtering, independent of how many results match.
// Prefer the space above the trigger, away from the sticky Save buttons.
function ssTagPlacement(anchor, { width, height, offsetLeft = 0, offsetTop = 0 }) {
  const left = offsetLeft + 8, top = offsetTop + 8, bottom = offsetTop + height - 8
  const w = Math.min(350, width - 16)
  const above = anchor.top - 6 - top, below = bottom - anchor.bottom - 6
  const up = above >= 200 || above > below
  const room = Math.min(bottom - top, Math.max(120, up ? above : below))
  return {
    width: w + 'px', maxHeight: room + 'px',
    left: Math.max(left, Math.min(anchor.left, offsetLeft + width - 8 - w)) + 'px',
    top: (up ? top + room : bottom - room) + 'px', transform: up ? 'translateY(-100%)' : '',
  }
}

// Passing options to localeCompare constructs a new collator per comparison.
const compareTagNames = new Intl.Collator(undefined, { numeric: true }).compare

function ssKnownTags(profiles) {
  const known = new Map()
  for (const profile of profiles) for (const { name, color } of profile.tags || []) {
    const normalized = ssTagName(name), key = normalized.toLowerCase()
    const tag = known.get(key) || { key, name: normalized, colors: new Map(), count: 0, recent: 0 }
    tag.colors.set(color, (tag.colors.get(color) || 0) + 1)
    tag.count++
    tag.recent = Math.max(tag.recent, profile.lastUsed || 0)
    known.set(key, tag)
  }
  const sorted = [...known.values()].sort((a, b) => b.count - a.count || b.recent - a.recent ||
    compareTagNames(a.name, b.name))
  return new Map(sorted.map(tag => {
    const colors = [...tag.colors.keys()].sort((a, b) => tag.colors.get(b) - tag.colors.get(a))
    return [tag.key, { name: tag.name, color: colors[0], colors, count: tag.count }]
  }))
}

// The manager and its editors share a read-only index of one immutable public
// profile snapshot. New snapshots never borrow an old catalog by profile ID.
const tagCatalogs = new WeakMap()
function tagCatalog(profiles) {
  if (!tagCatalogs.has(profiles)) tagCatalogs.set(profiles, ssKnownTags(profiles))
  return tagCatalogs.get(profiles)
}

function ssTagOptions(known, tags, query, preview = false) {
  const used = new Set(tags.map(tag => ssTagKey(tag.name)))
  const q = ssTagKey(query)
  const options = [], prefixes = [], partial = []
  for (const [key, item] of known) {
    if (used.has(key)) continue
    const at = q ? key.indexOf(q) : 0
    if (at === -1) continue
    const group = !q || key === q ? options : at === 0 ? prefixes : partial
    group.push({ key, name: item.name, color: item.color })
    if (!q && preview && options.length === 10) break
  }
  // Preserve frequency/recency within each group, without sorting on every input.
  if (q) options.push(...prefixes, ...partial)
  let count = options.length
  if (!q && preview) {
    count = known.size
    for (const key of used) if (known.has(key)) count--
  }
  return { options, count, canCreate: !!q && !known.has(q) && !used.has(q), selected: used.has(q) }
}

// Pure view model. A folder's count includes descendants, not just direct
// children. Map keys are exact paths; similar prefixes and names are distinct.
const compareFolderNames = new Intl.Collator(undefined, { numeric: true }).compare
const profileGraphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

// Limit only the visible label, never the searchable name or tooltip.
function profileListName(name) {
  if (name.length <= 60) return name
  let count = 0
  for (const { index } of profileGraphemes.segment(name)) {
    if (count++ === 60) return name.slice(0, index) + '…'
  }
  return name
}

function libraryTree(profiles, folders, section, query, tag = '') {
  const q = query.trim().normalize('NFC').toLowerCase()
  const requested = tag.trim().normalize('NFC').toLowerCase()
  const matches = value => value.toLowerCase().includes(q)
  const items = profiles.filter(p => {
    if (requested && !p.tags?.some(item => item.name.toLowerCase() === requested)) return false
    if (section === 'recent' && !p.lastUsed) return false
    if (section === 'ungrouped' && p.folder) return false
    if (!q) return true
    const host = p.host.includes(':') ? `[${p.host}]` : p.host
    return matches(`${p.name} ${p.folder} ${p.username}@${host}:${p.port} ${p.keyName || ''} ${p.keyType || ''}`) || p.tags?.some(item => matches(item.name))
  })
  const root = { path: '', items: [], folders: [], count: 0 }
  // Recent is a chronological list; all other grouped results keep context.
  if (section === 'recent') {
    root.items = items.sort((a, b) => b.lastUsed - a.lastUsed)
    root.count = items.length
    return root
  }
  const nodes = new Map([['', root]])
  const branch = path => {
    if (nodes.has(path)) return nodes.get(path)
    const i = path.lastIndexOf('/')
    const parent = branch(i < 0 ? '' : path.slice(0, i))
    const child = { path, name: path.slice(i + 1), items: [], folders: [], count: 0 }
    nodes.set(path, child)
    parent.folders.push(child)
    return child
  }
  if (section === 'all' && !tag) for (const path of folders) if (!q || matches(path)) branch(path)
  for (const p of items) branch(p.folder).items.push(p)
  function count(node) {
    if (node.folders.length > 1) node.folders.sort((a, b) => compareFolderNames(a.name, b.name))
    node.count = node.items.length + node.folders.reduce((sum, child) => sum + count(child), 0)
    return node.count
  }
  count(root)
  return root
}

function profileCopyName(profiles, source, folder, suffix) {
  const names = new Set(profiles.filter(p => p.folder === folder).map(p => p.name))
  for (let i = 1; ; i++) {
    const tail = ` (${suffix}${i > 1 ? ' ' + i : ''})`
    const base = source.name.slice(0, 64 - tail.length).replace(/[\uD800-\uDBFF]$/, '').trimEnd()
    if (!names.has(base + tail)) return base + tail
  }
}

// Only a live reference from this manager may be used as a source. No
// clipboard content, browser drag payload or external text is deserialized.
function referencedProfile(profiles, ref) {
  return ref && profiles.find(p => p.id === ref.id && p.revision === ref.revision)
}

// Derive intent from presence, never the password itself. Leaving an existing
// password blank is not consent to remove it or send it to a changed target.
function profilePasswordMode(saved, changed, clear, populated) {
  if (clear) return 'clear'
  if (populated) return 'replace'
  if (!saved) return 'clear'
  return changed ? 'choose' : 'keep'
}

// Preserve the initial policy of manual/imported rules if an edit is undone.
// The origin is a local draft only. checkedRule projects just the wire fields.
function editedForward(original, next) {
  const manual = original.manualOrigin || (!original.auto && original)
  if (!manual) return { ...next, auto: true }
  const changed = Number(next.localPort) !== Number(manual.localPort) ||
    Number(next.remotePort) !== Number(manual.remotePort) || next.remoteHost !== manual.remoteHost
  return { ...next, auto: changed, manualOrigin: manual }
}

function duplicateForwardPorts(rules) {
  const seen = new Set(), repeated = new Set()
  for (const rule of rules) {
    const value = Number(rule.localPort)
    if (!value) continue
    if (seen.has(value)) repeated.add(value)
    seen.add(value)
  }
  return repeated
}

function parseProxyAddress(text) {
  const parts = /^(https?|socks[45]):\/\/(\[[0-9a-f:.]+\]|[a-z0-9.-]+):(\d{1,5})\/?$/i.exec(text.trim())
  if (!parts || !+parts[3] || +parts[3] > 65535) return null
  const type = parts[1].toLowerCase(), port = Number(parts[3])
  let host = parts[2].toLowerCase()
  if (host.startsWith('[')) {
    try { host = new URL(`http://${host}`).hostname.slice(1, -1) } catch { return null }
  } else if (host.length > 253 || !host.replace(/\.$/, '').split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null
  return { type, host, port }
}

// A slot contains only a terminal id, never a host, a secret or an implicit
// command target. The actual command, PTY and port calls use the live entry.
function terminalLayout() {
  return { slots: [null], selected: 0, axis: 'rows', ratio: 50, zoom: false }
}

function showTerminal(layout, id, slot = layout.selected) {
  if (!id) return layout
  const index = layout.slots.indexOf(id)
  if (index >= 0) return { ...layout, selected: index }
  const slots = [...layout.slots]
  const selected = Math.min(slot, slots.length - 1)
  slots[selected] = id
  return { ...layout, slots, selected }
}

// Capture the placement *before* login. A late result cannot displace a new
// occupant or steal selection from a sibling the user has returned to.
function placeConnected(layout, origin, id) {
  if (layout.slots.includes(id)) return layout
  if (origin.slots !== layout.slots) return layout
  const next = showTerminal(layout, id, origin.selected)
  return { ...next, selected: layout.selected }
}

function splitTerminal(layout, axis) {
  if (layout.slots.length === 2) return { ...layout, axis, zoom: false }
  return { slots: [layout.slots[0], null], selected: 1, axis, ratio: 50, zoom: false }
}

// Older v3 hosts forbid edits while connected and omit profileRevision.
// New hosts only advance this revision for a compatible login and proxy.
function profileMatchesTerminal(p, entry) {
  return !!p?.id && p.id === entry?.profileId &&
    (entry.profileRevision === undefined || entry.profileRevision === p.revision)
}

function terminalLoginProfile(profiles, entry, endpoint) {
  const p = profiles.find(item => profileMatchesTerminal(item, entry))
  return p?.pin && endpoint(p) === entry.target ? p : null
}

// Splitting is the only gesture that may start a sibling login. Never use
// the host focus hint, another profile at the same address, or a PTY id.
function splitLogin({ board, terminals, profiles }, endpoint) {
  if (board.slots.length !== 1) return null
  const id = board.slots[board.selected]
  const entry = id && terminals.find(e => e.terminalId === id)
  if (entry?.state !== 'online' || !entry.profileId) return null
  const profile = terminalLoginProfile(profiles, entry, endpoint)
  if (!profile) return null
  // A manual login may have used a different password or private key even
  // when this profile also has a saved credential.
  return { profile, reusable: entry.reusable === true && profile.saved === true }
}

function mergeTerminals(layout) {
  return { ...terminalLayout(), slots: [layout.slots[layout.selected] || layout.slots.find(Boolean) || null] }
}

function clampSplit(ratio) {
  return Math.min(80, Math.max(20, Math.round(ratio)))
}

// Only the flexible area shared by the log and textarea counts. Headers,
// feedback, the grip and the status line have already taken their space.
function commandBounds(space) {
  const min = 32
  return { min, max: Math.max(min, Math.min(320, Math.floor(space * .6), Math.floor(space) - 62)) }
}

// A top-edge drag grows the input as the pointer moves UP. Key presses move
// the same edge by one line. Ignore unrelated keys (notably Tab).
function commandHeight({ min, max }, height = min, move = 0) {
  if (move === 'Home' || move === 'Enter') return min
  if (move === 'End') return max
  const dy = move === 'ArrowUp' ? -18 : move === 'ArrowDown' ? 18 : move
  if (Number.isFinite(dy)) return Math.max(min, Math.min(max, Math.round(height - dy)))
}

function reconcileTerminals(board, terminals) {
  const live = new Set(terminals.map(e => e.terminalId))
  const focus = terminals.find(e => e.focused)?.terminalId
  const kept = board.slots.filter(id => !id || live.has(id))
  if (kept.length !== board.slots.length) {
    const survivor = kept.find(Boolean)
    return { ...terminalLayout(), slots: [survivor || focus || terminals[0]?.terminalId || null] }
  }
  // A long poll, resize, port event, or reconnect must not fill an empty
  // split, change the target under the cursor or transfer another draft.
  if (board.slots.length === 1 && !board.slots[0] && terminals.length) return showTerminal(board, focus || terminals[0].terminalId)
  return board
}

function terminalKey(entry) { return entry.terminalId + ':' + entry.generation }

function reconcileViews(views, terminals) {
  const next = {}
  for (const entry of terminals) {
    if (entry.state !== 'online') continue
    const key = terminalKey(entry)
    const view = views[key]
    if (view === 'ports' || (entry.shellId && entry.shellId === view)) next[key] = view
  }
  return next
}

// Cancelling a file picker (or reselecting the same file) bubbles a cancel
// event from the input. Only the dialog's own cancel, e.g. Esc, dismisses it.
function handleDialogCancel(event, busy, close) {
  if (event.target !== event.currentTarget) return
  event.preventDefault()
  if (!busy) close()
}

// Switching back from the manager may require a render before DSH adopts
// the selected conversation's sidebar store. Never open in a different chat.
function sidebarOpener(sidebar, kind, frame = requestAnimationFrame, cancel = cancelAnimationFrame) {
  let handle, disposed = false
  function open(session) {
    if (disposed) return
    if (handle !== undefined) cancel(handle)
    let tries = 0
    function reveal() {
      handle = undefined
      const current = sidebar.mounted.getSnapshot()
      if (disposed || (current !== undefined && current !== session)) return
      if (current === session) {
        const tabs = sidebar.tabsIn(session)
        const active = sidebar.active()
        const held = active?.kind === kind ? active : tabs.find(tab => tab.kind === kind)
        if (held) {
          if (!sidebar.isExpanded()) sidebar.toggleExpanded()
          sidebar.focus(held.id)
        } else sidebar.openTab(kind)
      } else if (++tries < 12) handle = frame(reveal)
    }
    handle = frame(reveal)
  }
  open.dispose = () => { disposed = true; if (handle !== undefined) cancel(handle) }
  return open
}



// Keep xterm from turning Ctrl+V into ^V, but leave the browser's native
// paste action enabled. Only fall back to a clipboard read if the matching
// keyup arrives without a paste event (some hosts omit it for Shift+Insert).
function shellPasteHandlers({ mac, ready, insert, readText, unavailable }) {
  let pending
  const cancel = () => { pending = undefined }
  function keydown(e) {
    if (!e.repeat) cancel()
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey || !ready()) return
    const modifier = mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
    const v = modifier && (e.key.toLowerCase() === 'v' || (e.code === 'KeyV' && !/^[ -~]$/.test(e.key)))
    const shiftInsert = e.shiftKey && !e.ctrlKey && !e.metaKey && e.key === 'Insert'
    if (!v && !shiftInsert) return
    e.stopImmediatePropagation()
    if (e.repeat || !e.isTrusted) { e.preventDefault(); return }
    pending = { key: e.code || e.key.toLowerCase() }
  }
  function paste(e) {
    e.preventDefault(); e.stopImmediatePropagation()
    cancel()
    const text = e.clipboardData?.getData('text/plain')
    if (text && ready()) insert(text)
  }
  async function keyup(e) {
    const request = pending
    if (!request || !e.isTrusted || request.key !== (e.code || e.key.toLowerCase())) return
    if (e.defaultPrevented || e.isComposing || !ready()) return cancel()
    request.key = null
    let text
    try { text = await readText() }
    catch {
      if (pending !== request) return
      cancel()
      if (ready()) unavailable()
      return
    }
    if (pending !== request) return
    cancel()
    if (text && ready()) insert(text)
  }
  return { keydown, keyup, paste, cancel }
}

// Frame xterm's output, not the clipboard: bracketed paste and newline
// conversion must happen once. encodeInto only consumes whole code points.
function* shellInputFrames(text) {
  if (text.length * 3 <= SHELL_INPUT_BYTES) { yield text; return }
  const encoder = new TextEncoder(), buffer = new Uint8Array(SHELL_INPUT_BYTES)
  while (text) {
    // Include one lookahead unit in case the boundary falls inside a pair.
    const { read } = encoder.encodeInto(text.slice(0, SHELL_INPUT_BYTES + 1), buffer)
    yield text.slice(0, read)
    text = text.slice(read)
  }
}

// A paste belongs to the original PTY, not the visible pane. A remount waits
// for its own writes before reading the initial input sequence. Never retry.
function createShellInputs(write) {
  const active = new Map()
  function cancel(shellId) {
    const job = active.get(shellId)
    if (!job) return
    active.delete(shellId)
    job.pending = ''
    job.controller.abort()
  }
  async function drain(job, inputSeq) {
    const { target, controller: { signal } } = job
    try {
      await new Promise(resolve => setTimeout(resolve, 8)) // coalesce keystrokes
      while (job.pending) {
        const frames = shellInputFrames(job.pending)
        job.pending = ''
        for (const text of frames) {
          signal.throwIfAborted()
          await write({ ...target, inputSeq, text }, signal)
          inputSeq++
        }
      }
      signal.throwIfAborted()
      return inputSeq
    } finally {
      if (active.get(target.shellId) === job) active.delete(target.shellId)
    }
  }
  return {
    current: shellId => active.get(shellId)?.done,
    send({ terminalId, generation, shellId }, inputSeq, text) {
      const current = active.get(shellId)
      if (current) { current.pending += text; return current.done }
      const job = { target: { terminalId, generation, shellId }, pending: text, controller: new AbortController() }
      active.set(shellId, job)
      job.done = drain(job, inputSeq)
      return job.done
    },
    cancel,
    retain(terminals) {
      for (const [id, { target }] of active) {
        if (!terminals.some(e => e.state === 'online' && e.shellId === id && e.terminalId === target.terminalId &&
          e.generation === target.generation)) cancel(id)
      }
    },
  }
}

// A watch can miss the locked interval between two unlocks. The Host catalog
// stamp is boot:generation:counter; a normal write changes only the counter.
function feedBoundary(current, revision, data) {
  if (!current.unlocked || !data.unlocked) return false
  if (revision && revision.split(':', 1)[0] !== data.revision.split(':', 1)[0]) return true
  const epoch = stamp => typeof stamp === 'string' ? stamp.slice(0, stamp.lastIndexOf(':') + 1) : ''
  return epoch(current.catalogVersion) !== epoch(data.catalogVersion)
}

// A watch and an action may complete in either order. Only the subscription
// can establish a different Host boot; an action from a previous boot cannot.
function feedStep(current, revision, data, source) {
  if (source === 'action' && current.error) return 'list'
  // Idle watches time out normally. Never skip an explicit list (it can
  // recover loadError), a change of access, or an unannounced input ack.
  if (source === 'watch' && revision && revision === data.revision && !current.error && !current.loading &&
      feedStatusFields.every(k => current[k] === data[k]) && !data.profiles &&
      current.terminals.length === (data.terminals?.length ?? 0) && current.terminals.every((e, i) => {
        const other = data.terminals[i]
        return e.terminalId === other.terminalId && e.generation === other.generation && e.inputSeq === other.inputSeq
      })) return 'skip'
  if (revision && revision !== data.revision) {
    const [boot, seq] = revision.split(':')
    const [nextBoot, nextSeq] = data.revision.split(':')
    if (boot === nextBoot) {
      if (Number(nextSeq) < Number(seq)) return 'skip'
    } else if (source === 'action' || (data.unlocked && !data.profiles)) return 'list'
  }
  if (source !== 'list' && data.unlocked && !data.profiles &&
      (!current.unlocked || data.catalogVersion !== current.catalogVersion || data.publicVersion !== current.publicVersion)) return 'list'
  return 'accept'
}

// Bounded public JSON from status/list, not action arguments or event text.
// A pin, lastUsed or key usage count can change without changing a row's id
// and revision. Compare the whole collection only when the Host supplied it.
function sameFeedData(a, b) {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameFeedData(item, b[i]))
  if (Array.isArray(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && sameFeedData(a[k], b[k]))
}

const feedStatusFields = ['version', 'uiProtocol', 'configured', 'unlocked', 'protection', 'catalogVersion', 'publicVersion',
  'loadError', 'elsewhere', 'legacy', 'canResume', 'connected', 'migrationWarning', 'cleanupWarning']

// Project status only. Action feedback stays in the RPC result, the global
// revision is a transport cursor, and Activity follows its own events cursor.
function feedStatus(current, data, defaultTimeout) {
  const next = { loading: false, error: '' }
  for (const field of feedStatusFields) next[field] = data[field]
  const partial = data.unlocked && !data.profiles && current.unlocked && data.catalogVersion === current.catalogVersion
  next.timeoutSec = partial ? current.timeoutSec : data.unlocked ? data.timeoutSec ?? defaultTimeout : defaultTimeout
  next.autoReconnect = partial ? current.autoReconnect : !data.unlocked || data.autoReconnect !== false
  for (const field of ['profiles', 'folders', 'keys']) {
    const rows = partial ? current[field] : (data.unlocked && data[field]) || []
    next[field] = sameFeedData(current[field], rows) ? current[field] : rows
  }
  const terminals = data.unlocked ? (data.terminals || []).map(({ lastEvent, ...entry }) => entry) : []
  next.terminals = sameFeedData(current.terminals, terminals) ? current.terminals : terminals
  return Object.keys(next).every(k => next[k] === current[k]) ? null : next
}

// Manager and Shortcut use connection indicators and exact profile bindings.
// Layout, PTY input, port and interruption details belong to the sidebar only.
function feedLibrary(previous, state) {
  const { board, views, renderer, closed, terminals, ...next } = state
  next.terminals = terminals.map(({ terminalId, name, target, number, state, busy, focused, generation, profileId, profileRevision, keyType }) =>
    ({ terminalId, name, target, number, state, busy, focused, generation, profileId, profileRevision, ...(keyType && { keyType }) }))
  if (sameFeedData(previous?.terminals, next.terminals)) next.terminals = previous.terminals
  return previous && Object.keys(next).every(k => previous[k] === next[k]) ? previous : next
}

const { readImportFiles } = (() => {
// The only input is the user's FileList. Archive paths are labels, never file
// system paths. Keep the budgets shared across the entire selection.
const importFileBytes = 8 * 1024 * 1024
const importFileCount = 200

function importFileName(raw, archive = false) {
  if (raw.length > 4096) throw new Error('importLimit')
  const name = raw.replaceAll('\\', '/')
  const path = archive && name.endsWith('/') ? name.slice(0, -1) : name
  if (/[:\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(path) || path.split('/').some(s => /^[.\s]*$/.test(s))) {
    throw new Error(archive ? 'importArchive' : 'importRead')
  }
  return name
}

function importDecode(bytes, encoding, western = false) {
  // Only unmarked, non-UTF-8 data gets a legacy Chinese fallback (also
  // Windows-1252 for MobaXterm). Never override an explicit encoding.
  for (const label of encoding ? [encoding] : western ? ['utf-8', 'gb18030', 'windows-1252'] : ['utf-8', 'gb18030']) {
    try { return new TextDecoder(label, { fatal: true }).decode(bytes) } catch {}
  }
  throw new Error('importEncoding')
}

function importTextEncoding(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return 'utf-16le'
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return 'utf-16be'
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8'
  // BOM-less INI/config files usually start with ASCII section and key names.
  // Require a clear, consistent byte order rather than just a single NUL.
  const pairs = Math.min(256, Math.floor(bytes.length / 2))
  let le = 0, be = 0
  for (let i = 0; i < pairs * 2; i += 2) {
    const a = bytes[i], b = bytes[i + 1]
    if (!b && a >= 9 && a < 128) le++
    if (!a && b >= 9 && b < 128) be++
  }
  const minimum = Math.max(2, pairs / 5)
  if (le >= minimum && le > be * 4) return 'utf-16le'
  if (be >= minimum && be > le * 4) return 'utf-16be'
}

function importZipCheck(valid) {
  if (!valid) throw new Error('importArchive')
}

const importCrcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0)
  return n
})

function importCrc32(bytes) {
  let crc = -1
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ importCrcTable[(crc ^ bytes[i]) & 255]
  return ~crc >>> 0
}

// Single-disk, unencrypted, classic ZIP only. Check the complete index and
// local header layout before inflating anything. Ignore unrelated payloads.
function importZipSessions(bytes, remaining) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const u16 = at => view.getUint16(at, true), u32 = at => view.getUint32(at, true)
  let end = bytes.length - 22
  const first = Math.max(0, end - 65535)
  while (end >= first && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== bytes.length)) end--
  importZipCheck(end >= first && !u16(end + 4) && !u16(end + 6))
  const count = u16(end + 10), directory = u32(end + 16)
  importZipCheck(count !== 0xffff && count === u16(end + 8) && directory + u32(end + 12) === end)
  if (count > remaining) throw new Error('importLimit')

  const sessions = [], ranges = [], names = new Set()
  let at = directory
  for (let i = 0; i < count; i++) {
    importZipCheck(at + 46 <= end && u32(at) === 0x02014b50 && !u16(at + 34))
    const flags = u16(at + 8), method = u16(at + 10), crc = u32(at + 16)
    const packed = u32(at + 20), size = u32(at + 24), length = u16(at + 28)
    const next = at + 46 + length + u16(at + 30) + u16(at + 32)
    const attr = u32(at + 38), type = attr >>> 28, local = u32(at + 42)
    // Allow raw deflate options, data descriptors and the UTF-8 name flag.
    importZipCheck(next <= end && !(flags & ~0x080e) && (method === 8 || (method === 0 && packed === size)))
    importZipCheck(size !== 0xffffffff && local + 30 <= directory && u32(local) === 0x04034b50)
    importZipCheck(u16(local + 6) === flags && u16(local + 8) === method && u16(local + 26) === length)
    const start = local + 30 + length + u16(local + 28)
    let stop = start + packed
    importZipCheck(stop <= directory)
    const raw = bytes.subarray(at + 46, at + 46 + length)
    importZipCheck(raw.every((b, j) => b === bytes[local + 30 + j]))
    const name = importFileName(importDecode(raw, flags & 0x800 ? 'utf-8' : undefined), true)
    const folder = name.endsWith('/')
    importZipCheck(!names.has(name) && (!type || type === (folder ? 4 : 8)) && (!(attr & 16) || folder))
    if (folder) importZipCheck(!size && !crc)
    names.add(name)

    // A streamed writer may leave zeroes in the local header and append the
    // real CRC and sizes after the payload, with or without a signature.
    const matches = (pos, allowZero) => [crc, packed, size].every((value, j) => {
      const actual = u32(pos + j * 4)
      return actual === value || (allowZero && !actual)
    })
    importZipCheck(matches(local + 14, flags & 8))
    if (flags & 8) {
      importZipCheck(stop + 12 <= directory)
      if (u32(stop) === 0x08074b50 && !matches(stop)) stop += 4
      importZipCheck(stop + 12 <= directory && matches(stop))
      stop += 12
    }
    ranges.push([local, stop])
    if (/\.xsh$/i.test(name)) sessions.push({ name, size, crc, method, data: bytes.subarray(start, start + packed) })
    at = next
  }
  importZipCheck(at === end)
  let cursor = 0
  for (const [start, stop] of ranges.sort((a, b) => a[0] - b[0])) {
    importZipCheck(start === cursor)
    cursor = stop
  }
  importZipCheck(cursor === directory)
  return { sessions, count }
}

async function importInflate(data, size) {
  // Bound each native decompressor write too: one huge compressed chunk can
  // otherwise expand far beyond the declared size before JS sees any output.
  const output = new Uint8Array(size)
  let at = 0, used = 0
  try {
    const source = new ReadableStream({ pull(controller) {
      if (at >= data.length) return controller.close()
      controller.enqueue(data.subarray(at, at + 2048))
      at += 2048
    } })
    await source.pipeThrough(new DecompressionStream('deflate-raw')).pipeTo(new WritableStream({
      write(chunk) {
        importZipCheck(used + chunk.length <= size)
        output.set(chunk, used)
        used += chunk.length
      },
    }))
  } catch { throw new Error('importArchive') }
  importZipCheck(used === size)
  return output
}

async function readImportFiles(files) {
  if (!files?.length) throw new Error('importEmpty')
  if (files.length > importFileCount) throw new Error('importLimit')
  const selected = Array.from(files)
  let input = 0
  for (const file of selected) {
    if (!Number.isSafeInteger(file?.size) || file.size < 0 || typeof file.name !== 'string') throw new Error('importRead')
    input += file.size
    if (input > importFileBytes) throw new Error('importLimit')
  }

  const entries = []
  let remaining = 1024
  for (const file of selected) {
    const name = importFileName(file.name)
    let data
    try { data = new Uint8Array(await file.arrayBuffer()) } catch { throw new Error('importRead') }
    if (data.length !== file.size) throw new Error('importRead')
    if (/\.(xts|zip)$/i.test(name)) {
      const { sessions, count } = importZipSessions(data, remaining)
      remaining -= count
      entries.push(...sessions)
    } else entries.push({ name, size: data.length, data })
  }
  if (!entries.length) throw new Error('importEmpty')
  if (entries.length > importFileCount || entries.reduce((n, e) => n + e.size, 0) > importFileBytes) throw new Error('importLimit')

  const result = []
  for (const { name, size, crc, method, data } of entries) {
    const bytes = method === 8 ? await importInflate(data, size) : data
    if (crc !== undefined) importZipCheck(importCrc32(bytes) === crc)
    const text = importDecode(bytes, importTextEncoding(bytes), /(?:\.mxtsessions|\.moba|MobaXterm\.ini)$/i.test(name))
    if (text.includes('\0')) throw new Error('importEncoding')
    result.push({ name, text })
  }
  return result
}

return { readImportFiles }
})()
const { parseClientConfig } = (() => {
// Metadata only. Never follow references, run commands or copy arbitrary
// settings onto a row. The caller validates the final, user-edited drafts.
const rowLimit = 200
const unsafeText = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u

function bounded(value, limit = 4096) {
  if (value.length > limit) throw new Error('importLimit')
  return value
}

// Don't allocate an array proportional to the number of physical lines.
function* configLines(text) {
  const breaks = /\r\n?|\n/g
  let start = 0, line = 0
  while (start < text.length) {
    const end = breaks.exec(text)
    const value = text.slice(start, end?.index).trim()
    line++
    if (value && !/^[#;]/.test(value)) yield { value, line }
    if (!end) break
    start = breaks.lastIndex
  }
}

function decode(value) {
  // PuTTY session names and WinSCP strings use percent escapes, not form
  // encoding. Keep literal '+' and tolerate legacy non-UTF-8 labels.
  try { return decodeURIComponent(value).trim() } catch { return value }
}

function keyLabel(path) {
  if (!path || /-----BEGIN|PRIVATE KEY|:\/\//i.test(path)) return ''
  const name = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1).trim()
  if (name.length > 255 || unsafeText.test(name) || /^(?:none|~|\.{1,2})$|[%$`*?"<>:|=]/i.test(name)) return ''
  return name
}

function unsafeLabel(value) {
  if (!value) return false
  const colon = value.indexOf(':')
  return unsafeText.test(value) || (colon !== -1 && value.lastIndexOf('@') > colon)
}

function configRow(item) {
  const { line, name, folder, username, host, port = '22' } = item
  if (item.error) return { error: item.error, line }
  if (item.protocol !== undefined && !/^(?:ssh|ssh2)$/i.test(item.protocol)) return { error: 'importProtocol', line }
  // WinSCP FSProtocol: SCP, SFTP with SCP fallback, or SFTP only.
  if (item.fs !== undefined && !/^(?:[012]|scp|sftp|sftponly)$/i.test(item.fs)) return { error: 'importProtocol', line }
  if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) return { error: 'badPort', line }
  if (!host || host.length > 253 || !/^(?:[a-z0-9._-]+|[a-f\d.:]+|\[[a-f\d.:]+\])$/i.test(host) ||
    (username && (unsafeText.test(username) || /[\s@:]/.test(username))) ||
    unsafeLabel(name) || unsafeLabel(folder)) return { error: 'importFormat', line }
  const keyHint = keyLabel(item.identity)
  const row = { line, host, port: +port, auth: keyHint ? 'key' : 'password' }
  if (name) row.name = name
  if (folder) row.folder = folder
  if (username && !/[%$`]/.test(username)) row.username = username
  if (keyHint) row.keyHint = keyHint
  if (item.protectedLogin) row.protectedLogin = true
  return row
}

function sshWords(text) {
  // Only called on the five allowlisted directives. Preserve Windows path
  // separators, and honor quoted/escaped spaces and '#'.
  bounded(text, 65536)
  const words = []
  let quote = '', word = '', started = false
  for (let i = 0; i <= text.length; i++) {
    const c = text[i]
    if (c === undefined && quote) return []
    if (!quote && (c === undefined || c === '#' || c === ' ' || c === '\t')) {
      if (started) words.push(bounded(word))
      if (words.length > rowLimit) throw new Error('importLimit')
      if (c === '#' || c === undefined) break
      word = ''; started = false
      continue
    }
    started = true
    if (c === '\\' && /[\\"'\t #]/.test(text[i + 1])) word += text[++i]
    else if (quote === c) quote = ''
    else if (!quote && (c === '"' || c === "'")) quote = c
    else word += c
  }
  return words
}

function openSsh(lines) {
  const defaults = {}, entries = [], aliases = new Map()
  const fields = { hostname: 'host', port: 'port', user: 'username', identityfile: 'identity' }
  let current = [defaults], recognized = false, seen = new Set()
  for (const { value, line } of lines) {
    const directive = /^(host|match|hostname|port|user|identityfile)(?=[ \t=]|$)/i.exec(value)
    if (!directive) continue
    const key = directive[1].toLowerCase()
    if (key === 'match') { current = []; continue }
    const rest = value.slice(directive[0].length).trimStart().replace(/^=[ \t]*/, '')
    if (key === 'host') {
      // A headerless TSV can contain the literal hostname "host". Never
      // turn its username or password columns into OpenSSH aliases.
      if (/^host\t(?:\d*\t|[^\t]*\t[^\t]*\t)/i.test(value)) return null
      recognized = true
      current = []; seen = new Set()
      const names = sshWords(rest)
      if (names.length === 1 && names[0] === '*') { current = [defaults]; continue }
      // Do not turn wildcard or conditional blocks into concrete hosts or
      // global defaults. In particular, "* !except" is not a default.
      const negative = names.filter(n => n.startsWith('!'))
      if (negative.some(n => /[*?]/.test(n))) continue
      const excluded = new Set(negative.map(n => n.slice(1).toLowerCase()))
      if (!names.length) names.push('')
      for (const name of names) {
        if (name.startsWith('!') || /[*?%$`]/.test(name)) continue
        const id = name.toLowerCase()
        if (excluded.has(id)) continue
        let entry = aliases.get(id)
        if (!entry) {
          if (entries.length >= rowLimit) throw new Error('importLimit')
          entry = !name || /[\s@/\\=]/.test(name) ? { line, error: 'importFormat' } : { name, line }
          entries.push(entry)
          if (!entry.error) aliases.set(id, entry)
        }
        current.push(entry)
      }
      continue
    }
    // OpenSSH takes the first value obtained. A trailing Host * fills gaps;
    // a preceding one wins. Keep only the first identity as an unbound hint.
    const field = fields[key]
    if (!current.length || defaults[field] !== undefined || seen.has(field)) continue
    seen.add(field)
    const words = sshWords(rest)
    const argument = words.length === 1 ? words[0] : ''
    for (const target of current) target[field] ??= argument
  }
  if (!recognized) return null
  const rows = entries.map(entry => configRow({ host: entry.name, ...defaults, ...entry }))
  return { source: 'OpenSSH', rows }
}

function sessionName(path) {
  const split = path.lastIndexOf('/')
  return { name: path.slice(split + 1).trim(), folder: split < 0 ? '' : path.slice(0, split) }
}

function hexPort(value) {
  return /^[\da-f]{1,8}$/i.test(value) ? String(parseInt(value, 16)) : ''
}

// INI and registry exports contain a single value per setting. Don't guess
// which login a duplicate endpoint, protocol or username was meant for.
function assign(item, field, value) {
  if (item[field] !== undefined) item.error = 'importFormat'
  else item[field] = value
}

function sections(lines) {
  const rows = []
  let source, item
  function finish() {
    if (item && !item.workspace) {
      if (rows.length >= rowLimit) throw new Error('importLimit')
      // PuTTY also accepts a user@host destination in the Host Name field.
      if (source === 'PuTTY' && item.host?.includes('@')) {
        const at = item.host.indexOf('@'), user = item.host.slice(0, at)
        if (!user || /[:/]/.test(user) || (item.username && user !== item.username)) item.error = 'importFormat'
        item.username = user
        item.host = item.host.slice(at + 1)
      }
      rows.push(item.name ? configRow(item) : { error: 'importFormat', line: item.line })
    }
    item = null
  }
  for (const { value, line } of lines) {
    if (value.startsWith('[')) {
      finish()
      const reg = /^\[(?:HKEY_CURRENT_USER|HKCU)\\Software\\SimonTatham\\PuTTY\\Sessions(?:\\([^\\]*))?\]$/i.exec(value)
      const ini = /^\[Sessions\\(.*)\]$/i.exec(value)
      if (!reg && !ini) continue
      const kind = reg ? 'PuTTY' : 'WinSCP'
      source ??= kind
      if (source !== kind || (reg && reg[1] === undefined)) continue
      const path = decode(bounded((reg || ini)[1])).replaceAll('\\', '/')
      if (!/^Default Settings$/i.test(path)) item = { line, ...sessionName(path) }
      continue
    }
    if (!item) continue
    const reg = source === 'PuTTY'
    const match = reg ? /^"(HostName|UserName|PublicKeyFile|PortNumber|Protocol|Password)"\s*=\s*/i.exec(value)
      : /^(HostName|UserName|PublicKeyFile|PortNumber|Protocol|FSProtocol|Password|Passphrase|IsWorkspace|Link)\s*=\s*/i.exec(value)
    if (!match) continue
    const key = match[1].toLowerCase()
    if (key === 'password' || key === 'passphrase') {
      if (value.length > match[0].length && !value.endsWith('=""')) item.protectedLogin = true
      continue
    }
    let data = bounded(value.slice(match[0].length))
    if (reg && key === 'portnumber' && /^dword:/i.test(data)) data = hexPort(data.slice(6))
    else if (reg) data = /^".*"$/.test(data) ? data.slice(1, -1).replace(/\\([\\"])/g, '$1') : ''
    else data = decode(data)
    if (key === 'hostname') assign(item, 'host', data)
    if (key === 'username') assign(item, 'username', data)
    if (key === 'publickeyfile') assign(item, 'identity', data)
    if (key === 'portnumber') assign(item, 'port', data)
    if (key === 'protocol') assign(item, 'protocol', data)
    if (key === 'fsprotocol') assign(item, 'fs', data)
    if ((key === 'isworkspace' && data === '1') || (key === 'link' && data)) item.workspace = true
  }
  finish()
  return source ? { source, rows } : null
}

// Read SSH bookmarks only. Everything after the positional login fields
// (commands, gateways, proxy and terminal settings) stays in the source.
function mobaXterm(lines, single) {
  let folder = '', active = single
  const rows = []
  for (const { value, line } of lines) {
    if (value.startsWith('[')) {
      active = /^\[Bookmarks(?:_\d+)?\]$/i.test(value)
      folder = ''
      continue
    }
    if (!active) continue
    if (/^SubRep=/i.test(value)) { folder = bounded(value.slice(7)).replaceAll('\\', '/'); continue }
    const bookmark = /^([^=]+)=\s*(?:;\s*logout\s*)?#\d+#([^#]*)/i.exec(value)
    if (!bookmark) continue
    if (rows.length >= rowLimit) throw new Error('importLimit')
    const fields = bounded(bookmark[2], 65536).split('%', 15)
    if (fields[0] !== '0') { rows.push({ line, error: 'importProtocol' }); continue }
    const [, host, port, username] = fields
    rows.push(configRow({ line, name: bounded(bookmark[1]).trim(), folder, host, port,
      username: username === '<default>' || fields[12] === '-1' ? undefined : username,
      identity: fields[14] }))
  }
  return { source: 'MobaXterm', rows }
}

function secureCrt(lines, name) {
  const source = 'SecureCRT'
  const path = bounded(name).replaceAll('\\', '/').replace(/\.ini$/i, '')
  const root = /(?:^|\/)sessions\//i.exec(path)
  const relative = root ? path.slice(root.index + root[0].length) : path
  const item = sessionName(relative)
  if (/^(?:\/|[a-z]:)/i.test(relative)) delete item.folder
  let until = 0
  for (const { value, line } of lines) {
    if (line <= until) continue
    // Z values are counted lists, not additional configuration directives.
    const list = /^Z:"[^"]+"=([a-f\d]{8})$/i.exec(value)
    if (list) { until = line + parseInt(list[1], 16); continue }
    const field = /^(?:S:"(Hostname|Username|Protocol Name|Identity Filename(?: V2)?|Password(?: V2)?)"|D:"(\[SSH2\] Port|Is Session)")\s*=\s*/i.exec(value)
    if (!field) continue
    const key = (field[1] || field[2]).toLowerCase()
    if (key.startsWith('password')) {
      if (value.length > field[0].length) item.protectedLogin = true
      continue
    }
    const data = bounded(value.slice(field[0].length))
    if (key === 'hostname') { assign(item, 'host', data); item.line = line }
    if (key === 'username') assign(item, 'username', data)
    if (key === 'identity filename v2') item.identity = data
    if (key === 'identity filename') item.identity ??= data
    if (key === 'protocol name') { assign(item, 'protocol', data); item.line ??= line }
    if (key === '[ssh2] port') { assign(item, 'port', hexPort(data)); item.line ??= line }
    if (key === 'is session' && /^0+$/.test(data)) return { source, rows: [] }
  }
  if (/^(?:__FolderData__|Default)$/i.test(item.name)) return { source, rows: [] }
  return item.line ? { source, rows: [configRow(item)] } : null
}

function parseClientConfig(text, name = '') {
  const input = configLines(bounded(text, 8 * 1024 * 1024))
  const first = input.next().value
  if (!first) return null
  function* lines() { yield first; yield* input }
  if (/^[^=]+=[ \t]*(?:;[ \t]*logout[ \t]*)?#\d+#\d+%/i.test(first.value)) return mobaXterm(lines(), true)
  if (first.value.startsWith('[') && /^[ \t]*\[Bookmarks(?:_\d+)?\][ \t]*$/im.test(text)) return mobaXterm(lines(), false)
  if (/^(?:\[|Windows Registry Editor Version |REGEDIT4$)/i.test(first.value)) return sections(lines())
  if (/^[SDBZ]:"/i.test(first.value)) return secureCrt(lines(), name)
  if (/\.[ct]sv$/i.test(name)) return null
  if (/^host\t(?:port|user(?:name)?|name|password|auth|folder)(?:\t|$)/i.test(first.value)) return null
  if (!/^[a-z][a-z\d]*(?:[ \t=]|$)/i.test(first.value)) return null
  return openSsh(lines())
}

return { parseClientConfig }
})()
const { parseImportSources, importRows, selectedImportRows, importMode, needsXshellMaster, importPayload } = (() => {




// The import form holds only the public projection. Read the original native
// inputs again on confirmation, never serializing the source into React state.
const unsafe = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const limit = 8 * 1024 * 1024
const format = () => { throw new Error('importFormat') }
function requireSize(ok) { if (!ok) throw new Error('importLimit') }
function checkProtocol(value) {
  if (value && (typeof value !== 'string' || !/^ssh2?$/i.test(value))) throw new Error('importProtocol')
}
function unsafeLabel(value) {
  const colon = value.indexOf(':')
  return unsafe.test(value) || /-----BEGIN|PRIVATE KEY/i.test(value) || (colon >= 0 && value.lastIndexOf('@') > colon)
}
function leaf(value) {
  if (typeof value !== 'string' || /-----BEGIN|PRIVATE KEY|:\/\//i.test(value)) return ''
  const base = value.slice(Math.max(value.lastIndexOf('\\'), value.lastIndexOf('/')) + 1).trim()
  return !unsafeLabel(base) && base.length <= 255 && !/^(?:none|default|<.*>)$/i.test(base) ? base : ''
}

function xshell(text, name) {
  // Never let a proxy, logon script or a second connection supply fields to
  // the login above it. Xshell Password/Passphrase are NEVER plaintext.
  const sections = new Map(), supported = ['connection', 'connection:authentication',
    'connection:authentication:publickey', 'connection:authentication:password', 'sessioninfo']
  let section
  for (const line of text.split(/\r\n?|\n/)) {
    const part = line.trim()
    if (part.startsWith('[')) {
      const id = part.slice(1, -1).trim().toLowerCase()
      section = null
      if (!part.endsWith(']') || !supported.includes(id)) continue
      if (sections.has(id)) format()
      sections.set(id, section = Object.create(null))
    } else if (section) {
      const equal = part.indexOf('=')
      if (equal <= 0) continue
      const field = part.slice(0, equal).trim().toLowerCase()
      if (!/^(?:host|port|username|protocol|name|method|userkey|userkeyfile|keyfile|password|passphrase)$/.test(field)) continue
      if (field in section) format()
      section[field] = part.slice(equal + 1).trim()
    }
  }
  const conn = sections.get('connection'), auth = sections.get('connection:authentication') || {}
  if (!conn) format()
  checkProtocol(conn.protocol)
  const pub = sections.get('connection:authentication:publickey')
  const pass = sections.get('connection:authentication:password')
  for (const values of [[conn.username, auth.username, pub?.username, pass?.username],
    [auth.password, pass?.password, conn.password], [auth.passphrase, pub?.passphrase]]) {
    if (new Set(values.filter(Boolean)).size > 1) format()
  }
  const keyHint = leaf(auth.userkey || auth.userkeyfile || auth.keyfile || pub?.keyfile || pub?.userkey)
  const xshellPassword = auth.password || pass?.password || conn.password
  const xshellPhrase = auth.passphrase || pub?.passphrase
  const key = /^(?:1|public[ -]?key|key)$/i.test(auth.method) ||
    (!!(keyHint || xshellPhrase) && !xshellPassword && !/^password$/i.test(auth.method))
  const path = name.replaceAll('\\', '/').replace(/^(?:.*\/)?sessions\//i, '').split('/')
  const label = path.pop().replace(/\.xsh$/i, '')
  return { name: label || conn.name || sections.get('sessioninfo')?.name, folder: path.join('/'),
    host: conn.host, port: conn.port, username: auth.username || conn.username || (key ? pub?.username : pass?.username), auth: key ? 'key' : 'password',
    keyHint, xshellPassword, xshellPhrase }
}

function sshLine(line) {
  let user, port, keyHint, dest
  if (/^ssh(?:\.exe)?\s/i.test(line)) {
    // A small data grammar, not a shell. Reject commands and unknown options.
    const parts = [], token = /(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s"']+)(?:\s+|$)/y
    while (token.lastIndex < line.length) {
      const word = token.exec(line)
      if (!word || parts.length >= 10) format()
      parts.push(word[0].trimEnd())
    }
    for (let i = 1; i < parts.length; i++) {
      const word = parts[i]
      if (word.startsWith('-')) {
        const option = word[1], value = word.slice(2) || parts[++i]
        if (!value) format()
        if (option === 'p' && !port) port = value
        else if (option === 'l' && !user) user = value
        else if (option === 'i' && !keyHint) keyHint = leaf(value.replace(/^(['"])(.*)\1$/, '$2')) || format()
        else format()
      } else if (dest) format()
      else dest = word
    }
  } else dest = line
  if (!dest || /\s/.test(dest)) format()
  const uri = /^ssh:\/\//i.test(dest)
  if (!uri && dest.includes('://')) throw new Error('importProtocol')
  if (uri) dest = dest.slice(6).replace(/\/$/, '')
  if (/[/?#\\]/.test(dest)) format()
  const at = dest.indexOf('@')
  let password
  if (at !== -1) {
    if (!at || user || at !== dest.lastIndexOf('@')) format()
    const login = dest.slice(0, at), colon = login.indexOf(':')
    if (colon !== -1 && !uri) format()
    user = uri ? decodeURIComponent(colon < 0 ? login : login.slice(0, colon)) : login
    if (!validUser(user)) format()
    if (colon !== -1) password = decodeURIComponent(login.slice(colon + 1))
    dest = dest.slice(at + 1)
  }
  if (dest.startsWith('[') || dest.indexOf(':') === dest.lastIndexOf(':')) {
    const address = /^(\[[\da-f:.]+\]|[^:\[\]]+)(?::([^:]*))?$/i.exec(dest)
    if (!address || (port && address[2] !== undefined) || address[2] === '') format()
    dest = address[1]; port ??= address[2]
  }
  if (password && keyHint) format()
  return { host: dest, username: user, port, password, keyHint }
}

const columnNames = new Map(Object.entries({
  name: 'name label alias session 会话 会话名称 名称 别名', host: 'host hostname ip address ipaddress 主机 主机地址 地址 域名',
  port: 'port sshport portnumber 端口 端口号', username: 'username user login 用户 用户名 账号',
  folder: 'folder group groupname 文件夹 分组 目录', password: 'password 密码 登录密码',
  protocol: 'protocol 协议', auth: 'auth authentication 认证方式', keyHint: 'identityfile keyfile userkey 私钥名',
}).flatMap(([field, names]) => names.split(' ').map(name => [name, field])))

// One record per line. Delimiters and doubled quotes inside quoted cells are
// data. Never trim a password or infer it from an unknown header.
function cells(line, delimiter) {
  const result = []
  for (let i = 0; i <= line.length;) {
    requireSize(result.length < 64)
    let value = ''
    if (line[i] === '"') {
      i++
      while (true) {
        const end = line.indexOf('"', i)
        if (end < 0) format()
        value += line.slice(i, end); i = end + 1
        if (line[i] !== '"') break
        value += '"'; i++
      }
      if (i < line.length && line[i] !== delimiter) format()
    } else {
      const end = line.indexOf(delimiter, i)
      value = line.slice(i, end < 0 ? line.length : end)
      if (value.includes('"')) format()
      i = end < 0 ? line.length : end
    }
    result.push(value); i++
  }
  return result
}

function tableHeader(first) {
  const delimiter = first.includes('\t') ? '\t' : ','
  if (!first.includes(delimiter) || first.length > 4096 || !/host|address|\bip\b|主机|地址|域名/i.test(first) ||
      /^\s*(?:ssh\s|[SDBZ]:"|\[|Windows Registry Editor|REGEDIT4)/i.test(first) || first.includes('=#') || first.includes('= #')) return
  const values = cells(first, delimiter)
  if ((values.length === 3 || values.length === 4) && /^\d*$/.test(values[1].trim())) return
  const names = values.map(c => columnNames.get(c.toLowerCase().replace(/[ _-]/g, '')))
  if (!names.includes('host') || names.filter(Boolean).length < 2) return
  const known = names.filter(Boolean)
  if (new Set(known).size !== known.length) format()
  return { delimiter, names }
}

function normalized(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) format()
  checkProtocol(input.protocol)
  const { password, passphrase, xshellPassword, xshellPhrase } = input
  const privateKey = input.privateKey && privateKeyInput(input.privateKey)
  if (input.privateKey && !privateKey) throw new Error('badKeyFile')
  for (const field of [password, passphrase, xshellPassword, xshellPhrase, privateKey]) {
    if (field != null && typeof field !== 'string') format()
  }
  if ([password, passphrase].some(v => v && (v.length > 4096 || v.includes('\0')))) throw new Error('badSecret')
  const keyHint = leaf(input.keyHint)
  const keyKind = privateKey ? keyFileKind(privateKey) : ''
  if (keyKind === 'invalid') throw new Error('badKeyFile')
  const rawAuth = input.auth?.trim().toLowerCase()
  const auth = rawAuth || (privateKey || keyHint ? 'key' : 'password')
  if (!['key', 'password'].includes(auth) || (privateKey && auth !== 'key') ||
      (password && auth !== 'password') || (passphrase && !privateKey)) format()
  let host = input.host?.trim().toLowerCase() || ''
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1)
  if (!host || host.length > 253 || unsafe.test(host)) throw new Error('badHost')
  if (host.includes(':')) {
    if (!/^[a-f\d.:]+$/.test(host)) throw new Error('badHost')
    try { host = new URL(`http://[${host}]`).hostname.slice(1, -1) } catch { throw new Error('badHost') }
  } else if (/^[\d.]+$/.test(host)) {
    const numbers = host.split('.')
    if (numbers.length !== 4 || !numbers.every(n => String(+n) === n && +n <= 255)) throw new Error('badHost')
  } else if (host.replace(/\.$/, '').split('.').some(x => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))) throw new Error('badHost')
  const port = input.port === '' || input.port == null ? 22 : input.port
  if (!['number', 'string'].includes(typeof port) || !/^[0-9]{1,5}$/.test(port) || +port < 1 || +port > 65535) throw new Error('badPort')
  if (typeof input.username === 'string' && unsafe.test(input.username)) throw new Error('badUser')
  const username = input.username?.trim() || ''
  if (username && !validUser(username)) throw new Error('badUser')
  const name = input.name?.trim() || host.slice(0, 64)
  if (name.length > 64 || unsafeLabel(name)) throw new Error('importName')
  const folder = cleanFolder(input.folder || '')
  const meta = { name, host, port: +port, username, folder, auth, keyHint, keyKind,
    ...(privateKey && keyDisplayInfo(privateKey)),
    protectedLogin: input.protectedLogin === true, login: xshellPassword ? 'xshell' : password ? 'plain' : '',
    phrase: xshellPhrase ? 'xshell' : passphrase ? 'plain' : '' }
  return { meta, password, privateKey, passphrase, xshellPassword, xshellPhrase }
}

function validUser(value) { return value && value.length <= 96 && !/[\s@:]/.test(value) && !unsafe.test(value) }
function cleanFolder(value) {
  if (typeof value !== 'string' || value.length > 240) throw new Error('badFolder')
  const parts = value.trim().replaceAll('\\', '/').split('/').map(s => s.trim())
  if (!parts.join('/')) return ''
  if (parts.length > 6 || parts.join('/').length > 240 || unsafeLabel(value) || parts.some(s => !s || s.length > 48 || s === '.' || s === '..')) {
    throw new Error('badFolder')
  }
  return parts.join('/')
}

function jsonRow(row) {
  if (!row || Array.isArray(row) || typeof row !== 'object') format()
  const { name, host, port, username, folder, auth, protocol, password, privateKey, passphrase } = row
  return { name: name ?? row.label, host: host ?? row.hostname ?? row.address, port, username: username ?? row.user,
    folder: folder ?? row.group, auth, protocol: protocol ?? row.type, password, privateKey, passphrase }
}

function finalShellRow(row) {
  // Some versions spell the discriminator with a single 'n'. Its password
  // and opaque key id are not portable plaintext JSON credentials.
  const type = row.conection_type ?? row.connection_type
  if (type != null && type !== 100 && type !== '100') throw new Error('importProtocol')
  if (row.delete_time > 0) format()
  return { name: row.name, host: row.host, port: row.port, username: row.user_name,
    auth: row.secret_key_id || row.authentication_type === 2 ? 'key' : 'password',
    protectedLogin: !!row.password }
}

function parseImportSources(inputs) {
  requireSize(inputs.length <= 200)
  const entries = []
  let total = 0
  for (const { name = '', text: raw } of inputs) {
    requireSize(raw.length <= 12 * 1024 * 1024)
    const text = raw.replace(/^\uFEFF/, '')
    total += new TextEncoder().encode(text).length
    const first = text.trimStart()
    requireSize(total <= (inputs.length === 1 && first.startsWith('{') ? 12 * 1024 * 1024 : limit))
    let lines = 0
    for (const c of text) if (c === '\r' || c === '\n') requireSize(++lines <= 100000)
    const file = leaf(name)
    function append(source, line, read) {
      requireSize(entries.length < 200)
      let entry
      try {
        const row = read()
        entry = row?.error ? { meta: { error: row.error } } : normalized(row)
      } catch (e) {
        if (e.message === 'importLimit') throw e
        const known = ['badHost', 'badPort', 'badUser', 'badFolder', 'badSecret', 'badKeyFile', 'importName', 'importProtocol']
        entry = { meta: { error: known.includes(e.message) ? e.message : 'importFormat' } }
      }
      entry.meta = { ...entry.meta, source, line, file, index: entries.length }
      entries.push(entry)
    }
    if (!/\.xsh$/i.test(name) && /^\{|^\[\s*(?:\{|\])/.test(first)) {
      let json
      try { json = JSON.parse(text) } catch { throw new Error('importFormat') }
      if (json?.format === 'local-ssh-console/vault') {
        if (inputs.length !== 1) throw new Error('importBackupAlone')
        return { backup: json }
      }
      requireSize(total <= limit)
      const rows = Array.isArray(json) ? json : Array.isArray(json?.profiles) ? json.profiles : [json]
      for (const [i, row] of rows.entries()) {
        const finalShell = /_connect(?:ion|_config)\.json$/i.test(name) || row?.user_name !== undefined ||
          row?.conection_type !== undefined || row?.connection_type !== undefined || row?.secret_key_id !== undefined
        append(finalShell ? 'FinalShell' : 'JSON', i + 1, () => finalShell ? finalShellRow(row) : jsonRow(row))
      }
      continue
    }
    if (inputs.length === 1 && text.length <= 65536) {
      const privateKey = privateKeyInput(text)
      const keyKind = keyFileKind(privateKey)
      if (keyKind !== 'invalid' && (keyKind === 'encrypted' || keyDisplayInfo(privateKey).keyType)) {
        return { key: { ...keyDisplayInfo(privateKey), keyKind, name: file.slice(0, 64).toWellFormed() }, privateKey }
      }
    }
    if (/^(?:ecdsa-sha2-|ssh-(?:rsa|ed25519|dss)\s|sk-ssh-|-----BEGIN (?:RSA )?PUBLIC KEY-----)/i.test(first)) throw new Error('publicNotLogin')
    if (/\.(?:ppk|pem|key|pri|xkey|pub|der)$/i.test(name) ||
        /-----BEGIN [^\r\n]{0,64}PRIVATE KEY-----|PuTTY-User-Key-File-|---- BEGIN SSH2 |^Private-Lines:/im.test(text)) throw new Error('importKeyOnly')
    const records = text.split(/\r\n?|\n/)
    const start = records.findIndex(s => s.trim() && !/^\s*[#;]/.test(s))
    if (start < 0) continue
    const initial = records[start].trim()
    if (/\.xsh$/i.test(name) || (/^\[(?:connection(?::[^\]]+)?|sessioninfo|information|terminal(?::[^\]]+)?|logging|appearance)\]$/i.test(initial) &&
        /^[ \t]*\[connection\][ \t]*$/im.test(text))) {
      append('Xshell', start + 1, () => xshell(text, name)); continue
    }
    const header = tableHeader(records[start])
    if (!header) {
      const config = /^(?:ssh(?:\.exe)?\s|host$)/i.test(initial) ? null : parseClientConfig(text, name)
      if (config) {
        for (const row of config.rows) append(config.source, row.line, () => row)
        continue
      }
      if (/^\[.+\]$/.test(initial) && !/^\[[\da-f.:]+\]$/i.test(initial)) { append('INI', start + 1, format); continue }
    }
    for (let i = header ? start + 1 : start; i < records.length; i++) {
      const line = records[i]
      if (!line.trim() || /^\s*[#;]/.test(line)) continue
      requireSize(line.length <= 65536)
      const table = header || (!/^\s*ssh(?:\s|:|\.exe\s)/i.test(line) && /[,\t]/.test(line))
      // Reject the whole input if a quoted cell spans physical lines. A
      // continuation can contain a password that looks like another host.
      const data = table && cells(line, header?.delimiter || (line.includes('\t') ? '\t' : ','))
      append(table ? 'CSV' : 'SSH', i + 1, () => {
        if (!table) return sshLine(line.trim())
        const names = header?.names || ['host', 'port', 'username', 'password']
        if (header ? data.length !== names.length : data.length < 3 || data.length > 4) format()
        const row = {}
        for (const [j, value] of data.entries()) if (names[j]) row[names[j]] = names[j] === 'password' ? value : value.trim()
        return row
      })
    }
  }
  if (!entries.length) throw new Error('importEmpty')
  return { entries }
}

function importRows(preview, profiles, fallback, prefix) {
  const existing = new Set(profiles.map(importIdentity)), seen = new Set()
  return preview.map(meta => {
    if (meta.error) return meta
    const { host, name, port, auth } = meta
    const username = meta.username || fallback.trim()
    if (!validUser(username)) return { ...meta, error: username ? 'badUser' : 'importMissingUser' }
    let folder
    try { folder = cleanFolder([prefix.trim(), meta.folder].filter(Boolean).join('/')) }
    catch { return { ...meta, error: 'badFolder' } }
    const profile = { host, name, port, auth, username, folder }
    // A destination prefix changes collisions with the vault, but not which
    // of two repeated source rows the user explicitly chose.
    const id = importIdentity({ ...profile, folder: meta.folder }), repeated = seen.has(id)
    seen.add(id)
    return { ...meta, profile, id, repeated, ...(existing.has(importIdentity(profile)) && { error: 'importDuplicate' }) }
  })
}

// A repeated source row stays off until the user explicitly selects it. Never
// promote another row's credential just because the first was deselected.
function selectedImportRows(rows, excluded, preferred) {
  return rows.filter(r => !r.error && !excluded.has(r.index) &&
    (preferred.has(r.id) ? preferred.get(r.id) === r.index : !r.repeated))
}

// Import modes are UI decisions, never read from an untrusted source. Neither
// an id, a matching key name nor a path in a source can link a saved key.
function importMode(row, choice, include) {
  if (choice?.mode) return choice.mode
  // Never bind an imported credential to a new account supplied as a fallback.
  // A deliberate per-row selection remains possible after filling it in.
  if (include && row.username && row.auth === 'password' && row.login) return 'importFromPassword'
  if (include && row.username && row.auth === 'key' && row.keyKind) return 'importFromKey'
  return row.auth === 'key' ? 'importAskKey' : 'importAskPassword'
}

function needsXshellMaster(row, mode, choice) {
  return (mode === 'importFromPassword' && row.login === 'xshell') ||
    (mode === 'importAttachKey' && row.phrase === 'xshell' && choice?.usePhrase === true)
}

function importPayload(row, entry, mode, choice, supplied) {
  const auth = ['importFromPassword', 'importEnterPassword', 'importAskPassword'].includes(mode) ? 'password' : 'key'
  const profile = { ...row.profile, auth }
  switch (mode) {
    case 'importAskKey': case 'importAskPassword': return { profile }
    case 'importEnterPassword': return { profile, secret: { password: supplied.password } }
    case 'importFromPassword': return row.login === 'xshell' ? { profile, xshell: entry.xshellPassword } :
      { profile, secret: { password: entry.password } }
    case 'importFromKey': case 'importAttachKey': {
      const secret = mode === 'importFromKey' ? { privateKey: entry.privateKey,
        passphrase: supplied.passphrase || entry.passphrase } : supplied.secret
      return { profile, secret, keyName: supplied.keyName, rememberPassphrase: supplied.rememberPassphrase,
        ...(needsXshellMaster(row, mode, choice) && { xshell: entry.xshellPhrase }) }
    }
    default:
      if (!choice?.keyRef) throw new Error('stale')
      return { profile, keyRef: choice.keyRef }
  }
}

return { parseImportSources, importRows, selectedImportRows, importMode, needsXshellMaster, importPayload }
})()
const words = {
  deviceDefault: ['系统保护 · 无主密码', 'System protection · no master password'],
  deviceOpen: ['用系统账号解锁', 'Unlock with this system account'],
  deviceHint: ['改用系统账号保护后，同一账号下的程序也可能访问。', 'Other apps running as this system account may also have access.'],
  protect: ['保护设置', 'Protection'], enableMaster: ['设置主密码', 'Set a master password'], changeDevice: ['改用系统保护', 'Switch to system protection'],
  protectionChanged: ['保护方式已更新。旧备份仍使用原密码。', 'Protection updated. Old backups still use their original password.'],
  vaultMode: ['保护方式不匹配，请刷新后重试。', 'Protection mode changed. Refresh and retry.'],
  versionMismatch: ['SSH 后台尚未更新，请重启 DSH 后再保存。', 'The SSH host is out of date. Restart DSH before saving.'],
  deviceUnavailable: ['系统保护不可用。请检查当前账号和钥匙串；新建库也可在保护设置中设置主密码。', 'Check your system account and keyring. For a new vault you can also set a master password under Protection.'],
  cleanupWarning: ['系统钥匙串未能移除旧项目；当前加密库已更新。', 'Vault updated, but an old keyring item could not be removed.'],
  portable: ['备份密码至少 10 个字符，不会设为主密码。', 'At least 10 characters. This is not a master password.'],
  portablePass: ['备份密码', 'Backup password'], confirmBackup: ['确认备份密码', 'Confirm backup password'],
  proxy: ['连接代理', 'Proxy'], direct: ['直接连接', 'Direct'], system: ['系统代理', 'System proxy'],
  http: ['HTTP CONNECT', 'HTTP CONNECT'], https: ['HTTPS CONNECT', 'HTTPS CONNECT'], socks5: ['SOCKS5', 'SOCKS5'],
  systemHint: ['环境变量或系统静态代理；不支持 PAC，不自动回退直连。', 'Environment or static system proxy. No PAC or automatic direct fallback.'],
  proxyHost: ['代理地址', 'Proxy host'], proxyPort: ['代理端口', 'Proxy port'], proxyUser: ['代理用户名', 'Proxy username'], proxyPass: ['代理密码', 'Proxy password'],
  proxyWarning: ['代理凭据将以明文传输，请使用可信代理或启用 TLS。', 'Proxy credentials travel in cleartext. Use a trusted proxy or TLS.'],
  badProxy: ['请检查代理类型、地址、端口和成对的用户名与密码。', 'Check proxy type, host, port and username/password pair.'],
  systemProxyMissing: ['未找到可用的系统代理，连接已停止。可单独配置代理或明确选择直连。', 'No usable system proxy. Configure one here or explicitly select Direct.'],
  systemProxyUnsupported: ['不支持此系统代理配置或自动脚本。请手动指定代理。', 'Unsupported system settings or auto-config script. Set a proxy explicitly.'],
  proxyConnect: ['代理未能建立到目标的连接。', 'Proxy could not reach the target.'], proxyAuth: ['代理认证失败。', 'Proxy authentication failed.'], proxyTls: ['代理 TLS 或证书验证失败。', 'Proxy TLS or certificate verification failed.'],
  autoReconnect: ['网络中断后自动重连', 'Reconnect after network loss'], reconnect: ['立即重连', 'Reconnect now'], retryLogin: ['重新登录', 'Sign in again'],
  reconnectHint: ['适用于所有会话。有可复用凭据时最多重试 5 次，不重发命令或恢复原 Shell。', 'Applies to all profiles. Up to 5 attempts with reusable credentials. No commands are replayed or shells restored.'],
  waiting: ['等待重连', 'Retry scheduled'], reconnecting: ['正在重连', 'Reconnecting'], offline: ['离线', 'Offline'], online: ['在线', 'Online'],
  interrupted: ['连接中断', 'Connection interrupted'], retryFailed: ['重连失败', 'Reconnect failed'], restored: ['连接已恢复', 'Reconnected'],
  fresh: ['新连接不继承原 Shell 的目录和环境。请重新打开交互终端。', 'New connection. The prior shell, directory and environment were not restored.'],
  outcomeUnknown: ['中断时有命令正在执行，结果未知。请先检查远端状态，不要重复提交。', 'An interrupted command may have run. Verify its effects before retrying.'],
  staleGeneration: ['连接已更换，旧请求已拒绝，请核对终端后重试。', 'The connection changed. Old request refused. Check the terminal first.'],
  generation: ['第 {n} 次连接', 'Connection {n}'], retryAt: ['第 {n}/5 次 · {time}', 'Attempt {n}/5 · {time}'],
  forward: ['端口转发', 'Port forwarding'], addForward: ['添加规则', 'Add rule'], manualForward: ['临时开启', 'Start temporary rule'],
  localPort: ['本地端口', 'Local port'], remoteHost: ['服务器地址', 'Server address'], remotePort: ['远端端口', 'Remote port'],
  stopRemove: ['停止并移除', 'Stop and remove'],
  confirmDisconnect: ['断开将关闭此终端、Shell 和转发。远程进程可能继续运行。', 'This closes the terminal, shell and forwards. Remote processes may continue.'],
  proxyChanged: ['代理已更改，旧凭据不会自动沿用。请确认如何处理旧凭据。', 'Proxy changed. Choose what to do with the saved login before saving.'],
  rememberBusy: ['此会话已有其他终端。请取消勾选记住凭据，或先断开其他终端。', 'This profile has another terminal. Uncheck Remember or disconnect the other terminal first.'],
  clearProxy: ['清除旧代理凭据', 'Remove previous proxy login'],
  startForward: ['开启', 'Start'], stopForward: ['停止', 'Stop'], tempRule: ['临时', 'Temporary'], autoRule: ['自动', 'Auto'], manualRule: ['手动', 'Manual'],
  listening: ['监听中', 'Listening'], pending: ['等待连接', 'Pending'], off: ['未开启', 'Stopped'], starting: ['开启中', 'Starting'], stopping: ['停止中', 'Stopping'],
  badForward: ['本地端口填 0 或 1024–65535，固定端口不能重复；远端端口填 1–65535。', 'Use 0 or a unique local port from 1024 to 65535, and a remote port from 1 to 65535.'],
  portBusy: ['本地端口被占用，请改用其他端口或填 0。', 'Port in use. Choose another or enter 0.'], bindDenied: ['系统拒绝监听此端口。', 'Permission denied on this port.'], bindFailed: ['无法监听本地端口。', 'Could not bind the local port.'],
  forwardRejected: ['服务器拒绝转发或远端服务不可用。', 'Forwarding denied or remote service unavailable.'], forwardTimeout: ['转发通道超时。', 'Forward channel timed out.'], forwardClosed: ['转发规则已失效。', 'Forwarding rule closed.'],
  title: ['SSH 会话', 'SSH sessions'], quick: ['快速连接', 'Quick connect'], manage: ['管理会话', 'Manage profiles'],
  details: ['会话详情', 'Profile details'], filter: ['筛选会话', 'Filter profiles'], clearFilter: ['显示全部', 'Show all'],
  unfolder: ['移除文件夹', 'Remove folder'], addChild: ['新建子文件夹', 'New subfolder'],
  expandAll: ['全部展开', 'Expand all'], collapseAll: ['全部收起', 'Collapse all'], download: ['下载备份', 'Download backup'],
  back: ['返回对话', 'Back to chat'], noChat: ['请先打开一个对话，再从输入框连接。', 'Open a chat before connecting from the composer.'],
  new: ['新建会话', 'New profile'], edit: ['编辑', 'Edit'], editTitle: ['编辑会话', 'Edit profile'],
  save: ['保存', 'Save'], saveAndConnect: ['保存并连接', 'Save and connect'], cancel: ['取消', 'Cancel'], close: ['关闭', 'Close'],
  delete: ['删除', 'Delete'], deleteTitle: ['删除本机会话？', 'Delete this profile?'], deleteInfo: ['同时删除该会话的密码和代理凭据。SSH 私钥和主机指纹会保留，不影响服务器或其他会话。', 'Deletes this profile’s password and proxy credentials. SSH keys and host pins remain. Other profiles and the server are unaffected.'],
  tags: ['标签', 'Tags'], badTags: ['每个会话最多 16 个标签。名称须为 1–24 个字符且不能重复，请检查颜色。', 'Use up to 16 unique tag names of 1–24 characters and valid colors.'],
  filterTags: ['按标签筛选', 'Filter by tag'], allTags: ['全部标签', 'All tags'],
  copyProfile: ['复制会话', 'Copy profile'], copySuffix: ['副本', 'copy'], pasteProfile: ['粘贴会话', 'Paste profile'],
  pasteInto: ['粘贴到此处', 'Paste here'], copyReady: ['已复制会话', 'Profile copied'], clearCopy: ['取消复制', 'Clear copied profile'],
  moved: ['会话已移动', 'Profile moved'], pasted: ['已创建副本', 'Copy created'], moveProfile: ['移动会话', 'Move profile'],
  destination: ['目标文件夹', 'Destination folder'], sameFolder: ['会话已在此文件夹。', 'The profile is already in this folder.'],
  dragProfile: ['拖到文件夹或「未分组」以移动', 'Drag to a folder or Unfiled to move'],
  copyLogin: ['同时使用已保存的 SSH 和代理凭据', 'Include saved SSH and proxy credentials'],
  copyHint: ['副本保留标签和代理设置，不自动开启端口转发。勾选后会共用原私钥，密码和代理凭据仅在加密库内复制。', 'Copies keep tags and proxy settings. Automatic forwarding stays off. If selected, the copy shares the same SSH key. Passwords and proxy credentials are copied inside the vault.'],
  settings: ['SSH 设置', 'SSH settings'], timeout: ['默认命令超时（秒）', 'Default command timeout (seconds)'],
  openDataDir: ['打开数据目录', 'Open data folder'], dataDirOpened: ['已请求打开 SSH 数据目录。', 'Asked the system to open the SSH data folder.'],
  dataDirFailed: ['无法打开 SSH 数据目录。请检查目录权限和系统文件管理器。', 'Could not open the SSH data folder. Check folder permissions and the system file manager.'],
  dataDirUnsupported: ['当前系统不支持打开数据目录。', 'Opening the data folder is not supported on this system.'],
  timeoutHint: ['1–300 秒，默认 60 秒。应用于所有对话后续的单次命令，AI 可为单次请求指定其他时长。超时会断开该终端。', '1–300 seconds; default 60. Applies to new commands in all chats. AI calls can override it per command. A timeout disconnects that terminal.'],
  resetTimeout: ['恢复默认值', 'Reset to default'],
  name: ['会话名称', 'Profile name'], nameHint: ['例如：测试数据库', 'e.g. Test database'], host: ['主机地址', 'Host'], port: ['端口', 'Port'],
  username: ['用户名', 'Username'], auth: ['认证方式', 'Authentication'], password: ['密码', 'Password'], key: ['私钥', 'Private key'],
  keyLabel: ['本机私钥文件', 'Local private key'], keyHint: ['单把私钥：Ed25519、RSA、ECDSA P-256 / 384 / 521 · OpenSSH、PEM、DER、PPK v2 / v3 · ≤ 64 KiB', 'One private key: Ed25519, RSA, ECDSA P-256 / 384 / 521 · OpenSSH, PEM, DER, PPK v2 / v3 · ≤ 64 KiB'],
  publicNotLogin: ['这是 SSH 公钥。请提供对应的私钥，不能用公钥登录。', 'This is a public key. Supply the corresponding private key to sign in.'],
  passphrase: ['私钥密码', 'Private key passphrase'], chooseKey: ['请先选择私钥文件。', 'Choose a private key file first.'],
  storedKey: ['使用已加密保存的私钥', 'Use saved private key'],
  remember: ['记住密码', 'Remember password'], rememberPhrase: ['记住私钥密码', 'Remember the private key passphrase'],
  sshKeys: ['SSH 凭证', 'SSH keys'], keyNew: ['新增凭证', 'Add SSH key'], keyEdit: ['编辑凭证', 'Edit SSH key'],
  keyRemove: ['删除 SSH 凭证？', 'Delete this SSH key?'], keyRemoveHint: ['将从加密库中删除此私钥和已记住的私钥密码。原文件不受影响。', 'Deletes this key and its saved passphrase from the vault. The original file stays on disk.'],
  keyIntro: ['私钥加密保存在本机，可供多个会话共用。登录密码仍由各会话单独保存。', 'SSH keys are encrypted on this device and can be shared by profiles. Login passwords stay with each profile.'],
  keySearch: ['搜索凭证、类型、关联会话或主机', 'Search keys, algorithms, profiles or hosts'], keyEmpty: ['还没有 SSH 凭证。可在这里添加，也可在保存会话时选择私钥文件。', 'No SSH keys yet. Add one here or choose a private key file when saving a profile.'],
  keyAlgorithm: ['私钥类型', 'Key type'], keyTypeLocked: ['解锁后识别', 'Unlock to identify'], keyTypeUnknown: ['类型未知', 'Unknown type'],
  publicKey: ['公钥', 'Public key'], showPublicKey: ['查看公钥', 'View public key'], hidePublicKey: ['收起公钥', 'Collapse public key'],
  copyPublicKey: ['复制完整公钥', 'Copy full public key'], copiedPublicKey: ['公钥已复制', 'Public key copied'],
  unlockPublicKey: ['解锁并查看公钥', 'Unlock and view public key'], publicKeyOnce: ['仅用于查看公钥，不记住密码', 'Only for this preview, not saved'],
  publicKeyAfterImport: ['完成导入后可在「SSH 凭证」查看公钥。', 'View the public key under SSH keys after importing.'],
  publicKeySelect: ['选用来源私钥后可验证并查看公钥。', 'Select the source key to verify and view its public key.'],
  keySource: ['来源私钥', 'Source key'], keyCurrent: ['当前私钥', 'Current key'], keyNewMaterial: ['新私钥', 'New key'],
  keyDefault: ['会话默认凭证', 'Profile default key'],
  keySourceUnused: ['未选用来源私钥', 'Source key not selected'],
  publicKeyDraft: ['使用这把私钥的密码在本机验证，查看不会保存密码。', 'Verify locally with the key passphrase. Viewing does not save it.'],
  publicKeyUnavailable: ['暂时无法读取公钥', 'Public key unavailable'], keySourceName: ['来源私钥名', 'Source key name'],
  keyNoMatch: ['没有匹配的凭证', 'No matching keys'], keyLinks: ['关联会话', 'Linked profiles'], keyUses: ['关联会话 · {n}', 'Profiles · {n}'],
  keyHasPhrase: ['已记住私钥密码', 'Key passphrase saved'], keyNeedsPhrase: ['连接时输入私钥密码', 'Prompt for key passphrase'], keyNoPhrase: ['该私钥无需密码', 'No passphrase required for this key'],
  keyInUse: ['请先在所有关联会话中更换或解除此凭证，再删除。', 'Unlink or change this key in all linked profiles before deleting it.'],
  keyName: ['凭证名称', 'Key name'], keyNameHint: ['默认为文件名，可修改', 'Defaults to the file name'],
  keyKeep: ['保留当前设置', 'Keep current settings'], keyReplace: ['更换私钥', 'Replace private key'],
  keyForgetPhrase: ['忘记私钥密码', 'Forget saved passphrase'], keyForgetHint: ['只删除记住的密码，不会更改私钥文件。', 'Only the saved passphrase is removed. The private key file stays unchanged.'],
  keyConfirmReplace: ['确认替换以上 {n} 个会话共用的私钥', 'Replace the shared key for all {n} profiles listed above'],
  keyConfirmRequired: ['请确认对关联会话的影响。', 'Confirm the change for all linked profiles.'], keySharedPhrase: ['是否记住私钥密码的设置适用于所有关联会话。', 'This passphrase setting applies to all linked profiles.'],
  keyChoose: ['请选择已有凭证或导入私钥', 'Choose a saved key or import a private key'], keyImportFile: ['输入、粘贴或选择私钥', 'Enter, paste or select a private key'],
  keyMaterial: ['SSH 私钥', 'SSH private key'], keyTypeText: ['输入 / 粘贴', 'Type / paste'],
  keyTextHint: ['输入或粘贴完整私钥，包含 BEGIN 和 END 行', 'Enter the complete private key, including BEGIN and END lines'],
  keyFromFile: ['选择私钥文件', 'Choose a private key file'], keyUnlink: ['解除关联，连接时输入', 'Unlink and prompt at login'],
  keyReading: ['正在识别私钥文件…', 'Checking the key file…'],
  badKeyFile: ['无法识别私钥，请选择私钥文件而非 .pub 公钥。', 'Choose a supported private key file, not a .pub public key.'],
  keyEnterPhrase: ['请输入这份私钥文件的解锁密码', 'Enter the existing passphrase for this private key file'],
  keyRetryPhrase: ['留空使用已记住的私钥密码', 'Leave blank to use the saved key passphrase'],
  keyRememberFile: ['连接成功后保存私钥并关联此会话', 'Save this key and link it to this profile after login'],
  keyRememberLink: ['连接成功后将此凭证关联到本会话', 'Link this key to this profile after login'],
  keyRememberShared: ['为所有关联会话记住私钥密码', 'Remember this passphrase for all profiles using this key'],
  keyScopeChanged: ['会话或凭证已变更。如需记住私钥密码，请重新勾选。', 'The profile or key list changed. Check the box again to save this passphrase.'],
  keySaved: ['凭证已保存', 'SSH key saved'], keyReused: ['已复用相同的凭证', 'Reused the matching SSH key'], keyRemoved: ['已删除凭证', 'SSH key deleted'],
  keyIndependent: ['删除会话不会删除 SSH 凭证。可在「SSH 凭证」中管理私钥及其密码。', 'Deleting this profile keeps the key. Manage keys and passphrases in SSH keys.'],
  keyReadFailed: ['读取私钥文件失败，请检查权限后重新选择。', 'Cannot read the key file. Check permissions and choose it again.'],
  badKeyName: ['凭证名称应为 1–64 个字符，不能含斜杠、反斜杠或控制字符。', 'Use a key name of 1–64 characters without slashes, backslashes or control characters.'],
  keyNameTaken: ['此凭证名称已使用，请换一个名称。', 'This key name is in use. Choose another name.'],
  saved: ['已保存凭据', 'Credentials saved'], unsaved: ['连接时输入', 'Prompt at login'],
  loginPassword: ['登录密码', 'Login password'], loginKey: ['SSH 私钥', 'SSH key'], switchKey: ['更换', 'Change key'],
  showLoginPassword: ['显示登录密码', 'Show login password'], hideLoginPassword: ['隐藏登录密码', 'Hide login password'],
  keepPassword: ['直接输入替换，按退格或删除键清除，保存后生效', 'Type to replace or press Backspace or Delete to clear. Save to apply.'], optionalPassword: ['输入后加密保存，留空则连接时输入', 'Enter to save securely, or leave blank to ask at login'],
  replacePassword: ['更换', 'Change'], enterNewPassword: ['输入新密码', 'Enter a new password'],
  newPasswordRequired: ['输入新密码，或移除已保存的凭据', 'Enter a new password or remove the saved login'],
  promptOnSave: ['保存后改为连接时输入', 'After saving, prompt at login'], clearPassword: ['移除已存密码', 'Remove saved password'],
  unlinkLogin: ['解除私钥关联', 'Unlink key'], undoClear: ['撤销移除', 'Undo removal'],
  passOnly: ['验证并记住私钥密码', 'Verify and remember key passphrase'],
  bound: ['修改主机、端口、用户名或认证方式后，原凭据不会沿用。', 'Changing the host, port, user or method requires new credentials.'],
  search: ['搜索会话、主机、文件夹或标签', 'Search profiles, hosts, folders or tags'], all: ['全部', 'All'], recent: ['最近', 'Recent'],
  results: ['搜索结果', 'Search results'], empty: ['还没有 SSH 会话', 'No SSH profiles yet'], noResults: ['没有匹配的会话', 'No matches'],
  refresh: ['刷新', 'Refresh'], folder: ['文件夹', 'Folder'], folders: ['文件夹', 'Folders'], ungrouped: ['未分组', 'Unfiled'],
  folderHint: ['例如：项目 / 测试环境', 'e.g. Projects / Testing'], addFolder: ['新建文件夹', 'New folder'], editFolder: ['重命名 / 移动文件夹', 'Rename / move folder'],
  folderPath: ['文件夹路径', 'Folder path'], removeFolder: ['移除文件夹及子目录？', 'Remove this folder tree?'],
  ungroupNote: ['其中的会话移入「未分组」，不会删除会话或凭据。', 'Profiles move to Unfiled. Profiles and credentials are not deleted.'],
  lock: ['立即锁定', 'Lock now'], unlock: ['解锁', 'Unlock'], locked: ['已锁定', 'Locked'], vault: ['加密库', 'Vault'],
  create: ['创建加密库', 'Create vault'], createTitle: ['设置 SSH 主密码', 'Set an SSH master password'], unlockTitle: ['解锁 SSH 会话', 'Unlock SSH sessions'],
  master: ['主密码', 'Master password'], repeat: ['再次输入主密码', 'Confirm master password'], change: ['修改主密码', 'Change master password'],
  next: ['新主密码', 'New master password'], createHint: ['至少 10 个字符。忘记主密码将无法恢复资料。', 'At least 10 characters. A lost master password cannot be recovered.'],
  migrationWarning: ['旧版记录未全部清理，暂时只读。请导出加密备份，锁定后重新解锁以重试。', 'Legacy cleanup incomplete. Read-only until resolved. Back up, lock and unlock again to retry.'],
  lockTitle: ['锁定并断开全部终端？', 'Lock and disconnect all terminals?'],
  lockHint: ['所有对话的 SSH 连接和交互终端将断开。正在运行的远程进程可能继续。', 'Closes SSH connections and shells in every chat. Remote processes may continue.'],
  backup: ['导入 / 导出', 'Import / export'], export: ['导出加密备份', 'Export encrypted backup'], import: ['导入加密备份', 'Import encrypted backup'],
  keyBackupHint: ['备份包含会话、独立保存的 SSH 凭证和已记住的私钥密码。请妥善保管。', 'The backup includes profiles and SSH keys, even unlinked keys, and their saved passphrases. Keep it safe.'],
  backupHint: ['导入会话和 SSH 凭证，不覆盖已有会话。请重新核对指纹并开启所需转发。', 'Imports profiles and SSH keys without overwriting existing profiles. Verify host keys and re-enable desired forwards.'],
  keyImported: ['新增 SSH 凭证', 'SSH keys added'],
  backupFile: ['选择加密备份文件', 'Select encrypted backup'], backupPass: ['导出时的密码', 'Password used at export'], backupCopy: ['复制加密备份', 'Copy encrypted backup'],
  missingFile: ['请选择备份文件。', 'Select a backup file.'], imported: ['已导入', 'Imported'], skipped: ['已跳过', 'Skipped'], downloading: ['已请求下载，请确认文件已保存。', 'Download requested. Verify that the file was saved.'],
  updated: ['已保存', 'Saved'], changedMaster: ['主密码已更新，旧备份仍需使用原主密码。', 'Master password changed. Older backups still need the old password.'],
  connect: ['连接', 'Connect'], disconnect: ['断开', 'Disconnect'], another: ['另开', 'Another'], open: ['查看终端', 'View terminal'],
  connected: ['已连接', 'Connected'], connecting: ['正在连接 SSH…', 'Connecting via SSH…'], disconnected: ['已断开', 'Disconnected'],
  probeHost: ['正在获取主机指纹…', 'Reading host fingerprint…'], saveTrust: ['正在保存已核对的指纹…', 'Saving verified fingerprint…'],
  connectCancelled: ['已取消连接请求', 'Connection request cancelled'],
  pin: ['主机指纹', 'Host fingerprint'], verifyTitle: ['核对服务器身份', 'Verify server identity'], verify: ['请与管理员或可信控制台提供的 SHA-256 指纹逐字核对。此时还未发送登录凭据。', 'Compare this SHA-256 fingerprint with a trusted source. Login credentials have not been sent yet.'],
  trust: ['已核对，信任并继续', 'Verified. Trust and continue'], forget: ['重置指纹', 'Reset pin'], forgetTitle: ['移除已信任的指纹？', 'Remove the trusted pin?'],
  confirmHost: ['仅在已独立确认换钥后操作。影响相同主机和端口的所有会话。请输入完整主机地址。', 'Only after independently verifying a key rotation. Affects every profile on this host and port. Type the host address.'],
  working: ['正在处理…', 'Working…'], abort: ['取消请求', 'Cancel request'], running: ['执行中', 'Running'],
  terminal: ['终端', 'Terminal'], terminals: ['已连接的终端', 'Connected terminals'],
  board: ['SSH 终端', 'SSH terminal'], showBoard: ['在右侧打开 SSH 终端', 'Open SSH terminal in the right sidebar'],
  newTerminal: ['新建终端', 'New terminal'], chooseTerminal: ['选择会话', 'Choose a profile'],
  splitBelow: ['向下拆分', 'Split down'], splitRight: ['向右拆分', 'Split right'],
  mergePanes: ['合并窗格', 'Merge panes'], resizePanes: ['调整窗格大小', 'Resize panes'],
  showHere: ['在此显示 SSH 终端', 'Show SSH terminal here'],
  closePane: ['收起此窗格', 'Hide this pane'], ports: ['端口', 'Ports'],
  pausedInput: ['输入已暂停', 'Input paused'], reloadShell: ['重新加载终端', 'Reload terminal'],
  bigger: ['最大化窗格', 'Maximize pane'], smaller: ['还原窗格', 'Restore panes'], activity: ['命令记录', 'Activity'], interactive: ['交互终端', 'Interactive shell'],
  switchTab: ['切换', 'Switch'], openNew: ['新开', 'Open'],
  closeShell: ['结束 Shell', 'End shell'],
  command: ['手动命令', 'Manual command'], runHint: ['输入命令 · 每次独立执行 · Ctrl+Enter', 'New shell per command · Ctrl+Enter'], run: ['执行', 'Run'], stop: ['停止并断开', 'Stop and disconnect'],
  user: ['手动', 'Manual'], ai: ['AI', 'AI'], exit: ['退出码', 'Exit'], unknown: ['未返回', 'Unknown'], truncated: ['输出已截断', 'Output truncated'],
  historyLost: ['较早的记录已截断', 'Earlier history truncated'], copy: ['复制', 'Copy'], copyId: ['复制终端 ID', 'Copy terminal ID'], copied: ['已复制', 'Copied'],
  copyFailed: ['复制失败，请手动选择文本。', 'Copy failed. Select text manually.'],
  incorrect: ['两次输入的密码不一致。', 'Passwords do not match.'], masterInvalid: ['主密码至少 10 个字符、最多 1024 字节，不能全为空白。', 'Choose a nonblank password of at least 10 characters and up to 1024 bytes.'],
  vaultAuth: ['主密码错误或密文已损坏。', 'Wrong master password or corrupted ciphertext.'], vaultFormat: ['无法识别加密库或备份格式。', 'Invalid vault or backup format.'],
  vaultTooLarge: ['加密库或备份超出大小限制。', 'Vault or backup exceeds the size limit.'], vaultRetry: ['多次验证失败，请稍后重试。', 'Too many failures. Try again shortly.'],
  vaultMissing: ['找不到加密库，请刷新。', 'Vault not found. Refresh.'], vaultExists: ['加密库已存在，请刷新并解锁。', 'Vault exists. Refresh and unlock.'],
  vaultLocked: ['加密库已锁定。', 'Vault is locked.'], elsewhere: ['加密库已在另一个登录身份中解锁，请先在那里锁定。', 'Vault unlocked by another login. Lock it there first.'],
  vaultConflict: ['加密库已在其他位置更改，已锁定。请重新解锁。', 'External change detected. Unlock the vault again.'], vaultStorage: ['加密库读写失败，未能确认变更。请重新解锁检查。', 'Could not confirm vault storage. Unlock again to verify.'],
  badFolder: ['检查文件夹路径。不能含空目录、反斜线、. 或 ..。', 'Check the path. No empty segments, backslashes, . or ..'], duplicate: ['文件夹已存在。', 'Folder already exists.'],
  credentialBound: ['旧凭据不能转用到新目标，请重新输入或清除。', 'Credentials cannot transfer to a new login. Replace or clear them.'],
  userOnly: ['请在 SSH 会话管理中操作。', 'Use SSH sessions for this action.'], needSecret: ['请提供登录凭据。', 'Provide login credentials.'],
  badSecret: ['请检查密码。', 'Check the password or passphrase.'], badKey: ['无法解锁私钥，请检查私钥密码和文件格式。', 'Could not unlock the key. Check its passphrase and file format.'],
  authFailed: ['认证失败，请确认用户名、密码或私钥。', 'Authentication failed. Check username, password or key.'],
  changed: ['主机指纹发生变化，已阻止登录。请独立核实，切勿直接重置信任。', 'Host key changed. Login blocked. Verify independently before resetting trust.'],
  inUse: ['资料正在使用，请先断开相关终端。', 'Disconnect all terminals using this profile first.'],
  missingAgent: ['请在对话中连接此服务器。', 'Connect to this server from a chat.'], stale: ['目标或记录已更改，请刷新后重试。', 'The target or record changed. Refresh and retry.'],
  expired: ['确认已过期，请重新连接并核验。', 'Confirmation expired. Reconnect to verify.'],
  badUser: ['用户名不可含空格或 @。', 'No spaces or @ in usernames.'], badHost: ['请输入域名、IPv4 或 IPv6，不要带协议和端口。', 'Use a hostname, IPv4 or IPv6, without a scheme or port.'],
  badPort: ['端口须为 1–65535 的整数。', 'Port must be an integer from 1 to 65535.'], invalid: ['请检查输入格式。', 'Check the input format.'],
  badCommand: ['命令为空、包含控制符或超过 16 KiB。', 'Empty, unsafe control characters or over 16 KiB.'], badTime: ['超时须为 1–300 秒。', 'Choose 1–300 seconds.'],
  lost: ['SSH 连接中断，请确认服务器状态。', 'SSH connection lost. Check the remote state.'], idle: ['空闲 30 分钟，已断开。', 'Disconnected after 30 minutes idle.'],
  timedOut: ['操作超时。若为执行命令，已断开该连接，远端进程可能继续运行。', 'Timed out. Command timeouts disconnect the terminal; remote processes may continue.'],
  cancelled: ['操作已取消。远端任务可能仍在运行。', 'Cancelled. Remote processes may continue.'], notConnected: ['此终端已断开。', 'This terminal disconnected.'],
  execRejected: ['SSH 通道未接受执行请求，原因未确认。', 'The SSH channel did not accept the execution request. Cause unknown.'], shellRejected: ['服务器不允许交互终端。', 'Server refused a shell.'],
  shellClosed: ['交互终端已结束。', 'Shell ended.'], shellBusy: ['此连接的交互终端已打开。', 'This shell is already open.'], staleInput: ['终端输入状态已变化，已停止发送。请重新打开此标签。', 'Input state changed. Input paused. Reopen the tab.'],
  worker: ['SSH 工作线程异常结束。', 'SSH worker failed.'], dns: ['无法解析主机名。', 'Cannot resolve this hostname.'], refused: ['连接被拒绝，请检查服务和端口。', 'Connection refused. Check service and port.'],
  handshake: ['SSH 握手未完成。请检查端口和 SSH 服务。', 'SSH handshake did not complete. Check the port and SSH service.'], busy: ['操作进行中，请稍后重试。', 'Busy. Try again shortly.'],
  hostKeyMismatch: ['双方没有共同的 SSH 主机签名算法。请核对设备支持的签名。', 'No common SSH host signature algorithm. Check the signatures supported by the device.'],
  kexMismatch: ['没有共同的 SSH 密钥交换算法。请检查设备的密钥交换设置。', 'No common SSH key exchange algorithm. Check the device’s key exchange settings.'],
  cipherMismatch: ['没有共同的 SSH 加密算法。请检查设备是否支持 AES-CTR 或 AES-GCM。', 'No common SSH cipher. Check whether the device supports AES-CTR or AES-GCM.'],
  macMismatch: ['没有共同的 SSH 消息认证算法（MAC）。请检查设备是否支持 HMAC-SHA-2。', 'No common SSH message authentication algorithm (MAC). Check whether the device supports HMAC-SHA-2.'],
  compressionMismatch: ['SSH 压缩设置不兼容。服务器需支持不压缩（none）。', 'Incompatible SSH compression settings. The server must support no compression (none).'],
  hostSignatureInvalid: ['服务器的 SSH 主机签名验证失败，已停止连接。请通过可信渠道核实服务器身份。', 'SSH host signature verification failed. Connection stopped. Verify the server’s identity through a trusted channel.'],
  limit: ['已达 16 个同时连接的上限。', '16 simultaneous connections reached.'], full: ['会话、目录或 SSH 凭证已达上限。', 'The profile, folder or SSH key limit was reached.'],
  forbidden: ['仅限本机已登录的 DSH 所有者。', 'Local authenticated DSH owners only.'], tooLarge: ['内容过大。私钥不超过 64 KiB。', 'Too large. Private keys are limited to 64 KiB.'],
  internal: ['无法确认操作结果。请刷新状态，避免重复提交。', 'Could not verify the result. Refresh before retrying.'], uncertain: ['连接状态未知，请刷新。', 'State unknown. Refresh to verify.'],
}

const { createElement: h, Fragment, useState, useRef, useEffect, useLayoutEffect, useSyncExternalStore } = React
const panelKey = 'local-ssh-console'
const ns = 'localSshConsole'
const row = (...items) => h('div', { className: 'ss-row' }, ...items)
const bar = (...items) => h('div', { className: 'ss-row ss-between' }, ...items)
const stack = (...items) => h('div', { className: 'ss-stack' }, ...items)
const hint = (text, cls = '') => h('p', { className: `ss-hint ${cls}` }, text)
const code = text => h('code', { dir: 'ltr' }, text)
const title = text => h('h3', null, text)
const heading = text => h('h2', null, text)
const button = (text, onClick, cls = '', disabled = false, tooltip) => h('button', { type: 'button',
  className: 'ss-btn ' + cls, title: tooltip, 'aria-label': tooltip, onClick, disabled }, text)
const submit = (text, busy, value = '') => h('button', { className: 'ss-btn ss-primary', type: 'submit', disabled: !!busy, value }, text)
const field = (text, input) => input.type === Choice ? React.cloneElement(input, { label: text }) :
  h('label', { className: 'ss-field' }, h('span', null, text), input)
const input = props => h('input', { className: 'ss-control', autoComplete: 'off', spellCheck: false, ...props })
const password = props => input({ type: 'password', autoComplete: 'new-password', maxLength: 4096, ...props })
const checkbox = (text, props) => h('label', { className: 'ss-check' }, h('input', { type: 'checkbox', ...props }), text)
const endpoint = p => `${p.username}@${p.host.includes(':') ? '[' + p.host + ']' : p.host}:${p.port}`
const refOf = p => ({ id: p.id, revision: p.revision })
const editable = ({ id, revision, name, host, port, username, auth, folder, tags }) =>
  ({ id, revision, name, host, port, username, auth, folder, tags: tags ?? [] })
const terminalName = e => `#${e.number} · ${e.name}`
const errCode = e => Object.hasOwn(words, e?.message) ? e.message : e?.name === 'AbortError' ? 'cancelled' : 'internal'
const cancelEvent = e => e.stopPropagation()
const guard = { onKeyDown: cancelEvent, onKeyUp: cancelEvent, onPaste: cancelEvent, onDrop: cancelEvent,
  onClick: cancelEvent, onSubmit: cancelEvent }
// Memoized rows still need the latest actions for the current catalog,
// clipboard, and tab layout. Publish handlers at commit, never during render.
function useViewEvent(fn) {
  const current = useRef(fn)
  useLayoutEffect(() => { current.current = fn }, [fn])
  return React.useCallback((...args) => current.current(...args), [])
}
const glyphs = {
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  eyeOff: 'M3 3l18 18M9 5.5A11 11 0 0 1 12 5c6.4 0 10 7 10 7a20 20 0 0 1-3 4M5.4 7.3A20 20 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.7-1.2M10 10a3 3 0 0 0 4 4',
  rail: 'M3 4h18v16H3zM14 4v16M6 9l2 2-2 2m3 1h2',
  splitRows: 'M3 4h18v16H3zM3 12h18', splitCols: 'M3 4h18v16H3zM12 4v16',
  merge: 'M3 4h18v16H3zM6 12h12m-9-3-3 3 3 3m6-6 3 3-3 3',
  power: 'M12 3v9M7 5.8a8.3 8.3 0 1 0 10 0',
  check: 'm4 12 5 5L20 6', log: 'M4 5h16M4 12h16M4 19h10',
  tag: 'M3 5a2 2 0 0 1 2-2h7l9 9a2 2 0 0 1 0 2.8L14.8 21a2 2 0 0 1-2.8 0l-9-9V5Zm5 1.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3Z',
  drag: 'M9 7h.1m5.9 0h.1M9 12h.1m5.9 0h.1M9 17h.1m5.9 0h.1',
  ssh: 'M5 3.5h14a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18V6A2.5 2.5 0 0 1 5 3.5ZM7 8.5l3.5 3.5L7 15.5m6 0h4',
  folder: 'M2.5 7V5.5c0-1 .7-2 2-2H10l2.5 3h7a2 2 0 0 1 2 2V18c0 1.2-.8 2-2 2h-15c-1.1 0-2-.9-2-2V7Zm0 3h19',
  lock: 'M7.5 10V7a4.5 4.5 0 1 1 9 0v3m-10 0h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3',
  refresh: 'M20 9a8.5 8.5 0 1 0 .2 6M20 4v5h-5',
  back: 'M10 5l-7 7 7 7M4 12h17', close: 'M6 6l12 12M18 6L6 18', plus: 'M5 12h14M12 5v14',
  edit: 'M15 5l4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12L4 20Z',
  bin: 'M3.5 6h17m-14 0 1 14h9l1-14m-8-2h5M10 10v6m4-6v6',
  copy: 'M8 9h12v12H8zM4 15V4h10', down: 'M5 9l7 7 7-7', up: 'M5 15l7-7 7 7',
  more: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5', less: 'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  transfer: 'M7 3v14m-4-4 4 4 4-4M17 21V7m-4 4 4-4 4 4',
  folderOpen: 'M3 16V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2M3 19l2.4-8.3A1 1 0 0 1 6.5 10H22l-2.7 9a1.5 1.5 0 0 1-1.5 1H4a1 1 0 0 1-1-1Z',
  folderAdd: 'M3 18V6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 13h6m-3-3v6',
  shield: 'M12 2.5 20 6v5c0 5-3.6 8.4-8 10.5C7.6 19.4 4 16 4 11V6ZM8.5 11.6l2.4 2.4 4.8-5',
  server: 'M5 3h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 10h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2ZM7 7h.5M7 17h.5M15 7h2M15 17h2',
  key: 'M15.5 3a5.5 5.5 0 0 0-5.1 7.6L3 18v3h4v-3h3v-3l3.4-1.4A5.5 5.5 0 1 0 15.5 3Zm1.1 4.6h.1',
  recent: 'M3.5 11A8.5 8.5 0 1 1 6 18M3 5v6h6m3-4v5l3 2',
  settings: 'M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11M9 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  paste: 'M8 5H5a1 1 0 0 0-1 1v14h6M16 5h3v3M8 3h8v4H8zM11 11h10v11H11z',
  move: 'M3 18V6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM8 13h8m-3-3 3 3-3 3',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
  step: 'm9 5 7 7-7 7', arrow: 'M5 12h14m-6-6 6 6-6 6',
  dots: 'M5 12h.1m6.9 0h.1m6.9 0h.1', menu: 'M4 6h16M4 12h16M4 18h16',
  expandAll: 'm7 8 5-5 5 5M7 16l5 5 5-5', collapseAll: 'm7 3 5 5 5-5M7 21l5-5 5 5',
  network: 'M15 5a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM3 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0Zm12 7a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM9 10.5l6-4M9 13.5l6 4',
}
function icon(key, size = 16) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: key === 'dots' ? 3.5 : 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: glyphs[key] }))
}
const withIcon = (glyph, text, size = 15) => h(Fragment, null, icon(glyph, size), text)
const searchBox = (t, q, setQ, focus) => h('label', { className: 'ss-search' }, icon('search', 15),
  input({ type: 'search', 'aria-label': t('search'), placeholder: t('search'), value: q,
    onChange: e => setQ(e.target.value), 'data-first': focus ? '' : undefined }))
const ib = (glyph, label, click, disabled = false) => button(icon(glyph), click, 'ss-icon', disabled, label)
const progress = label => h('div', { className: 'ss-progress', role: 'status' }, h('i', { 'aria-hidden': true }), h('small', null, label))

// Actual request stages, not a pretend percentage. The cancel action remains
// outside the live region so a screen reader never announces it as progress.
function ConnectionStatus({ t, name, stage, abort }) {
  return h('div', { className: 'ss-connectionStatus' },
    h('div', { className: 'ss-connectionGlyph' }, icon(stage === 'probeHost' ? 'shield' : 'ssh', 18)),
    h('div', { className: 'ss-connectionText', role: 'status', 'aria-atomic': true },
      h('strong', { dir: 'auto' }, name || 'SSH'), h('small', null, t(stage))),
    h('button', { type: 'button', className: 'ss-btn ss-cancelConnect', onClick: abort,
      title: t('abort'), 'aria-label': t('abort') }, icon('close', 13), t('cancel')),
    h('div', { className: 'ss-connectionTrack', role: 'progressbar', 'aria-label': t(stage) }))
}
const alertBox = (text, action) => text && h('div', { className: 'ss-alert ss-row ss-between', role: 'alert' }, h('span', null, text), action)
const fail = key => { throw new Error(key) }

async function rpc(session, action, data = {}, signal) {
  const headers = { 'content-type': 'application/json', 'x-local-ssh': '1' }
  if (action === 'import' || action === 'importProfiles') headers['x-local-ssh-import'] = '1'
  if (action === 'revealPassword') headers['x-local-ssh-reveal'] = '1'
  if (action === 'viewPublicKey' || action === 'previewPublicKey') headers['x-local-ssh-public-key'] = '1'
  const response = await fetch(RPC_PATH, { method: 'POST', mode: 'same-origin', redirect: 'error',
    cache: 'no-store', headers, signal, body: JSON.stringify({ ...data, session, action }) })
  if ([401, 403].includes(response.status)) fail('forbidden')
  if (!response.ok) fail('internal')
  const result = await response.json()
  if (result.error && action === 'importProfiles' && Number.isInteger(result.importIndex)) {
    throw Object.assign(new Error(result.error), { importIndex: result.importIndex })
  }
  if (result.error) fail(result.error)
  return result.value
}

// Shared by the composer and right sidebar. Never mix state between chats. The
// single listener for a chat is owned by the mounted views, not by the page.
function createFeed(session) {
  const listeners = new Set()
  let controller, retry, revision, turn = 0
  let settling, wanted
  const drafts = new Map()
  const inputs = createShellInputs((frame, signal) => rpc(session, 'shellInput', frame, signal))
  let value = { loading: true, terminals: [], profiles: [], folders: [], keys: [], session,
    board: terminalLayout(), views: {}, closed: null, renderer: null }
  let library = feedLibrary(null, value)
  function patch(diff) {
    if (Object.keys(diff).every(key => value[key] === diff[key])) return
    value = { ...value, ...diff }
    // Local board/view/renderer patches never affect library subscribers.
    if (diff.terminals) library = feedLibrary(library, value)
    for (const listen of listeners) listen()
  }
  function accept(data) {
    const boundary = feedBoundary(value, revision, data)
    revision = data.revision
    const updated = feedStatus(boundary ? {} : value, data, DEFAULT_TIMEOUT_SEC)
    if (!updated) return
    const previous = value.terminals
    const active = updated.terminals
    if (!updated.unlocked || boundary) {
      wanted = undefined
      drafts.clear()
      inputs.retain([])
      Object.assign(updated, { views: {}, board: reconcileTerminals(terminalLayout(), active), closed: null })
    } else if (active !== previous) {
      inputs.retain(active)
      for (const key of drafts.keys()) if (!active.some(e => e.state === 'online' && terminalKey(e) === key)) drafts.delete(key)
      updated.views = reconcileViews(value.views, active)
      updated.board = reconcileTerminals(value.board, active)
      const closed = !active.length && previous.find(x => x.focused)
      if (closed) updated.closed = { terminalId: closed.terminalId, name: closed.name, number: closed.number }
      else if (active.length) updated.closed = null
    }
    patch(updated)
  }
  function acceptAction(data) {
    if (!data?.revision || !listeners.size) return
    const step = feedStep(value, revision, data, 'action')
    if (step === 'list') refresh()
    else if (step === 'accept') accept(data)
  }
  function stopWatch() { ++turn; clearTimeout(retry); controller?.abort() }
  function stop() { stopWatch(); inputs.retain([]) }
  // Only update the host's focus hint. Never redirect a request (including
  // pending keystrokes) when a pointer and focus event arrive together.
  async function settleFocus() {
    try {
      while (wanted && listeners.size) {
        const id = wanted
        if (!value.terminals.some(e => e.terminalId === id)) break
        try { acceptAction(await rpc(session, 'select', { terminalId: id })) }
        catch (error) { if (wanted === id) { refresh(); throw error } }
        if (wanted === id) break
      }
    } finally {
      settling = wanted = undefined
    }
  }
  async function refresh() {
    stopWatch()
    if (!listeners.size) return
    const generation = turn
    const c = controller = new AbortController()
    try {
      let source = 'list'
      while (turn === generation) {
        const snapshot = await rpc(session, source, source === 'watch' ? { revision } : {}, c.signal)
        if (turn !== generation) return
        // An action may already have delivered a newer status. Resume from the
        // newest accepted cursor, never from the stale response we just read.
        const step = feedStep(value, revision, snapshot, source)
        if (step === 'accept') accept(snapshot)
        source = step === 'list' ? 'list' : 'watch'
      }
    } catch (error) {
      if (generation !== turn || c.signal.aborted) return
      wanted = undefined
      drafts.clear()
      inputs.retain([])
      patch({ error: errCode(error), loading: false, profiles: [], folders: [], keys: [], terminals: [], closed: null,
        views: {}, board: terminalLayout(), unlocked: false, catalogVersion: null, timeoutSec: DEFAULT_TIMEOUT_SEC, autoReconnect: true })
      retry = setTimeout(refresh, 4000)
    }
  }
  function subscribe(listener) {
    listeners.add(listener)
    if (listeners.size === 1) refresh()
    return () => { listeners.delete(listener); if (!listeners.size) stop() }
  }
  return { get: () => value, getLibrary: () => library, get used() { return listeners.size > 0 }, subscribe, refresh, patch, stop, drafts, inputs,
    focus(id) {
      if (!value.terminals.some(e => e.terminalId === id)) return Promise.resolve()
      wanted = id
      return settling ??= settleFocus()
    },
    view(entry, mode) {
      const key = terminalKey(entry)
      if (value.views[key] === mode || !value.terminals.some(e => terminalKey(e) === key && e.state === 'online')) return
      patch({ views: { ...value.views, [key]: mode } })
    },
    show(id, origin) {
      if (!value.terminals.some(e => e.terminalId === id)) return
      const board = origin ? placeConnected(value.board, origin, id) : showTerminal(value.board, id)
      patch({ board, closed: null })
      const selected = board.slots[board.selected]
      if (origin && selected && selected !== id) this.focus(selected).catch(() => {}) // settleFocus already refreshed
    },
    async act(action, args = {}, signal) {
      let data
      try { data = await rpc(session, action, args, signal) }
      catch (e) {
        if (['vaultLocked', 'vaultConflict', 'stale', 'staleGeneration', 'vaultMode', 'vaultExists', 'vaultMissing', 'internal', 'notConnected'].includes(errCode(e))) refresh()
        throw e
      }
      // Reveals are single-use UI responses, never input to a shared feed.
      if (!['revealPassword', 'viewPublicKey', 'previewPublicKey'].includes(action)) acceptAction(data)
      return data
    },
  }
}
function useFeed(pool, session, scope) {
  const feed = React.useMemo(() => {
    if (!pool.has(session)) pool.set(session, createFeed(session))
    return pool.get(session)
  }, [pool, session])
  useEffect(() => () => { queueMicrotask(() => { if (pool.get(session) === feed && !feed.used) pool.delete(session) }) }, [pool, session, feed])
  return [useSyncExternalStore(feed.subscribe, scope === 'library' ? feed.getLibrary : feed.get), feed]
}
function useJob() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const running = useRef(null)
  useEffect(() => () => { running.current?.abort(); running.current = null }, [])
  async function run(key, fn) {
    if (running.current) return
    const c = running.current = new AbortController()
    setBusy(key); setError('')
    try { await fn(c.signal) }
    catch (error) {
      if (running.current === c && !c.signal.aborted) setError(errCode(error))
    }
    finally {
      if (running.current === c) {
        if (c.signal.aborted && c.signal.reason === 'cancelConnection') setError('connectCancelled')
        running.current = null
        setBusy('')
      }
    }
  }
  return { busy, error, run, setError, abort: () => running.current?.abort('cancelConnection') }
}
// Passive subscriptions never open a vault. A fresh install renders an empty
// library immediately; the first explicit save creates its protected record.
const canBrowse = s => !s.error && !s.loading && compatibleHost(s) && (s.unlocked && ['device', 'master'].includes(s.protection) ||
  (!s.unlocked && s.configured === false && !s.legacy && !s.elsewhere && !s.loadError))
function useLibrary(state, feed, shown) {
  const attempted = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const resume = !state.loading && !state.error && !state.unlocked && state.canResume
  useEffect(() => {
    if (!shown) { attempted.current = false; setError(''); return }
    if (!resume || attempted.current) return
    let disposed = false
    // Defer until committed, so strict-mode setup/cleanup cannot double-open.
    queueMicrotask(() => {
      if (disposed || attempted.current) return
      attempted.current = true
      setPending(true)
      feed.act('enter').catch(e => setError(errCode(e))).finally(() => setPending(false))
    })
    return () => { disposed = true }
  }, [shown, resume, feed])
  if (canBrowse(state)) return null
  if (!state.loading && !state.error && (state.unlocked || !compatibleHost(state))) return 'versionMismatch'
  if (state.loading || pending || (shown && resume && !attempted.current)) return 'working'
  return error || 'locked'
}
function Modal({ t, label, close, children, anchor, busy, glyph = 'ssh' }) {
  const modal = useRef(null)
  useLayoutEffect(() => {
    const el = modal.current
    el.showModal()
    if (!anchor) return () => el.close()
    const view = el.ownerDocument.defaultView
    const picker = glyph === 'tag'
    const align = () => {
      if (!anchor.isConnected) return
      const b = anchor.getBoundingClientRect()
      const { innerWidth, innerHeight } = view
      const height = picker ? 0 : el.offsetHeight
      el.style.left = Math.max(10, Math.min(b.left, innerWidth - el.offsetWidth - 10)) + 'px'
      const below = b.bottom + 8
      if (picker) {
        // Pin one edge to the row. Filtering or adding a chip must not flip
        // the picker from one side of the trigger to the other mid-click.
        const spaceBelow = innerHeight - below - 12, spaceAbove = b.top - 20
        const up = spaceAbove > spaceBelow && spaceBelow < 380
        const available = up ? spaceAbove : spaceBelow
        const center = available < 225
        el.style.maxHeight = Math.min(530, center ? innerHeight - 24 : available) + 'px'
        el.style.top = center ? '12px' : up ? 'auto' : below + 'px'
        el.style.bottom = center || !up ? 'auto' : innerHeight - b.top + 8 + 'px'
      } else el.style.top = Math.max(12, Math.min(b.top - height - 8, innerHeight - height - 12)) + 'px'
    }
    const observer = new view.ResizeObserver(align)
    observer.observe(picker ? anchor : el)
    align()
    view.addEventListener('resize', align)
    return () => { view.removeEventListener('resize', align); observer.disconnect(); el.close() }
  }, [anchor, glyph])
  useLayoutEffect(() => {
    modal.current?.querySelector('[data-first]')?.focus({ preventScroll: true })
  }, [label])
  return h('dialog', { ...guard, ref: modal, className: 'ss ss-dialog' + (anchor ? ' ss-popover' : '') + (glyph === 'tag' ? ' ss-tagDialog' : ''),
    'aria-label': label, 'data-shortcut-modal': panelKey, onCancel: e => handleDialogCancel(e, busy, close),
    onMouseDown(e) {
      if (busy || e.target !== e.currentTarget) return
      const r = e.currentTarget.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
    } }, bar(row(icon(glyph, 18), heading(label)), ib('close', t('close'), close, !!busy)), children)
}
function Master({ t, state, feed, changing, done, gate }) {
  const job = useJob()
  const [switching, setSwitching] = useState(false)
  const master = state.protection === 'master'
  const fresh = !state.configured
  const setting = fresh || changing
  const useDevice = master && changing && switching
  function perform(action, args = {}) {
    job.run('working', async signal => {
      await feed.act(action, args, signal)
      if (!signal.aborted) done?.()
    })
  }
  function submitMaster(e) {
    e.preventDefault()
    const form = e.currentTarget
    const current = form.elements.master?.value
    const next = form.elements.next?.value
    if (next !== form.elements.repeat?.value) return job.setError('incorrect')
    form.reset()
    if (useDevice) perform('useDevice', { master: current })
    else if (fresh) perform('create', { master: next })
    else if (changing) perform(master ? 'change' : 'setMaster', { master: current, next })
    else perform('unlock', { master: current })
  }
  if (state.loading || gate === 'working') return progress(t('working'))
  if (gate === 'versionMismatch') return alertBox(t(gate))
  if (state.error || state.elsewhere || state.loadError) return alertBox(t(state.elsewhere ? 'elsewhere' : state.loadError || state.error), button(t('refresh'), feed.refresh))
  const secretField = (label, name, first) => field(t(label), password({ name, required: true, maxLength: 1024,
    'data-first': first ? '' : undefined, disabled: !!job.busy }))
  const action = useDevice ? 'changeDevice' : !setting ? 'unlock' : master ? 'change' : 'enableMaster'
  const error = job.error || (gate && gate !== 'locked' ? gate : '')
  return stack(!changing && title(t('unlockTitle')),
    changing && row(icon('shield'), h('strong', null, t(master ? 'master' : 'deviceDefault'))),
    !changing && !master && button(t('deviceOpen'), () => perform(fresh ? 'createDevice' : 'unlockDevice'), 'ss-primary', !!job.busy),
    (master || changing || fresh) && h('form', { key: action, className: 'ss-stack', autoComplete: 'off', onSubmit: submitMaster },
      master && secretField('master', 'master', true),
      setting && !useDevice && h(Fragment, null, secretField(master ? 'next' : 'master', 'next', !master),
        secretField('repeat', 'repeat'), hint(t('createHint'))),
      useDevice && hint(t('deviceHint')), submit(t(action), job.busy)),
    changing && master && button(t(useDevice ? 'change' : 'changeDevice'), () => { setSwitching(!switching); job.setError('') }, 'ss-ghost', !!job.busy),
    alertBox(error && t(error)), job.busy && progress(t('working')))
}

const select = (keys, t, value, change) => h(Choice, { keys, t, value, onChange: change })
const folderInput = ({ value, onChange, folders, placeholder, label }) =>
  h(Choice, { value, onChange, folders, placeholder, label })

// A top-layer list escapes scrolling panels but stays inside its own modal and
// theme. On engines without popovers it expands in the field's normal flow.
function mountChoice(field, control, list, close, minWidth) {
  const doc = control.ownerDocument, view = doc.defaultView, viewport = view.visualViewport
  const events = new view.AbortController()
  const { signal } = events
  doc.addEventListener('pointerdown', e => { if (!e.composedPath().includes(field)) close() }, { capture: true, signal })
  view.addEventListener('blur', close, { signal })
  if (!list.showPopover) return () => events.abort()

  function style(name, value) {
    if (list.style[name] !== value) list.style[name] = value
  }
  function align(e, opening = false) {
    if (e?.target === list) return
    const b = control.getBoundingClientRect()
    const x = viewport?.offsetLeft || 0, y = viewport?.offsetTop || 0
    const width = viewport?.width || view.innerWidth, height = viewport?.height || view.innerHeight
    const w = Math.min(Math.max(b.width, minWidth), width - 16)
    const above = b.top - y - 12, below = y + height - b.bottom - 12
    // Set the final width while hidden. Only a short list near the bottom
    // needs a layout read to decide direction (rows are at least 30px).
    const canFlip = above > below && below < 248
    const measure = canFlip && below >= list.childElementCount * 30
    style('width', w + 'px')
    if (opening && measure) list.showPopover()
    const up = canFlip && (!measure || below < list.scrollHeight + 2)
    style('left', Math.max(x + 8, Math.min(b.left, x + width - w - 8)) + 'px')
    style('maxHeight', Math.max(0, Math.min(248, up ? above : below)) + 'px')
    style('top', (up ? b.top - 4 : b.bottom + 4) + 'px')
    style('transform', up ? 'translateY(-100%)' : '')
    if (opening && !measure) list.showPopover()
  }
  align(null, true)
  const resize = new view.ResizeObserver(() => align())
  resize.observe(control)
  resize.observe(list)
  const visible = new view.IntersectionObserver(([entry]) => { if (!entry.isIntersecting) close() })
  visible.observe(control)
  view.addEventListener('scroll', align, { capture: true, signal })
  view.addEventListener('resize', align, { signal })
  viewport?.addEventListener('scroll', align, { signal })
  viewport?.addEventListener('resize', align, { signal })
  return () => {
    events.abort(); resize.disconnect(); visible.disconnect()
    if (list.matches(':popover-open')) list.hidePopover()
  }
}

// A longer folder prefix often produces exactly the same ordered matches.
// Compare the renderer too: it carries selection, labels, markers and click.
const ChoiceRows = React.memo(({ items, render }) => items.map(render), (a, b) =>
  a.render === b.render && (a.items === b.items || (a.items.length === b.items.length && a.items.every((k, i) => k === b.items[i]))))

function Choice({ keys, t, value = '', onChange, folders = [], placeholder, label, leading, minWidth = 150, retainRows = false }) {
  const id = React.useId(), field = useRef(null), control = useRef(null), list = useRef(null)
  const [state, setMenu] = useState(null)
  const menu = state?.closed ? null : state
  const editable = !keys
  const query = menu?.filter && value.trim().toLowerCase()
  const search = query && editable ? folders : null
  const folded = React.useMemo(() => search?.map(path => path.toLowerCase()), [search])
  const items = React.useMemo(() => keys || (folded ? folders.filter((_, i) => folded[i].includes(query)) : ['', ...folders]),
    [keys, folders, folded, query])
  const open = !!menu && items.length > 0
  // The key wins over the cached position after a catalog update or reorder.
  const active = !open || menu.cursor == null ? -1 : items[menu.index] === menu.cursor ? menu.index : items.indexOf(menu.cursor)
  const selected = React.useMemo(() => open && editable && !items.includes(value) ? null : value, [open, editable, items, value])
  const pick = useViewEvent(choose)
  const text = React.useCallback(key => editable ? key || placeholder : t(key), [editable, placeholder, t, label])
  const render = React.useCallback((key, i) => h('div', { key, id: id + '-' + i, role: 'option',
    className: 'ss-choiceOption', 'aria-selected': key === selected, onClick: () => pick(key) }, leading?.(key),
    h('span', { dir: 'auto', className: leading ? 'ss-choiceCaption' : undefined }, text(key)),
    key === selected && h('span', { className: 'ss-choiceTick', 'aria-hidden': true }, '✓')), [id, selected, leading, text, pick])
  // Keep an already-opened large tag list on the same mounted surface only.
  // Never pre-render hidden choices or retain drafts from editable controls.
  const keep = retainRows && !editable && items.length >= 100
  const close = React.useCallback(() => setMenu(old => {
    if (!old || old.closed) return old
    return keep ? { closed: true } : null
  }), [keep])
  const disabled = () => control.current.matches(':disabled')
  function toggle() {
    if (disabled()) return
    control.current.focus({ preventScroll: true })
    if (open) close()
    else setMenu({ cursor: value })
  }
  function choose(key) {
    if (!open || disabled()) return
    close()
    control.current.focus({ preventScroll: true })
    if (key !== value) onChange(key)
  }
  useLayoutEffect(() => {
    if (!open) return
    const el = list.current
    const unmount = mountChoice(field.current, control.current, el, close, minWidth)
    // Reopening a retained list starts at the top before revealing selection,
    // just like mounting a fresh list. Arrow navigation does not reset scroll.
    if (keep) el.scrollTop = 0
    return unmount
  }, [open, minWidth, close, keep])
  useLayoutEffect(() => { if (menu && disabled()) close() })
  useLayoutEffect(() => {
    // Scroll only the list, not the surrounding dialog or composer.
    if (!open) return
    const el = list.current, item = el.children[active]
    if (!item) { el.scrollTop = 0; return }
    const top = item.offsetTop, height = item.offsetHeight, scroll = el.scrollTop, visible = el.clientHeight
    if (top < scroll || height >= visible) el.scrollTop = top
    else if (top + height > scroll + visible) el.scrollTop = top + height - visible
    // Only the old and new cursor need painting; don't reconcile every row.
    item.classList.add('ss-cursor')
    return () => item.classList.remove('ss-cursor')
  }, [open, active, query, menu?.cursor, keep])

  function keyDown(e) {
    e.stopPropagation()
    if (disabled() || e.nativeEvent.isComposing || e.keyCode === 229) return
    const key = e.key
    if (key === 'Tab') return close()
    if (key === 'Escape') {
      if (menu || e.repeat) { e.preventDefault(); close() }
    } else if (key === 'Enter' || (!editable && key === ' ')) {
      e.preventDefault()
      if (e.repeat) return
      if (active >= 0) choose(items[active])
      else if (editable) close() // Free text is already committed; never pick a match implicitly.
      else toggle()
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      e.preventDefault()
      if (!items.length) return toggle()
      const from = open ? active : items.indexOf(value)
      const next = key === 'ArrowDown' ? from + 1 : from <= 0 ? items.length - 1 : from - 1
      const index = next % items.length
      setMenu({ ...menu, cursor: items[index], index })
    } else if (!editable && (key === 'Home' || key === 'End')) {
      e.preventDefault()
      const index = key === 'Home' ? 0 : items.length - 1
      setMenu({ cursor: items[index], index })
    }
  }
  const popup = { 'aria-haspopup': 'listbox', 'aria-expanded': open, 'aria-controls': open ? id + '-list' : undefined }
  const combo = { ...popup, id, ref: control, role: 'combobox', 'aria-labelledby': id + '-label',
    'aria-activedescendant': active < 0 ? undefined : id + '-' + active }
  const arrow = icon(open ? 'up' : 'down', 14)
  const current = !editable && text(value)
  const caption = !editable && h('span', { dir: 'auto' }, current)
  const keepFocus = e => e.preventDefault()
  return h('div', { className: 'ss-field ss-choice', ref: field, onKeyDown: keyDown, onKeyUp: cancelEvent,
    onBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) close() } },
    h('label', { id: id + '-label', htmlFor: id }, label),
    editable ? h('div', { className: 'ss-choiceBox' },
      input({ ...combo, 'aria-autocomplete': 'list', value, placeholder, maxLength: 240,
        onClick() { if (!open) toggle() },
        onChange(e) { setMenu({ filter: true, cursor: null }); onChange(e.currentTarget.value) } }),
      h('button', { ...popup, type: 'button', tabIndex: -1, 'aria-label': label, onMouseDown: keepFocus, onClick: toggle }, arrow)) :
      h('button', { ...combo, className: 'ss-control ss-choiceButton', type: 'button', title: current, onClick: toggle },
        leading ? h('span', { className: 'ss-choiceCaption' }, leading(value), caption) : caption, arrow),
    (open || (keep && state?.closed)) && h('div', { ref: list, id: id + '-list', hidden: !open,
      className: 'ss-choiceList', role: 'listbox', tabIndex: -1, popover: 'manual',
      'aria-labelledby': id + '-label', onMouseDown: keepFocus }, h(ChoiceRows, { items, render })))
}

Object.assign(words, {
  tgEdit: ['编辑标签', 'Edit tags'], tgAdd: ['添加标签', 'Add tag'], tgRemove: ['移除标签', 'Remove tag'],
  tgSearch: ['搜索或新建标签', 'Find or create a tag'], tgName: ['标签名称', 'Tag name'],
  tgNew: ['新建', 'New'], tgCreate: ['创建', 'Create'], tgApply: ['完成', 'Done'], tgChooseColor: ['选颜色', 'Color'],
  tgMore: ['显示全部', 'Show all'], tgLess: ['收起', 'Show less'], tgAvailable: ['已有标签', 'Available tags'],
  tgFull: ['最多 16 个标签', '16 tags maximum'], tgEmpty: ['请输入标签名称。', 'Enter a tag name.'],
  tgLong: ['标签名最多 24 个字符。', 'Use up to 24 characters.'],
  tgUnsafe: ['请移除控制符和换行。', 'Remove control characters and line breaks.'],
  tgDuplicate: ['已选这个标签。', 'This tag is already selected.'], tgClear: ['清空标签搜索', 'Clear tag search'],
  tgUnresolved: ['请选择已有标签、创建新标签或清空搜索。', 'Pick an existing tag, create a new one or clear the search.'],
  tgColor: ['标签颜色', 'Tag color'], tgCustom: ['自选色', 'Custom'],
  tgBlue: ['蓝色', 'Blue'], tgCyan: ['青色', 'Cyan'], tgTeal: ['青绿', 'Teal'], tgGreen: ['绿色', 'Green'],
  tgAmber: ['琥珀色', 'Amber'], tgOrange: ['橙色', 'Orange'], tgRed: ['红色', 'Red'],
  tgPink: ['粉色', 'Pink'], tgPurple: ['紫色', 'Purple'], tgGray: ['灰色', 'Gray'],
})

const ssTagDot = color => h('span', { className: 'ss-tagDot', 'aria-hidden': true, style: { backgroundColor: color } })
const ssTagStyle = color => ({ '--ss-tag-color': color })

function TagBadges({ t, tags, compact }) {
  if (!tags?.length) return null
  const label = `${t('tags')} · ${tags.map(tag => tag.name).join(' · ')}`
  const shown = tags.slice(0, 2)
  return h('span', { className: 'ss-tagBadges', 'data-compact': !!compact, title: label, role: 'img', 'aria-label': label },
    shown.map(({ name, color }) => h('span', { key: name, className: 'ss-tagBadge', style: ssTagStyle(color) }, ssTagDot(color),
      !compact && h('span', { dir: 'auto' }, name))),
    tags.length > shown.length && h('span', { className: 'ss-tagMore' }, `+${tags.length - shown.length}`))
}

const TagFilter = React.memo(function TagFilter({ t, known, value, onChange }) {
  const keys = React.useMemo(() => ['', ...known.keys()], [known])
  const all = t('allTags')
  const label = React.useCallback(key => known.get(key)?.name || all, [known, all])
  const marker = React.useCallback(key => {
    const item = known.get(key)
    if (!item) return icon('tag', 14)
    if (item.colors.length === 1) return h('span', { className: 'ss-tagMarks ss-tagDot', 'aria-hidden': true,
      style: { backgroundColor: item.color } })
    return h('span', { className: 'ss-tagMarks', 'aria-hidden': true }, item.colors.slice(0, 3).map(color =>
      h('span', { key: color, className: 'ss-tagDot', style: { backgroundColor: color } })))
  }, [known])
  return h('div', { className: 'ss-tagChoice' }, h(Choice, {
    label: t('filterTags'), keys, t: label, leading: marker, minWidth: 190, value, onChange, retainRows: true,
  }))
})

function TagPalette({ t, color, setColor }) {
  const group = React.useId()
  const custom = !ssTagPresets.some(([, hex]) => hex === color)
  return h('div', { className: 'ss-tagPalette' },
    h('div', { className: 'ss-tagPresets', role: 'radiogroup', 'aria-label': t('tgColor') },
      ssTagPresets.map(([word, hex]) => h('label', { key: hex, title: `${t(word)} · ${hex}` },
        h('input', { type: 'radio', name: group, 'aria-label': t(word), value: hex, checked: color === hex,
          onChange: () => setColor(hex), onKeyDown(e) { if (e.key === 'Enter') { e.preventDefault(); setColor(hex) } } }),
        ssTagDot(hex)))),
    h('label', { className: 'ss-tagCustom', 'data-selected': custom, title: `${t('tgCustom')} · ${color}` },
      h('input', { type: 'color', value: color, 'aria-label': t('tgCustom'), onChange: e => setColor(e.currentTarget.value),
        onKeyDown(e) { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) e.currentTarget.click() } } }),
      t('tgCustom')))
}

// Keep the picker in its form for validation and keyboard navigation. Like
// Choice, use the top layer to escape the scrolling dialog and sticky footer.
function mountTagPicker(anchor, panel, dismiss) {
  const doc = panel.ownerDocument, view = doc.defaultView, viewport = view.visualViewport
  const dialog = panel.closest('dialog'), events = new view.AbortController()
  const capture = { capture: true, signal: events.signal }
  const popup = panel.hasAttribute('popover')
  const floating = popup && !!panel.showPopover
  function align(e) {
    if (!floating || (e?.target?.nodeType && panel.contains(e.target))) return
    const box = ssTagPlacement(anchor.getBoundingClientRect(), viewport || { width: view.innerWidth, height: view.innerHeight })
    for (const key in box) if (panel.style[key] !== box[key]) panel.style[key] = box[key]
  }
  // A native close request can arrive even if the focus has left the input.
  dialog?.addEventListener('cancel', e => {
    if (e.target !== dialog) return
    e.preventDefault(); e.stopImmediatePropagation(); dismiss(true)
  }, capture)
  function outside(e) {
    if (panel.contains(e.target) || anchor.contains(e.target)) return
    // The modal dismisses itself on backdrop mousedown. A first outside
    // press belongs to the picker, not to the profile underneath it.
    if (e.target === dialog && e.type === 'pointerdown') e.preventDefault()
    dismiss(false)
  }
  if (popup) {
    doc.addEventListener('pointerdown', outside, capture)
    doc.addEventListener('focusin', outside, capture)
  }
  let resize
  if (floating) {
    align(); panel.showPopover()
    resize = new view.ResizeObserver(() => align())
    resize.observe(panel.parentElement)
    if (dialog) resize.observe(dialog)
    view.addEventListener('scroll', align, capture)
    view.addEventListener('resize', align, capture)
    viewport?.addEventListener('scroll', align, capture)
    viewport?.addEventListener('resize', align, capture)
  }
  return { align, dispose() {
    events.abort(); resize?.disconnect()
    if (floating && panel.matches(':popover-open')) panel.hidePopover()
  } }
}

// The outer Save includes a pending edit, so changing a color takes only
// one confirmation. Never submit an ambiguous partial search as a new tag.
const TagEditor = React.memo(function TagEditor({ t, tags, onChange, profiles, draftRef, quick = false, profileName }) {
  const search = useRef(null), nameField = useRef(null), listRef = useRef(null), id = React.useId()
  const chips = useRef(null), trigger = useRef(null), panel = useRef(null), picker = useRef(null), restore = useRef(null)
  // On an untagged row the user has already pressed “Add tag”. QuickTags
  // provides its own anchored dialog; never put another popover inside it.
  const [open, setOpen] = useState(quick && !tags.length)
  const [query, setQuery] = useState(''), [expanded, setExpanded] = useState(false)
  const [cursor, setCursor] = useState(-1), [edit, setEdit] = useState(null)
  const [removed, setRemoved] = useState([])
  const known = React.useMemo(() => {
    if (!open) return null
    const base = tagCatalog(profiles)
    let choices = base
    for (const tag of removed) {
      const key = ssTagKey(tag.name)
      if (choices.has(key)) continue
      if (choices === base) choices = new Map(base)
      choices.set(key, tag)
    }
    return choices
  }, [open, profiles, removed])
  const { options, count, canCreate, selected } = React.useMemo(() => known && !edit ? ssTagOptions(known, tags, query, !expanded) : { options: [] },
    [known, tags, query, expanded, !!edit])
  const full = tags.length >= TAG_LIMIT
  const editingChip = !!edit && edit.index < tags.length
  const anchorIndex = editingChip ? edit.index : -1
  const text = ssTagName(query)
  const active = ssTagCursor(options.length, cursor, text, selected)
  const pending = React.useMemo(() => edit ? ssEditedTags(tags, edit) : ssSaveCandidate(tags, query, options, selected),
    [tags, edit, query, options, selected])
  const issue = edit ? ssTagError(pending, edit.index) : text && canCreate ? ssTagError([{ name: query, color: ssNextColor(tags) }], 0) : ''
  const exact = text && options[0]?.key === ssTagKey(text) ? options[0] : null
  const reset = () => { setQuery(''); setCursor(-1); setEdit(null) }
  function focusSearch() { search.current?.focus({ preventScroll: true }) }
  function close(index = -1) {
    restore.current = index
    reset(); setExpanded(false); setOpen(false)
  }
  const dismiss = useViewEvent(cancel => {
    if (!open) return
    // Losing focus must not erase a query or silently turn it into a tag.
    // Keep the visible draft and its native validity until resolved or cancelled.
    if (!cancel && (text || edit)) return
    if (cancel && edit && !editingChip) { setEdit(null); return }
    close(anchorIndex)
    if (!cancel) restore.current = null
  })
  const add = React.useCallback(item => {
    if (full || !item || tags.some(tag => ssTagKey(tag.name) === ssTagKey(item.name))) return
    onChange([...tags, { name: item.name, color: item.color }])
    if (tags.length + 1 === TAG_LIMIT) return close(tags.length)
    reset(); focusSearch()
  }, [tags, full, onChange])
  function startEdit(index) {
    const item = tags[index] || { name: text, color: ssNextColor(tags) }
    setEdit({ index, ...item }); setCursor(-1); setOpen(true)
  }
  function endEdit(apply) {
    if (apply && issue) { nameField.current?.reportValidity(); return }
    if (apply) onChange(pending)
    if (editingChip || (apply && pending.length === TAG_LIMIT)) return close(edit.index)
    if (apply) reset()
    else setEdit(null)
  }
  function remove(index) {
    setRemoved(items => [tags[index], ...items.filter(tag => ssTagKey(tag.name) !== ssTagKey(tags[index].name))].slice(0, TAG_LIMIT))
    onChange(tags.filter((_, i) => i !== index))
    if (open) focusSearch()
    else restore.current = Math.min(index, tags.length - 2)
  }
  function create() {
    if (exact) return add(exact)
    if (!text) return startEdit(tags.length)
    if (!issue && canCreate) add({ name: text, color: ssNextColor(tags) })
  }
  React.useImperativeHandle(draftRef, () => ({ read() {
    if (issue || !pending) fail('badTags')
    return pending
  } }), [tags, pending, issue])
  useLayoutEffect(() => {
    if (!open) return
    const anchor = anchorIndex < 0 ? trigger.current : chips.current.querySelectorAll('.ss-tagName')[anchorIndex]
    picker.current = mountTagPicker(anchor, panel.current, dismiss)
    return () => { picker.current.dispose(); picker.current = null }
  }, [open, anchorIndex, dismiss])
  useLayoutEffect(() => {
    if (!open) return
    const field = nameField.current || search.current
    field?.focus({ preventScroll: !quick && !!panel.current.showPopover })
    if (edit) field?.select()
  }, [open, edit?.index, quick])
  useLayoutEffect(() => {
    if (open) return picker.current.align()
    if (restore.current == null) return
    const next = chips.current.querySelectorAll('.ss-tagName')[restore.current] || trigger.current
    restore.current = null
    next.focus()
  }, [open, tags])
  const showOptions = open && !edit && !full && options.length > 0
  const suggestionsList = React.useMemo(() => showOptions && options.map((item, i) =>
    h('button', { type: 'button', key: item.key, id: `${id}-${i}`, tabIndex: -1, className: 'ss-btn ss-tagOption',
      style: ssTagStyle(item.color), title: item.name, role: 'option', 'aria-selected': false,
      onClick: () => add(item) }, ssTagDot(item.color), h('span', { dir: 'auto' }, item.name), icon('plus', 11))),
  [showOptions, options, id, add])
  // Do not scroll an expanded palette back to the top on every mouse pick.
  // Only a changed query/cursor should move the list's viewport.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const item = list.children[active]
    if (cursor < 0) list.scrollTop = 0
    else if (item) {
      const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top
      const overflow = top + item.offsetHeight - list.clientHeight
      if (top < 0 || overflow > 0) list.scrollTop += top < 0 ? top : overflow
    }
  }, [cursor, active, query, showOptions])
  useLayoutEffect(() => {
    const item = listRef.current?.children[active]
    if (!item) return
    item.dataset.cursor = 'true'
    return () => { delete item.dataset.cursor }
  }, [active, showOptions, options])
  function keyDown(e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && (open || e.repeat)) {
      e.stopPropagation(); e.preventDefault()
      if (!e.repeat && !e.nativeEvent.isComposing && e.keyCode !== 229) dismiss(true)
      return
    }
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.target !== search.current && e.target !== nameField.current) return
    if (e.key === 'Enter') {
      e.preventDefault(); e.stopPropagation()
      if (e.repeat) return
      if (edit) endEdit(true)
      else if (!full && active !== -1) add(options[active])
      else if (!full && text && !selected) create()
    } else if (!edit && !full && options.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      setCursor(ssTagStep(options.length, active, e.key))
    } else if (!edit && e.key === 'Backspace' && !query && tags.length && !e.repeat) {
      e.preventDefault(); remove(tags.length - 1)
    }
  }
  function selectedChip({ name, color }, i) {
    return h('span', { className: 'ss-tagChip', key: name, style: ssTagStyle(color), 'data-editing': edit?.index === i },
      button(h(Fragment, null, ssTagDot(color), h('span', { dir: 'auto' }, name)), () => startEdit(i),
        'ss-tagName', !!edit || !!text, `${t('tgEdit')} · ${name}`),
      button(icon('close', 11), () => remove(i), 'ss-tagClear', !!edit || !!text, `${t('tgRemove')} · ${name}`))
  }
  const editor = edit && h('div', { className: 'ss-tagEdit' },
    h('div', { className: 'ss-tagLine' },
      h('div', { className: 'ss-tagText' }, ssTagDot(edit.color),
        input({ ref: el => { nameField.current = el; el?.setCustomValidity(issue ? t(issue) : '') }, value: edit.name,
          placeholder: t('tgName'), required: true, 'aria-label': t('tgName'), 'aria-invalid': !!issue,
          onChange(e) {
            const name = e.currentTarget.value
            const reuse = edit.index === tags.length && !edit.picked && known.get(ssTagKey(name))
            setEdit({ ...edit, name, color: reuse ? reuse.color : edit.color })
          } })),
      button(icon('check', 15), () => endEdit(true), 'ss-icon ss-tagAccept', !!issue, t('tgApply')),
      ib('close', t('cancel'), () => endEdit(false))),
    h(TagPalette, { t, color: edit.color, setColor: color => setEdit({ ...edit, color, picked: true }) }),
    issue && edit.name && h('small', { role: 'alert', className: 'ss-tagError' }, t(issue)))
  const suggestions = open && !edit && !full && h(Fragment, null,
    h('div', { className: 'ss-tagLine' },
      h('div', { className: 'ss-tagText' }, icon('search', 14),
        input({ ref: el => { search.current = el; el?.setCustomValidity(issue ? t(issue) : !pending ? t('tgUnresolved') : '') },
          value: query, 'data-first': quick ? '' : undefined, placeholder: t('tgSearch'),
          'aria-label': t('tgSearch'), role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': showOptions,
          'aria-controls': showOptions ? `${id}-options` : undefined, 'aria-activedescendant': active < 0 ? undefined : `${id}-${active}`,
          onChange: e => { setQuery(e.currentTarget.value); setCursor(-1) } }),
        query && ib('close', t('tgClear'), () => { reset(); focusSearch() })),
      !selected && (text && !exact ? button(h(Fragment, null, ssTagDot(ssNextColor(tags)), t('tgChooseColor')),
        () => startEdit(tags.length), 'ss-small ss-tagNew', !!issue) :
        button(withIcon('plus', t(exact ? 'tgAdd' : 'tgNew'), 13), () => exact ? add(exact) : startEdit(tags.length),
          'ss-small ss-tagNew', false, t(exact ? 'tgAdd' : 'tgNew'))),
      !query && ib('close', t('close'), () => close())),
    issue && h('small', { role: 'alert', className: 'ss-tagError' }, t(issue)),
    selected && hint(t('tgDuplicate')),
    showOptions && h('div', { className: 'ss-tagOptions', id: `${id}-options`, role: 'listbox', 'aria-label': t('tgAvailable'),
      ref: listRef, 'data-expanded': expanded || !!text }, suggestionsList),
    !!text && canCreate && !issue && h('button', { className: 'ss-btn ss-tagCreate', type: 'button', onClick: create },
      ssTagDot(ssNextColor(tags)), h('span', { dir: 'auto' }, `${t('tgCreate')} “${text}”`), !options.length && h('kbd', null, '↵')),
    !text && count > 10 && button(`${t(expanded ? 'tgLess' : 'tgMore')} · ${count}`,
      () => { setExpanded(!expanded); setCursor(-1) }, 'ss-text ss-tagExpand'))
  return h('section', { className: 'ss-tagEditor', 'aria-label': t('tags'), onKeyDown: keyDown },
    h('div', { className: 'ss-tagHead' }, h('span', { title: profileName, dir: 'auto' }, quick ? profileName : t('tags')),
      h('small', { role: 'status' }, full ? t('tgFull') : `${tags.length} / ${TAG_LIMIT}`)),
    h('div', { ref: chips, className: 'ss-tagChips' }, tags.map(selectedChip),
      h('button', { ref: trigger, type: 'button', className: 'ss-btn ss-small ss-tagAdd', disabled: full || !!edit,
        'data-first': quick && !open && !full ? '' : undefined, 'aria-haspopup': quick ? undefined : 'dialog',
        'aria-expanded': open && !editingChip, 'aria-controls': open && !editingChip ? id : undefined,
        onClick() { if (!open) setOpen(true); else if (text) focusSearch(); else close() } }, withIcon('plus', t('tgAdd'), 13))),
    open && h('div', { id, ref: panel, className: 'ss-tagPicker', role: quick ? 'group' : 'dialog',
      popover: quick ? undefined : 'manual', 'aria-label': t(editingChip ? 'tgEdit' : 'tgAdd') }, editor, suggestions))
})

function QuickTags({ t, profile, profiles, busy, save }) {
  const [tags, setTags] = useState(profile.tags || [])
  const draftRef = useRef(null)
  return h('form', { onSubmit(e) { e.preventDefault(); if (!busy) save(draftRef.current) } },
    h('fieldset', { className: 'ss-stack', disabled: busy },
      h(TagEditor, { t, locale: t('tags'), profiles, tags, profileName: profile.name, onChange: setTags, draftRef, quick: true }),
      h('div', { className: 'ss-row ss-submitTools' }, submit(t('save'), busy))))
}

// An owner-only view. The library holds short previews; a full saved public
// line is fetched on demand, never sent through the shared status feed.
const KeyFeed = React.createContext(null)
const keyTypeText = (t, key) => key.keyType || t(key.encrypted || key.keyKind === 'encrypted' ? 'keyTypeLocked' : 'keyTypeUnknown')
const keyBadge = (t, key) => h('span', { className: 'ss-keyType', dir: 'ltr', title: t('keyAlgorithm') }, keyTypeText(t, key))
const profileKeyInfo = p => p?.keyId && ({ id: p.keyId, revision: p.keyRevision, name: p.keyName,
  keyType: p.keyType, publicPreview: p.publicPreview, hasPassphrase: p.hasPassphrase,
  encrypted: p.hasPassphrase || p.needsPassphrase })

function PublicKey({ t, item, readDraft, label, showType = false, afterImport = false, busy = false }) {
  const feed = React.useContext(KeyFeed)
  const [opened, setOpened] = useState(null), [asking, setAsking] = useState(false)
  const [feedback, setFeedback] = useState(''), [loading, setLoading] = useState(false)
  const request = useRef(null), phrase = useRef(null), id = React.useId()
  const saved = !!(item.id && item.revision)
  const token = saved ? keyToken(item) : item
  const details = opened?.token === token ? opened : null
  const current = details?.publicKey
  const preview = item.publicPreview || details?.preview || publicKeyPreview(item.publicKey)
  const available = !!(saved || readDraft || (item.publicKey && !item.verifyPoint))
  const needsUnlock = saved && !preview && item.encrypted && !item.hasPassphrase
  const disabled = busy || loading
  const caption = [label, item.name].filter(Boolean).map(s => ` · ${s}`).join('')
  useLayoutEffect(() => {
    setOpened(null); setAsking(false); setFeedback(''); setLoading(false)
    return () => { request.current?.abort(); request.current = null }
  }, [token])
  useEffect(() => {
    if (asking && !loading) phrase.current?.focus()
  }, [asking, loading])
  useEffect(() => {
    if (feedback !== 'copiedPublicKey') return
    const timer = setTimeout(() => setFeedback(''), 1800)
    return () => clearTimeout(timer)
  }, [feedback])
  function close() {
    request.current?.abort(); request.current = null
    setOpened(old => old && { ...old, publicKey: null }); setAsking(false); setLoading(false); setFeedback('')
  }
  async function view() {
    if (disabled || request.current) return
    if (current) return close()
    if (needsUnlock && !asking) return setAsking(true)
    const controller = request.current = new AbortController()
    const { signal } = controller
    setLoading(true); setFeedback('')
    try {
      let info = item
      if (!item.publicKey || item.verifyPoint) {
        const state = feed.get()
        const expectedProtection = state.protection
        if (saved) {
          if (!state.unlocked || !keyByRef(state.keys, item)) fail('stale')
          const passphrase = phrase.current?.value
          if (asking && !passphrase) fail('keyEnterPhrase')
          if (phrase.current) phrase.current.value = ''
          info = await feed.act('viewPublicKey', { ...refOf(item), passphrase, expectedProtection, version: state.catalogVersion }, signal)
          if (signal.aborted) return
          const latest = feed.get()
          if (!latest.unlocked || latest.catalogVersion !== state.catalogVersion || !keyByRef(latest.keys, item)) fail('stale')
        } else {
          const secret = await readDraft()
          if (signal.aborted) return
          info = await feed.act('previewPublicKey', { secret, expectedProtection }, signal)
        }
      }
      if (signal.aborted) return
      const checked = publicKeyInfo(info.publicKey)
      if (!checked || (item.publicKey && item.publicKey !== checked.publicKey) ||
          (item.publicPreview && publicKeyPreview(checked.publicKey) !== item.publicPreview)) fail('publicKeyUnavailable')
      setOpened({ token, ...checked, preview: publicKeyPreview(checked.publicKey) }); setAsking(false)
    } catch (error) {
      if (!signal.aborted) {
        const code = errCode(error)
        if (saved && ['keyEnterPhrase', 'badKey'].includes(code) && item.encrypted) setAsking(true)
        setFeedback(code)
      }
    } finally {
      if (request.current === controller) { request.current = null; setLoading(false) }
    }
  }
  async function copy() {
    const line = current
    if (!line || !publicKeyInfo(line)) return
    try { await navigator.clipboard.writeText(line); setFeedback('copiedPublicKey') }
    catch { setFeedback('copyFailed') }
  }
  const action = t(asking || loading ? 'cancel' : current ? 'hidePublicKey' : needsUnlock ? 'unlockPublicKey' : 'showPublicKey')
  return h('div', { className: 'ss-publicKey' },
    h('div', { className: 'ss-publicBar' },
      label && h('small', null, label),
      showType && keyBadge(t, details || item),
      !current && preview ? h('code', { dir: 'ltr', 'aria-label': `${t('publicKey')}: ${preview}` }, preview) :
        available && h('small', null, t('publicKey')),
      !available && h('small', null, t(afterImport ? 'publicKeyAfterImport' : 'publicKeySelect')),
      available && h('button', { type: 'button', className: 'ss-btn ss-text ss-accent', disabled: busy,
        'aria-controls': id, 'aria-expanded': !!current || asking || loading, 'aria-label': action + caption,
        onClick: asking || loading ? close : view }, action),
      current && ib(feedback === 'copiedPublicKey' ? 'check' : 'copy', t('copyPublicKey') + caption, copy, disabled)),
    h('div', { id, hidden: !asking && !current && !loading },
      asking && h('div', { className: 'ss-row' },
        password({ ref: phrase, placeholder: t('publicKeyOnce'), 'aria-label': t('passphrase') + caption,
          disabled, onKeyDown(e) {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter' || e.key === 'Escape') {
              e.preventDefault(); e.stopPropagation()
              if (e.key === 'Enter') view(); else close()
            }
          } }), button(t('unlockPublicKey'), view, 'ss-small', disabled)),
      loading && progress(t('keyReading')),
      current && h('code', { className: 'ss-publicFull', dir: 'ltr', tabIndex: 0 }, current)),
    !preview && readDraft && (item.encrypted || item.keyKind === 'encrypted') && hint(t('publicKeyDraft')),
    feedback && (feedback === 'copiedPublicKey' ? h('small', { role: 'status' }, t(feedback)) : alertBox(t(feedback))))
}

// Only public key metadata and revision-bound selections belong in React.
// File contents and passwords never enter component state. Check the format
// locally on selection; only an explicit submit passes the key to the Host.
const boundKeyRef = p => p?.keyId && p.keyRevision ? { id: p.keyId, revision: p.keyRevision } : null
const keyByRef = (keys, ref) => ref && keys.find(k => k.id === ref.id && k.revision === ref.revision)
const keyStatus = (t, item) => t(item.hasPassphrase ? 'keyHasPhrase' : item.encrypted ? 'keyNeedsPhrase' : 'keyNoPhrase')
const keyCaption = (t, item) => `${keyTypeText(t, item)} · ${item.name} · ${keyStatus(t, item)}`
const keyHeading = (t, item) => row(h('strong', { dir: 'auto' }, item.name), keyBadge(t, item))
const keyNameUnsafe = /[\\/\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
function readKeyName(controls) {
  const name = controls.keyName.value.trim()
  if (!name || name.length > 64 || keyNameUnsafe.test(name)) fail('badKeyName')
  return name
}
function takeCredential(controls) {
  const value = controls.credential.value
  controls.credential.value = ''
  return value
}

// The fixed mask is never submitted. An untouched reveal is discarded on
// hide, while actual edits remain in the native input until save or cancel.
function LoginPassword({ t, id, saved, feed, version, busy, ...props }) {
  const field = useRef(null), request = useRef(null), loaded = useRef(false)
  const [edited, setEdited] = useState(false)
  const [mode, setMode] = useState('hidden')
  const [error, setError] = useState('')
  const hide = React.useCallback(() => {
    request.current?.abort()
    request.current = null
    if (loaded.current && field.current) field.current.value = ''
    loaded.current = false
    if (field.current) field.current.type = 'password'
    setMode('hidden')
  }, [])
  useLayoutEffect(() => {
    hide()
    setError('')
    return () => {
      request.current?.abort()
      request.current = null
      if (loaded.current && field.current) field.current.value = ''
      loaded.current = false
    }
  }, [hide, busy, version, saved?.id, saved?.revision])
  useLayoutEffect(() => {
    if (mode === 'hidden') return
    const box = field.current.parentElement, doc = box.ownerDocument, view = doc.defaultView
    const outside = e => { if (!box.contains(e.target)) hide() }
    const timer = view.setTimeout(hide, 10000)
    view.addEventListener('blur', hide)
    view.addEventListener('pagehide', hide)
    doc.addEventListener('visibilitychange', hide)
    doc.addEventListener('pointerdown', outside, true)
    doc.addEventListener('focusin', outside, true)
    return () => {
      view.clearTimeout(timer)
      view.removeEventListener('blur', hide)
      view.removeEventListener('pagehide', hide)
      doc.removeEventListener('visibilitychange', hide)
      doc.removeEventListener('pointerdown', outside, true)
      doc.removeEventListener('focusin', outside, true)
    }
  }, [mode, hide])
  async function toggle() {
    const el = field.current
    if (mode !== 'hidden' || request.current) return hide()
    if (!el || el.matches(':disabled') || el.ownerDocument.hidden) return
    setError('')
    if (!saved || edited) { setMode('draft'); return }
    if (!el.ownerDocument.hasFocus()) return
    const current = feed.get()
    if (!current.unlocked || current.catalogVersion !== version || !referencedProfile(current.profiles, saved)) return setError('stale')
    const controller = request.current = new AbortController()
    setMode('loading')
    try {
      const value = await feed.act('revealPassword', { ...refOf(saved), version, expectedProtection: current.protection }, controller.signal)
      if (controller.signal.aborted || request.current !== controller) return
      const latest = feed.get()
      if (!latest.unlocked || latest.catalogVersion !== version || !referencedProfile(latest.profiles, saved) ||
          !el.isConnected || el.matches(':disabled') || el.value || el.ownerDocument.hidden || !el.ownerDocument.hasFocus()) return hide()
      if (typeof value !== 'string' || !value) fail('needSecret')
      loaded.current = true
      el.value = value
      setMode('stored')
      el.focus({ preventScroll: true })
      el.select()
    } catch (e) {
      if (!controller.signal.aborted) { setError(errCode(e)); hide() }
    } finally { if (request.current === controller) request.current = null }
  }
  function edit(el) {
    request.current?.abort()
    loaded.current = false
    el.dataset.edited = 'true'
    setEdited(true)
    if (mode === 'loading') setMode('hidden')
    if (error) setError('')
  }
  const masked = saved && !edited && mode !== 'stored'
  const action = t(mode === 'loading' ? 'cancel' : mode === 'hidden' ? 'showLoginPassword' : 'hideLoginPassword')
  return h(Fragment, null,
    h('div', { className: 'ss-passwordBox', 'data-stored': mode === 'stored',
      onBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) hide() },
      onKeyDown(e) {
        if (e.key === 'Escape' && mode !== 'hidden' && !e.nativeEvent.isComposing) {
          e.preventDefault(); e.stopPropagation(); hide()
        }
      } },
      password({ ...props, id, ref: field, name: 'credential', type: mode === 'draft' || mode === 'stored' ? 'text' : 'password',
        placeholder: masked ? '********' : saved ? t('promptOnSave') : props.placeholder,
        title: masked ? t('keepPassword') : undefined, autoCapitalize: 'none', autoCorrect: 'off',
        onKeyDown(e) {
          if (masked && !e.nativeEvent.isComposing && !e.currentTarget.value && ['Backspace', 'Delete'].includes(e.key)) {
            e.preventDefault(); edit(e.currentTarget)
          }
        },
        onInput: e => edit(e.currentTarget) }),
      h('button', { type: 'button', className: 'ss-btn ss-icon ss-eye', disabled: props.disabled || !!busy,
        'aria-label': action, title: action, 'aria-controls': id, 'aria-pressed': mode === 'stored' || mode === 'draft',
        'aria-busy': mode === 'loading', onClick: toggle }, icon(mode === 'loading' ? 'recent' : mode === 'hidden' ? 'eye' : 'eyeOff', 17))),
    error && alertBox(t(error)))
}

async function readKeyFile(controls, { suppliedPhrase = false, keepDraft = false } = {}) {
  const file = controls.keyFile?.files[0]
  if (!file && !controls.keyText?.value.trim()) fail('chooseKey')
  if (file?.size > 65536) fail('tooLarge')
  const passphrase = controls.credential ? (keepDraft ? controls.credential.value : takeCredential(controls)) : ''
  let privateKey
  try { privateKey = privateKeyInput(file ? await privateKeyFileText(file) : controls.keyText.value) } catch { fail('keyReadFailed') }
  if (new TextEncoder().encode(privateKey).length > 65536) fail('tooLarge')
  const kind = keyFileKind(privateKey)
  if (kind === 'invalid') fail('badKeyFile')
  if (kind === 'encrypted' && !passphrase && !suppliedPhrase) fail('keyEnterPhrase')
  return kind === 'encrypted' ? { privateKey, passphrase } : { privateKey }
}

// The menu value includes the revision. A refresh may invalidate a selection,
// never silently replace the key a user chose (even one with the same name).
const keyToken = ref => `${ref.id}:${ref.revision}`
const keyMarker = value => icon(value === 'replace' ? 'folderOpen' : value === 'clear' ? 'ssh' : 'key', 14)
const KeyPicker = React.memo(function KeyPicker({ t, keys, choice, original, onChange, login = false, temporary = false, unlink = false, locale }) {
  const { current, items, options } = React.useMemo(() => {
    const current = keyByRef(keys, boundKeyRef(original)) || (temporary && profileKeyInfo(original))
    const items = new Map(keys.filter(k => k !== current).map(k => [keyToken(k), k]))
    const options = [...(original ? ['keep'] : []), 'replace', ...items.keys(), ...(!login ? ['clear'] : [])]
    return { current, items, options }
  }, [keys, original, login, temporary])
  const selected = choice.mode === 'useKey' ? keyToken(choice.keyRef) : choice.mode
  const label = React.useCallback(value => {
    if (items.has(value)) return keyCaption(t, items.get(value))
    if (value === 'keep') return current ? keyCaption(t, current) : t('storedKey')
    if (value === 'replace') return t('keyImportFile')
    if (value === 'clear') return t(unlink ? 'keyUnlink' : 'unsaved')
    return t('keyChoose')
  }, [items, current, original, login, unlink, t, locale])
  const item = selected === 'keep' ? current : items.get(selected)
  return h(Fragment, null, h(Choice, { label: locale, keys: options, t: label, value: options.includes(selected) ? selected : 'choose',
    leading: keyMarker,
    onChange: value => onChange(items.has(value) ? { mode: 'useKey', keyRef: refOf(items.get(value)) } : { mode: value }) }),
    item && h(PublicKey, { t, item, key: keyToken(item), showType: !item.keyType, label: temporary ? t('keyDefault') : null }))
})

// A linked key is a concrete credential, not a menu of save operations. Keep
// the revision-aware chooser for a deliberate change or first-time selection.
const ProfileKey = React.memo(function ProfileKey(props) {
  const { t, keys, original, choice, onChange, busy } = props
  const [choosing, setChoosing] = useState(false)
  const root = useRef(null), moveFocus = useRef(false)
  const ref = choice.mode === 'keep' ? boundKeyRef(original) : choice.keyRef
  const current = keyByRef(keys, ref)
  function changePicker(next) {
    moveFocus.current = true
    setChoosing(next)
  }
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    root.current?.querySelector('button')?.focus({ preventScroll: true })
  })
  if (current && !choosing) return h('div', { ref: root, className: 'ss-field' }, h('span', null, t('loginKey')),
    h('div', { className: 'ss-keyLine ss-boundKey' }, icon('key', 16),
      h('div', { className: 'ss-keyMeta' }, keyHeading(t, current), h('small', null, keyStatus(t, current))),
      button(t('switchKey'), () => changePicker(true), 'ss-small ss-ghost ss-accent', busy)),
    h(PublicKey, { t, item: current, key: keyToken(current), busy }))
  return h('div', { ref: root, className: 'ss-field' },
    h(KeyPicker, { ...props, locale: t('loginKey'), onChange(next) { changePicker(false); onChange(next) } }),
    current && button(t('cancel'), () => changePicker(false), 'ss-text', busy))
})

function KeyFileFields({ t, job, replacing = false, login = false, temporary = false, phraseChoice, nameHint = '' }) {
  const [typing, setTyping] = useState(true)
  const [filename, setFilename] = useState('')
  const [customName, setCustomName] = useState(null)
  const [remember, setRemember] = useState(!temporary)
  const [kind, setKind] = useState('')
  const [info, setInfo] = useState(null)
  const source = useRef(null)
  const [problem, setProblem] = useState('')
  function resetKey(control) {
    job.setError('')
    const controls = control.closest('fieldset')?.elements || control.form.elements
    if (phraseChoice?.enabled) phraseChoice.change(false)
    if (controls.credential) controls.credential.value = ''
    if (controls.confirmKey) controls.confirmKey.checked = false
    if (controls.rememberPassphrase) controls.rememberPassphrase.checked = false
    setKind(''); setProblem(''); setInfo(null)
    control.setCustomValidity('')
  }
  function typeKey(e) {
    const control = e.currentTarget
    resetKey(control)
    const text = privateKeyInput(control.value)
    const detected = keyFileKind(text)
    const error = control.value.length > 65536 || new TextEncoder().encode(text).length > 65536 ? 'tooLarge' : detected === 'invalid' ? 'badKeyFile' : ''
    control.setCustomValidity(control.value && error ? t(error) : '')
    if (!error) { setKind(detected); setInfo({ ...keyDisplayInfo(text), keyKind: detected }) }
    else if (control.value && (error === 'tooLarge' || e.nativeEvent.inputType === 'insertFromPaste')) setProblem(error)
  }
  async function choose(e) {
    const control = e.currentTarget, file = control.files[0]
    resetKey(control)
    const name = Array.from(file?.name || '').filter(c => !keyNameUnsafe.test(c)).join('')
    setFilename(name.trim().slice(0, 64).replace(/[\uD800-\uDBFF]$/, '').trimEnd())
    if (!customName?.trim()) setCustomName(null)
    if (!file) return
    control.setCustomValidity(t('keyReading'))
    setKind('reading')
    let detected, error, details
    if (file.size > 65536) error = 'tooLarge'
    else {
      try {
        const text = privateKeyInput(await privateKeyFileText(file))
        detected = keyFileKind(text)
        details = { ...keyDisplayInfo(text), keyKind: detected }
      } catch { error = 'keyReadFailed' }
      if (detected === 'invalid') error = 'badKeyFile'
    }
    if (!control.isConnected || control.files[0] !== file) return
    control.setCustomValidity(error ? t(error) : '')
    setProblem(error || '')
    setKind(error ? '' : detected)
    if (!error) setInfo(details)
  }
  return h(Fragment, null,
    h('div', { className: 'ss-field' },
      bar(h('span', null, t(replacing ? 'keyNewMaterial' : 'keyMaterial')), row(...[true, false].map(text => h('button', { key: String(text), type: 'button',
        className: 'ss-btn ss-small ss-filter', 'aria-pressed': typing === text, onClick(e) {
          if (typing === text) return
          resetKey(e.currentTarget); setFilename(''); setTyping(text)
        } }, t(text ? 'keyTypeText' : 'keyFromFile'))))),
      typing ? h('textarea', { ref: source, className: 'ss-control ss-keyText', name: 'keyText', rows: 4, dir: 'ltr', required: true,
        spellCheck: false, autoComplete: 'off', autoCapitalize: 'none', autoCorrect: 'off', 'aria-label': t('keyMaterial'),
        placeholder: t('keyTextHint'), 'data-first': !replacing ? '' : undefined, onInput: typeKey,
        onBlur: e => { if (e.target.value && !e.target.validity.valid) setProblem(problem || 'badKeyFile') } }) :
        input({ ref: source, type: 'file', name: 'keyFile', required: true, onChange: choose, 'aria-label': t('keyLabel'),
          'aria-invalid': !!problem, 'data-first': !replacing ? '' : undefined })),
    problem ? alertBox(t(problem)) : kind === 'reading' ? progress(t('keyReading')) :
      kind === 'plain' ? h('small', { role: 'status' }, t('keyNoPhrase')) : !kind && hint(t('keyHint')),
    info && h(PublicKey, { t, key: phraseChoice?.enabled ? 'xshell' : 'manual', item: info, showType: true, afterImport: !!phraseChoice?.enabled,
      readDraft: !phraseChoice?.enabled && (() => readKeyFile(source.current.closest('fieldset').elements, { keepDraft: true })) }),
    login && !temporary && checkbox(t('keyRememberFile'), { name: 'remember', checked: remember,
      onChange: e => setRemember(e.currentTarget.checked) }),
    !replacing && remember && field(t('keyName'), input({ name: 'keyName', value: customName ?? (filename || nameHint || info?.keyType || ''),
      required: true, maxLength: 64, placeholder: t(typing ? 'keyName' : 'keyNameHint'), onChange: e => setCustomName(e.currentTarget.value) })),
    kind === 'encrypted' && h(Fragment, null,
      phraseChoice && checkbox(t('importXshellPhrase'), { checked: phraseChoice.enabled, onChange: e => phraseChoice.change(e.currentTarget.checked) }),
      !phraseChoice?.enabled && field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', required: true, placeholder: t('keyEnterPhrase'),
        onInput: () => { if (job.error === 'badKey') job.setError('') } })),
      remember && checkbox(t('rememberPhrase'), { name: 'rememberPassphrase', defaultChecked: false })))
}

function KeyLinks({ t, profiles }) {
  return h('ul', { className: 'ss-keyLinks', 'aria-label': t('keyLinks') }, profiles.map(p =>
    h('li', { key: p.id }, icon('server', 14), h('span', { dir: 'auto' }, p.folder ? `${p.folder} / ${p.name}` : p.name), code(endpoint(p)))))
}

const KeyRow = React.memo(function KeyRow({ t, item, profiles, busy, edit, remove }) {
  const [open, setOpen] = useState(false)
  const used = item.uses > 0
  const count = t('keyUses', { n: item.uses })
  const removeHint = t(used ? 'keyInUse' : 'keyRemove')
  return h('li', { className: 'ss-keyRow' },
    h('div', { className: 'ss-keyLine' }, icon('key'),
      h('div', { className: 'ss-keyMeta' }, keyHeading(t, item), h('small', null, keyStatus(t, item))),
      used ? h('button', { className: 'ss-btn ss-text ss-accent ss-keyCount', type: 'button', 'aria-expanded': open,
        'aria-label': `${item.name} · ${count}`, onClick: () => setOpen(!open), disabled: busy }, count, icon(open ? 'down' : 'step', 13)) :
        h('small', { className: 'ss-keyCount' }, count),
      ib('edit', `${t('keyEdit')} · ${item.name}`, () => edit(item), busy),
      h('span', { title: removeHint }, ib('bin', `${removeHint} · ${item.name}`, () => remove(item), used || busy))),
    h(PublicKey, { t, item, key: keyToken(item), busy }),
    used && open && h(Fragment, null, h(KeyLinks, { t, profiles }), hint(t('keyInUse'))))
})

function KeyList({ t, keys, profiles, query, setQuery, busy, edit, remove, openDataDir }) {
  const editKey = useViewEvent(edit), removeKey = useViewEvent(remove)
  const locale = t('sshKeys')
  const rows = React.useMemo(() => {
    const links = new Map()
    for (const p of profiles) if (p.keyId) {
      if (!links.has(p.keyId)) links.set(p.keyId, [])
      links.get(p.keyId).push(p)
    }
    const normalize = value => value.normalize('NFC').toLowerCase()
    return keys.map(item => {
      const linked = links.get(item.id) || []
      return { item, linked, terms: [normalize(item.name), normalize(item.keyType || ''), ...linked.map(p => normalize(`${p.folder} ${p.name} ${endpoint(p)}`))] }
    })
  }, [profiles, keys])
  const needle = query.trim().normalize('NFC').toLowerCase()
  const visible = needle ? rows.filter(row => row.terms.some(term => term.includes(needle))) : rows
  return h('div', { className: 'ss-stack ss-keyManager' }, hint(t('keyIntro')),
    bar(button(withIcon('folderOpen', t('openDataDir')), openDataDir, 'ss-small', busy),
      button(withIcon('plus', t('keyNew')), () => edit(), 'ss-primary', busy)),
    keys.length > 0 && h('label', { className: 'ss-search' }, icon('search', 15),
      input({ type: 'search', 'aria-label': t('keySearch'), placeholder: t('keySearch'), value: query, disabled: busy,
        'data-first': '', onChange: e => setQuery(e.currentTarget.value) })),
    visible.length ? h('ul', { className: 'ss-keyList', 'aria-label': locale },
      visible.map(({ item, linked }) => h(KeyRow, { key: keyToken(item), t, locale, item, profiles: linked, busy,
        edit: editKey, remove: removeKey }))) :
      h('div', { className: 'ss-noMatch' }, icon('key', 25), hint(t(keys.length ? 'keyNoMatch' : 'keyEmpty'))))
}

function KeyManager({ t, state, feed, job, dialog, show, setNotice, openDataDir }) {
  const { p: item, version, type } = dialog
  const keys = state.keys || []
  const [query, setQuery] = useState(dialog.query || '')
  const [mode, setMode] = useState(item ? 'keyKeep' : 'keyReplace')
  const busy = !!job.busy
  const back = () => show('sshKeys', null, { query })
  if (type === 'sshKeys') return h(KeyList, { t, keys, profiles: state.profiles, query, setQuery, busy, openDataDir,
    edit: k => show(k ? 'keyEdit' : 'keyNew', k, { query }), remove: k => show('keyRemove', k, { query }) })

  const remove = type === 'keyRemove'
  const stale = item && (state.catalogVersion !== version || !keyByRef(keys, item))
  const replace = mode === 'keyReplace'
  const shared = item?.uses > 0
  const disabled = busy || stale || (remove && shared)
  const profiles = item && state.profiles.filter(p => p.keyId === item.id)
  function submitKey(e) {
    e.preventDefault()
    if (disabled) return
    const controls = e.currentTarget.elements
    job.run('working', async signal => {
      const args = { ...(item && { ...refOf(item), version }), expectedProtection: state.protection }
      if (!remove) {
        args.name = readKeyName(controls)
        if (replace) {
          if (shared && !controls.confirmKey.checked) fail('keyConfirmRequired')
          args.rememberPassphrase = controls.rememberPassphrase?.checked === true
          args.secret = await readKeyFile(controls)
        } else if (mode === 'passOnly') {
          args.passphrase = takeCredential(controls)
          if (!args.passphrase) fail('keyEnterPhrase')
        } else if (mode === 'keyForgetPhrase') args.passphrase = ''
      }
      if (signal.aborted) return
      const result = await feed.act(remove ? 'keyRemove' : 'keySave', args, signal)
      if (signal.aborted) return
      const saved = result.keys?.find(k => k.id === result.selectedKey)
      // The first save may remount the modal as protection switches to device.
      // Navigate and report the returned name through the parent, not this draft.
      show('sshKeys', null, { query: remove ? query : '' })
      setNotice([t(remove ? 'keyRemoved' : result.reusedKey ? 'keyReused' : 'keySaved'), saved?.name, saved?.keyType].filter(Boolean).join(' · '))
    })
  }
  return h('form', { className: 'ss-keyManager', onSubmit: submitKey, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: busy },
      stale && alertBox(t('stale')),
      item && !stale && h(PublicKey, { t, item: keyByRef(keys, item), showType: true, busy, label: t('keyCurrent') }),
      remove ? stack(title(item.name), hint(t(shared ? 'keyInUse' : 'keyRemoveHint'))) : h(Fragment, null,
        item && field(t('keyName'), input({ name: 'keyName', defaultValue: item.name, maxLength: 64, required: true, 'data-first': '' })),
        item && field(`${t('key')} · ${keyStatus(t, item)}`, select(['keyKeep', ...(item.encrypted ? ['passOnly'] : []),
          ...(item.hasPassphrase ? ['keyForgetPhrase'] : []), 'keyReplace'], t, mode, next => { job.setError(''); setMode(next) })),
        replace && h(KeyFileFields, { t, job, replacing: !!item }),
        mode === 'passOnly' && field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', required: true, placeholder: t('keyEnterPhrase') })),
        mode === 'keyForgetPhrase' && hint(t('keyForgetHint')),
        shared && h(Fragment, null,
          hint(t('keyUses', { n: item.uses })), h(KeyLinks, { t, profiles }),
          replace ? checkbox(t('keyConfirmReplace', { n: item.uses }), { name: 'confirmKey', required: true }) :
            mode !== 'keyKeep' && hint(t('keySharedPhrase'), 'ss-warn'))),
      h('div', { className: 'ss-row ss-submitTools' }, button(t('cancel'), back, 'ss-ghost', busy),
        remove ? h('button', { className: 'ss-btn ss-danger', type: 'submit', disabled }, t('delete')) : submit(t('save'), disabled))))
}

function SshSettings({ t, state, busy, save, openDataDir }) {
  const [seconds, setSeconds] = useState(state.timeoutSec ?? DEFAULT_TIMEOUT_SEC)
  const [autoReconnect, setAutoReconnect] = useState(state.autoReconnect !== false)
  const help = React.useId()
  return h('form', { className: 'ss-stack', onSubmit(e) { e.preventDefault(); save({ timeoutSec: Number(seconds), autoReconnect }) } },
    field(t('timeout'), input({ type: 'number', min: 1, max: 300, step: 1, required: true, inputMode: 'numeric',
      disabled: busy, value: seconds, 'data-first': '', onChange: e => setSeconds(e.currentTarget.value) })),
    hint(t('timeoutHint')),
    checkbox(t('autoReconnect'), { checked: autoReconnect, disabled: busy, 'aria-describedby': help,
      onChange: e => setAutoReconnect(e.currentTarget.checked) }),
    h('p', { id: help, className: 'ss-hint' }, t('reconnectHint')),
    bar(button(t('resetTimeout'), () => { setSeconds(DEFAULT_TIMEOUT_SEC); setAutoReconnect(true) }, 'ss-text', busy), submit(t('save'), busy)),
    h('div', { className: 'ss-settings' },
      button(withIcon('folderOpen', t('openDataDir')), openDataDir, 'ss-small ss-ghost ss-accent', busy)))
}

// Keep the folder available when the storage document is unavailable or the
// vault is locked. Never reuse a notice containing a previously visible name.
function LockedDataFolder({ t, feed }) {
  const job = useJob()
  const [opened, setOpened] = useState(false)
  function open() {
    setOpened(false)
    job.run('working', async signal => {
      await feed.act('openDataDir', {}, signal)
      if (!signal.aborted) setOpened(true)
    })
  }
  return h('div', { className: 'ss-stack ss-settings' },
    button(withIcon('folderOpen', t('openDataDir')), open, 'ss-small ss-ghost ss-accent', !!job.busy),
    job.busy && progress(t('working')), alertBox(job.error && t(job.error)),
    opened && h('small', { role: 'status' }, t('dataDirOpened')))
}

function OrganizeProfile({ t, state, busy, source, folder, copy, save }) {
  const [to, setTo] = useState(folder)
  const [editedName, setEditedName] = useState(null)
  const [login, setLogin] = useState(false)
  const destinations = React.useMemo(() => ['', ...state.folders], [state.folders])
  const unfiled = t('ungrouped')
  const folderLabel = React.useCallback(key => key || unfiled, [unfiled])
  const name = editedName ?? profileCopyName(state.profiles, source, to, t('copySuffix'))
  const current = (!to || state.folders.includes(to)) && referencedProfile(state.profiles, source)
  return h('form', { className: 'ss-stack', onSubmit(e) {
    e.preventDefault()
    if (!current || busy || (!copy && source.folder === to)) return
    save({ ...refOf(source), to, ...(copy ? { name, includeCredentials: login } : {}) })
  } },
  row(icon('server'), title(source.name), code(endpoint(source))),
  current?.keyId && h(PublicKey, { t, item: profileKeyInfo(current), showType: true, busy, label: t('keySource') }),
  copy && field(t('name'), input({ value: name, maxLength: 64, required: true, 'data-first': '', disabled: busy,
    onChange: e => setEditedName(e.currentTarget.value) })),
  h('fieldset', { disabled: busy }, field(t('destination'), select(destinations, folderLabel, to, setTo))),
  copy && (source.saved || source.network?.proxyAuth) && checkbox(t('copyLogin'), { checked: login,
    disabled: busy, onChange: e => setLogin(e.currentTarget.checked) }),
  copy && hint(t('copyHint')),
  !current && alertBox(t('stale')),
  submit(t(copy ? 'pasteProfile' : 'moveProfile'), busy || !current || (copy ? !name.trim() : source.folder === to)))
}

// Store only a revision-bound reference in this mounted manager. The native
// drag payload has no host, credential, profile ID or even a plain-text flavor.
function useOrganization({ state, a, view, t }) {
  const [reference, setReference] = useState(null)
  const [hover, setHover] = useState(null)
  const drag = useRef(null), expand = useRef(null)
  const copied = referencedProfile(state.profiles, reference)
  const enabled = state.unlocked && !a.dialog && !a.busy
  function clearDrag() {
    clearTimeout(expand.current)
    drag.current = null
    setHover(null)
  }
  useEffect(() => () => clearTimeout(expand.current), [])
  useEffect(() => {
    if (!enabled) clearDrag()
    if (!copied || !state.unlocked) setReference(null)
  }, [enabled, copied, state.unlocked])
  function copy(p) {
    setReference(refOf(p))
    a.dismiss()
  }
  function paste(folder) {
    if (copied && enabled) a.show('pasteProfile', copied, { folder: folder ?? (view.section === 'ungrouped' ? '' : copied.folder) })
  }
  function shortcuts(e, source, folder) {
    if (!enabled || e.defaultPrevented || e.repeat || e.nativeEvent.isComposing) return
    if (e.key === 'Escape') { setReference(null); return }
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return
    const key = e.key.toLowerCase()
    if (key === 'c' && source && !e.currentTarget.ownerDocument.getSelection()?.toString()) {
      e.preventDefault(); e.stopPropagation(); copy(source)
    } else if (key === 'v' && copied) {
      e.preventDefault(); e.stopPropagation(); paste(folder)
    }
  }
  function sourceProps(p) {
    return { draggable: enabled && state.folders.length > 0, onKeyDown: e => shortcuts(e, p, p.folder),
      onDragStart(e) {
        if (!enabled || !e.dataTransfer) { e.preventDefault(); return }
        e.stopPropagation()
        e.dataTransfer.clearData()
        e.dataTransfer.setData('application/x-dsh-ssh-profile', 'move')
        e.dataTransfer.effectAllowed = 'move'
        drag.current = { ...refOf(p), folder: p.folder, version: state.catalogVersion }
      },
      onDragEnd(e) { e.stopPropagation(); clearDrag() } }
  }
  function dropProps(folder) {
    const accept = e => enabled && drag.current && drag.current.folder !== folder &&
      e.dataTransfer?.types.includes('application/x-dsh-ssh-profile')
    return { 'data-drop': hover === folder || undefined,
      onDragOver(e) {
        if (!accept(e)) return
        e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move'
        if (hover === folder) return
        clearTimeout(expand.current)
        setHover(folder)
        if (view.folded.has(folder)) expand.current = setTimeout(() => {
          if (drag.current) view.setFolded(old => { const next = new Set(old); next.delete(folder); return next })
        }, 550)
      },
      onDragLeave(e) {
        if (e.currentTarget.contains(e.relatedTarget) || hover !== folder) return
        clearTimeout(expand.current); setHover(null)
      },
      onDrop(e) {
        if (!accept(e)) return
        e.preventDefault(); e.stopPropagation()
        const { id, revision, version } = drag.current
        clearDrag()
        a.organize('move', { id, revision, version, to: folder })
      } }
  }
  const clipboard = copied && h('div', { className: 'ss-clipboard ss-row', role: 'status' },
    icon('copy', 14), h('span', { title: copied.name }, `${t('copyReady')} · ${copied.name}`),
    button(withIcon('paste', t('pasteProfile'), 14), () => paste(), 'ss-small ss-ghost ss-accent', a.busy),
    ib('close', t('clearCopy'), () => setReference(null), a.busy))
  return { copy, copied, paste, clipboard, shortcuts, sourceProps, dropProps }
}

Object.assign(words, {
  proxyDirect: ['直连', 'Direct'], proxySystem: ['系统', 'System'], proxyManual: ['手动', 'Manual'], socks4: ['SOCKS4', 'SOCKS4'],
  proxyLoginToggle: ['使用账号密码', 'Use login'],
  proxyHostOnly: ['请输入 http、https、socks4 或 socks5 地址，如 socks5://127.0.0.1:7890。账号密码请单独填写。', 'Use http, https, socks4 or socks5, e.g. socks5://127.0.0.1:7890. Enter credentials separately.'],
  proxySaved: ['已存代理凭据', 'Saved proxy login'], proxyKeep: ['保留', 'Keep'],
  proxyReplace: ['更换', 'Replace'], proxyClear: ['清除', 'Remove'],
  pfForward: ['转发端口', 'Forward a port'], pfAddress: ['本地地址', 'Local address'],
  pfRemote: ['远端', 'Remote'], pfLocal: ['本地', 'Local'], pfAssigned: ['自动分配', 'Auto-assign'],
  pfStatus: ['状态', 'Status'], pfMode: ['类型', 'Type'], pfActions: ['操作', 'Actions'],
  pfCopy: ['复制本地地址 {address}', 'Copy local address {address}'],
  pfLocalRange: ['请填 0 自动分配，或使用 1024–65535。', 'Enter 0 for automatic assignment, or use 1024–65535.'],
  pfDuplicate: ['此本地端口已被另一条规则使用。', 'Another rule uses this local port.'],
  pfAutoNext: ['保存后，此规则将在下次连接时自动开启。', 'After saving, this rule will start on the next connection.'],
  pfManualHint: ['此规则尚未自动开启。修改并保存后将在连接时开启。', 'Edit and save this manual rule to start it on connect.'], pfRemove: ['移除', 'Remove'],
  pfRule: ['转发规则 {n}', 'Forwarding rule {n}'], pfRemoveRule: ['移除第 {n} 条规则', 'Remove rule {n}'],
})
Object.assign(glyphs, {
  pfStart: 'M6 4 20 12 6 20Z', pfStop: 'M5 5h14v14H5Z', pfDone: 'M4 12.5 9 18 20 6',
  pfWarn: 'M12 3 22 20H2L12 3ZM12 9v4m0 3v.4',
})

Object.assign(words, {
  importProfiles: ['导入会话', 'Import profiles'], importPaste: ['粘贴导入', 'Paste'], importFiles: ['从文件导入', 'Import files'],
  importText: ['粘贴连接信息、单把私钥或加密备份', 'Paste connections, one private key or an encrypted backup'],
  importPasteHint: ['每行一条 SSH 连接，也可以粘贴客户端配置、表格或 DSH 备份 JSON。', 'One SSH connection per line, a client configuration, spreadsheet rows or a DSH backup JSON.'],
  importFilesHint: ['支持多选。Xshell (.xsh / .xts)、OpenSSH config、PuTTY (.reg)、WinSCP / SecureCRT (.ini)、MobaXterm、FinalShell、CSV、TSV、JSON 或 DSH 加密备份。', 'Select one or more files: Xshell (.xsh / .xts), OpenSSH config, PuTTY (.reg), WinSCP / SecureCRT (.ini), MobaXterm, FinalShell, CSV, TSV, JSON or a DSH encrypted backup.'],
  importExamples: ['ssh -p 2222 dev@web.example.com\nops@db.example.com:22\nssh://dev@[2001:db8::1]:22', 'ssh -p 2222 dev@web.example.com\nops@db.example.com:22\nssh://dev@[2001:db8::1]:22'],
  importHelp: ['支持哪些格式？', 'Supported formats'],
  importHelpFormats: ['SSH 命令支持 -p、-l、-i；表格可带中英文表头，无表头用 主机,端口,用户名[,密码]。JSON 支持单个对象或数组。', 'SSH commands accept -p, -l and -i. Tables accept English or Chinese headers, or host,port,username[,password]. JSON accepts one object or an array.'],
  importHelpXshell: ['Xshell：选择 .xsh 或「文件 → 导出」的 .xts。迁移受保护的密码需原 Xshell 主密码；私钥文件须另选或粘贴。', 'Xshell: choose .xsh or export .xts via File → Export. Protected passwords require the original Xshell master password. Select or paste private keys separately.'],
  importLocal: ['只在本机预览，不会自动连接。粘贴内容可见，请勿把凭据发到聊天。', 'Local preview only. No automatic connections. Pasted text is visible; keep secrets out of chat.'],
  importReview: ['预览导入', 'Preview import'], importBack: ['重新选择', 'Back to source'],
  importFolder: ['导入到文件夹', 'Destination folder'], importKeepFolder: ['保留原分组', 'Keep original folders'],
  importFallback: ['补全缺失的用户名', 'Fill missing usernames'], importMissingUser: ['请在上方补全用户名。', 'Enter a missing username above.'],
  importInclude: ['同时导入来源中的登录密码和内嵌私钥', 'Include login passwords and embedded keys from the source'],
  importVerify: ['请核对每个地址和账号。不会覆盖已有会话，也不导入代理、转发或主机信任。', 'Verify every host and user. Existing profiles are not overwritten. Proxies, forwards and host trust are not imported.'],
  importSelectAll: ['全选可导入项', 'Select all available'], importSummary: ['已选 {count} / {total} · 不可导入 {skipped}', '{count} of {total} selected · {skipped} unavailable'],
  importLine: ['第 {n} 行', 'Row {n}'], importConfirm: ['导入 {n} 条会话', 'Import selected ({n})'],
  importProtected: ['来源密码需重新输入', 'Re-enter the source password'], importXshellProtected: ['含 Xshell 受保护凭据', 'Protected Xshell login'],
  importHasPassword: ['含登录密码', 'Includes a password'], importHasKey: ['含私钥', 'Includes a key'],
  importAskPassword: ['密码 · 连接时输入', 'Password · prompt at login'], importAskKey: ['私钥 · 连接时提供', 'Key · prompt at login'],
  importEnterPassword: ['填写登录密码', 'Enter login password'], importAttachKey: ['粘贴或选择私钥', 'Paste or select a key'],
  importFromPassword: ['导入来源密码', 'Use source password'], importFromKey: ['导入内嵌私钥', 'Use embedded key'],
  importKeepPhrase: ['留空使用来源中的私钥密码', 'Blank uses the supplied passphrase'],
  importXshellPhrase: ['用 Xshell 主密码解锁来源中的私钥密码', 'Unlock the saved key passphrase using the Xshell master password'],
  importPhraseHint: ['如需原私钥密码，请选择「粘贴或选择私钥」并提供加密私钥。', 'To use its passphrase, choose “Paste or select a key” and supply the encrypted key.'],
  importSecrets: ['将加密保存：登录密码 {passwords} 份，私钥 {keys} 份。', 'Will encrypt and save {passwords} login passwords and {keys} private keys.'],
  importFirstProtection: ['首次导入默认使用系统账号保护。如需独立主密码，请先在「保护设置」中设置。', 'First import uses system protection. To use a separate master password, set one under Protection first.'],
  importDevice: ['保存到由系统账号保护的加密库。', 'Saved in the vault protected by your system account.'],
  importMaster: ['保存到由 DSH SSH 主密码保护的加密库。', 'Saved in the vault protected by your DSH SSH master password.'],
  importXshellMaster: ['原 Xshell 主密码', 'Original Xshell master password'],
  importMasterHint: ['仅用于本次导入，不会保存。不是 DSH 主密码。未启用主密码的设备绑定凭据请改为手动填写。', 'Used once, never stored. Not your DSH master password. Re-enter device-bound logins manually.'],
  importUnlock: ['无法解锁 Xshell 凭据，本批未导入。请检查主密码和文件格式，或改为连接时输入。', 'Could not unlock Xshell credentials. Nothing imported. Check the master password and format, or choose to prompt at login.'],
  importRowError: ['请检查或取消勾选此项，本批未导入。', 'Check or deselect this row. Nothing was imported.'],
  importDuplicate: ['已存在，不覆盖。', 'Already saved. Will not overwrite.'],
  importRepeated: ['本批有重复会话，勾选此项可替换本批选择。', 'Repeated in this batch. Select this row instead.'],
  importName: ['名称不能超过 64 个字符或含控制字符。', 'Use up to 64 characters with no control characters.'],
  importProtocol: ['不是支持的 SSH 会话。', 'Not a supported SSH profile.'], importFormat: ['无法识别，请检查格式。', 'Unrecognized format. Check the source.'],
  importEmpty: ['未找到可导入的会话。', 'No profiles found.'], importRead: ['文件读取失败，请重新选择。', 'Cannot read the file. Select it again.'],
  importEncoding: ['无法识别编码，请改用 UTF-8 或 UTF-16。', 'Unknown encoding. Try UTF-8 or UTF-16.'],
  importArchive: ['无法读取 Xshell 包。请检查文件是否损坏或 ZIP 是否加密，也可直接选择 .xsh。', 'Cannot read Xshell archive. Check for damage or ZIP encryption, or select .xsh files directly.'],
  importLimit: ['一次最多 200 条会话，文件和解压内容各不超过 8 MiB。请分批导入。', 'Import up to 200 profiles at a time. Files and extracted content must each total at most 8 MiB.'],
  importKeyLimit: ['一次最多验证 16 份新私钥，请分批导入或选择已有凭证。', 'Verify up to 16 new keys per batch, or select a saved key.'],
  importBackupAlone: ['请单独导入 DSH 加密备份。', 'Import a DSH backup by itself.'],
  importKeyOnly: ['单独的私钥请在「SSH 凭证」添加，或在会话预览中关联。', 'Add standalone keys under SSH keys, or attach one during profile preview.'],
  importStale: ['预览后会话库已变更，请返回重新预览。', 'The library changed. Go back and preview again.'],
})

// The original files/text and all manually entered passwords stay in native
// form controls. Only the selected rows leave the browser, on confirmation.
async function readImportForm(controls) {
  if (controls.pasted) return parseImportSources([{ text: controls.pasted.value }])
  const files = controls.sources.files
  if (files.length === 1 && files[0].size <= 65536 && !/\.(?:xts|zip)$/i.test(files[0].name)) {
    let text
    try { text = await privateKeyFileText(files[0]) } catch { /* legacy text encodings use the normal reader */ }
    if (text && privateKeyInput(text)) return parseImportSources([{ text, name: files[0].name }])
  }
  // Preserve the larger 12 MiB limit of portable DSH backups.
  if (files.length === 1 && /\.json$/i.test(files[0].name) && files[0].size > 8 * 1024 * 1024) {
    if (files[0].size > 12 * 1024 * 1024) fail('vaultTooLarge')
    let text
    try { text = await files[0].text() } catch { fail('importRead') }
    return parseImportSources([{ text }])
  }
  return parseImportSources(await readImportFiles(files))
}

function ImportLogin({ t, job, item, choice, change, saved, include, mode, labelledBy }) {
  const choices = ['importAskPassword', 'importAskKey', 'importEnterPassword', 'importAttachKey']
  if (include && item.login) choices.unshift('importFromPassword')
  if (include && item.keyKind) choices.unshift('importFromKey')
  const label = id => saved.has(id) ? keyCaption(t, saved.get(id)) : id.includes(':') ? t('stale') : t(id)
  const nameHint = (item.keyHint || item.name).replace(/[\\/]/g, '-').slice(0, 64).toWellFormed()
  return h('fieldset', { className: 'ss-stack ss-importLogin', name: `login${item.index}`, 'aria-labelledby': labelledBy },
    field(t('auth'), select([...choices, ...saved.keys()], label, mode, id =>
      change({ mode: id, ...(saved.has(id) && { keyRef: refOf(saved.get(id)) }) }))),
    saved.has(mode) && h(PublicKey, { t, item: saved.get(mode), key: mode, showType: !saved.get(mode).keyType }),
    mode === 'importEnterPassword' && field(t('loginPassword'), password({ name: 'loginPassword', required: true })),
    mode === 'importAttachKey' && h(KeyFileFields, { t, job, nameHint,
      phraseChoice: item.phrase === 'xshell' && { enabled: !!choice?.usePhrase, change: usePhrase => change({ mode, usePhrase }) } }),
    mode === 'importFromKey' && h(Fragment, null,
      field(t('keyName'), input({ name: 'keyName', required: true, maxLength: 64, defaultValue: nameHint })),
      item.keyKind === 'encrypted' && h(Fragment, null,
        field(t('passphrase'), password({ name: 'credential', required: !item.phrase,
          placeholder: t(item.phrase ? 'importKeepPhrase' : 'keyEnterPhrase') })),
        checkbox(t('rememberPhrase'), { name: 'rememberPassphrase' }))))
}

function ImportList({ t, state, job, rows, chosen, include, choices, setChoices, excluded, setExcluded, setPreferred, failed, readSourceKey }) {
  const baseId = React.useId()
  const problem = useRef(null)
  useLayoutEffect(() => {
    if (job.error && !job.busy) problem.current?.scrollIntoView({ block: 'nearest' })
  }, [job.error, job.busy, failed])
  const available = rows.filter(r => !r.error && !r.repeated)
  const all = chosen.length === available.length
  const selected = new Set(chosen.map(r => r.index))
  const repeated = new Set(rows.filter(r => r.repeated).map(r => r.id))
  const saved = React.useMemo(() => new Map((state.keys || []).map(key => [keyToken(key), key])), [state.keys])
  return h(Fragment, null,
    bar(checkbox(t('importSelectAll'), { disabled: !available.length, checked: all && !!available.length,
      onChange: () => {
        setExcluded(all ? new Set(rows.map(r => r.index)) : new Set())
        if (all) setChoices({})
      } }),
      h('small', { role: 'status' }, t('importSummary', { count: chosen.length, total: rows.length, skipped: rows.length - available.length }))),
    h('ul', { className: 'ss-importRows', 'aria-label': t('importReview') }, rows.map(item => {
      const { index, error, profile, source, file, line, keyHint } = item
      const active = selected.has(index), labelId = `${baseId}-${index}`
      const choice = choices[index], mode = importMode(item, choice, include)
      const useSource = active && mode === 'importFromKey'
      const origin = [source, file, line && t('importLine', { n: line })].filter(Boolean).join(' · ')
      const target = profile ? endpoint(profile) : item.host
      const credentials = [keyHint && `${t('keySourceName')}: ${keyHint}`, item.protectedLogin && t('importProtected'),
        (item.login === 'xshell' || item.phrase === 'xshell') && t('importXshellProtected'),
        item.login === 'plain' && t('importHasPassword'), item.keyKind && t('importHasKey')].filter(Boolean)
      const rejected = active && job.error && failed === index
      return h('li', { key: index, className: 'ss-importRow', 'data-selected': active, ref: rejected ? problem : null },
        h('div', { className: 'ss-importSource' }, h('label', { className: 'ss-check' }, h('input', { type: 'checkbox', checked: active, disabled: !!error, onChange() {
          const next = new Set(excluded)
          if (active) next.add(index); else next.delete(index)
          setExcluded(next)
          if (!active && repeated.has(item.id)) setPreferred(old => new Map(old).set(item.id, index))
          const previous = chosen.find(r => r.id === item.id)
          if (previous) setChoices(old => ({ ...old, [previous.index]: undefined }))
        } }), h('span', { className: 'ss-importDetail', id: labelId },
          item.name && h('strong', { dir: 'auto' }, [profile?.folder || item.folder, item.name].filter(Boolean).join(' / ')),
          target && code(target), h('small', null, origin),
          rejected && h('small', { className: 'ss-bad' }, t('importRowError')),
          error ? h('small', { className: 'ss-warn' }, t(error)) : !!credentials.length && h('small', null, credentials.join(' · ')),
          active && item.phrase === 'xshell' && mode !== 'importAttachKey' && h('small', null, t('importPhraseHint')),
          !error && !active && repeated.has(item.id) && h('small', null, t('importRepeated')))),
          item.keyKind && h(PublicKey, { t, key: useSource ? 'selected-source' : 'unused-source', item, showType: true,
            readDraft: useSource && (() => readSourceKey(item)), label: t(useSource ? 'keySource' : 'keySourceUnused') })),
        active && h(ImportLogin, { key: profile.username, labelledBy: labelId, t, job, item, saved, include, choice, mode,
          change(next) { job.setError(''); setChoices(old => ({ ...old, [index]: next })) } }))
    })))
}

function ImportProfiles({ t, state, feed, job, notice, paste }) {
  const [preview, setPreview] = useState(null)
  const [fallback, setFallback] = useState(''), [prefix, setPrefix] = useState('')
  const [excluded, setExcluded] = useState(new Set()), [choices, setChoices] = useState({})
  const [preferred, setPreferred] = useState(new Map())
  const [failed, setFailed] = useState(null)
  const [include, setInclude] = useState(false)
  const form = useRef(null)
  const rows = React.useMemo(() => importRows(preview?.rows || [], state.profiles, fallback, prefix),
    [preview, state.profiles, fallback, prefix])
  const chosen = selectedImportRows(rows, excluded, preferred)
  const mode = r => importMode(r, choices[r.index], include)
  const useMaster = chosen.some(r => needsXshellMaster(r, mode(r), choices[r.index]))
  const newKeys = chosen.filter(r => ['importFromKey', 'importAttachKey'].includes(mode(r))).length
  const passwords = chosen.filter(r => ['importFromPassword', 'importEnterPassword'].includes(mode(r))).length
  const manyKeys = newKeys > IMPORT_KEY_LIMIT
  const full = chosen.length + state.profiles.length > 200
  const stale = preview && preview.version !== state.catalogVersion
  const blocked = stale || (!preview?.backup && !preview?.key && (manyKeys || full || !chosen.length))
  function back() {
    setPreview(null); setChoices({}); setInclude(false); setExcluded(new Set()); setPreferred(new Map()); job.setError('')
  }
  useLayoutEffect(() => {
    const node = form.current
    node.querySelector(preview ? '[data-review]' : '[data-first]')?.focus({ preventScroll: true })
    node.closest('dialog')?.scrollTo(0, 0)
  }, [preview])
  async function readSourceKey(item) {
    const controls = form.current.elements
    const { entries } = await readImportForm(controls)
    const entry = entries?.[item.index]
    if (!entry?.privateKey || JSON.stringify(entry.meta) !== JSON.stringify(preview.rows[item.index])) fail('stale')
    const passphrase = controls.namedItem(`login${item.index}`)?.elements.credential?.value || entry.passphrase
    if (item.keyKind === 'encrypted' && !passphrase) fail('keyEnterPhrase')
    return { privateKey: entry.privateKey, passphrase }
  }
  async function readStandalone() {
    const controls = form.current.elements
    const { key, privateKey } = await readImportForm(controls)
    if (!key || JSON.stringify(key) !== JSON.stringify(preview.key)) fail('stale')
    const passphrase = controls.credential?.value
    if (key.keyKind === 'encrypted' && !passphrase) fail('keyEnterPhrase')
    return { privateKey, passphrase }
  }
  function submitImport(e) {
    e.preventDefault()
    if (preview && blocked) return
    const controls = e.currentTarget.elements
    job.run('working', async signal => {
      setFailed(null)
      if (preview?.key) {
        const secret = await readStandalone()
        if (signal.aborted) return
        const result = await feed.act('keySave', { name: readKeyName(controls), secret,
          rememberPassphrase: controls.rememberPassphrase?.checked === true, expectedProtection: state.protection }, signal)
        if (!signal.aborted) notice(t(result.reusedKey ? 'keyReused' : 'keySaved'))
        return
      }
      const { entries, backup, key } = await readImportForm(controls)
      if (signal.aborted) return
      const metadata = entries?.map(e => e.meta)
      if (!preview) {
        setPreview({ version: state.catalogVersion, rows: metadata, backup: !!backup, key })
        return
      }
      if (!!backup !== preview.backup || JSON.stringify(metadata) !== JSON.stringify(preview.rows)) fail('stale')
      const expectedProtection = state.protection
      let result
      if (backup) {
        const master = controls.master.value
        controls.master.value = ''
        result = await feed.act('import', { backup, master, expectedProtection }, signal)
      } else {
        const items = []
        for (const item of chosen) {
          const choice = choices[item.index], how = mode(item)
          const fields = controls.namedItem(`login${item.index}`).elements
          const supplied = {}
          if (how === 'importEnterPassword') supplied.password = fields.loginPassword.value
          if (how === 'importAttachKey' || how === 'importFromKey') {
            try {
              supplied.keyName = readKeyName(fields)
              supplied.rememberPassphrase = fields.rememberPassphrase?.checked === true
              if (how === 'importAttachKey') supplied.secret = await readKeyFile(fields, { suppliedPhrase: choice.usePhrase, keepDraft: true })
              else supplied.passphrase = fields.credential?.value
            } catch (error) { setFailed(item.index); throw error }
          }
          if (signal.aborted) return
          items.push(importPayload(item, entries[item.index], how, choice, supplied))
        }
        const xshellMaster = controls.xshellMaster?.value
        if (controls.xshellMaster) controls.xshellMaster.value = ''
        try {
          result = await feed.act('importProfiles', { items, xshellMaster, expectedProtection, version: preview.version }, signal)
        } catch (error) {
          if (!signal.aborted) setFailed(chosen[error.importIndex]?.index)
          throw error
        }
      }
      if (signal.aborted) return
      const skipped = result.skipped + rows.length - chosen.length
      notice(`${t('imported')} ${result.imported} · ${t('skipped')} ${skipped} · ${t('keyImported')} ${result.importedKeys || 0}`)
    })
  }
  return h('form', { ref: form, onSubmit: submitImport, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
      h('div', { hidden: !!preview }, stack(
        hint(t(paste ? 'importPasteHint' : 'importFilesHint')),
        paste ? field(t('importText'), h('textarea', { name: 'pasted', rows: 6, className: 'ss-control ss-importText',
          spellCheck: false, autoComplete: 'off', autoCapitalize: 'none', autoCorrect: 'off', dir: 'ltr', required: true,
          placeholder: t('importExamples'), 'data-first': '' })) :
          field(t('importFiles'), input({ name: 'sources', type: 'file', multiple: true, required: true, 'data-first': '' })),
        h('details', { className: 'ss-settings' }, h('summary', null, icon('step', 12), t('importHelp')),
          stack(hint(t('importHelpFormats')), code('host,port,username,name,folder\nweb.example.com,22,dev,Web,Demo'), hint(t('importHelpXshell')))),
        hint(t('keyHint')), hint(t('importLocal')), submit(t('importReview'), job.busy))),
      preview && h(Fragment, null,
        bar(h('h3', { tabIndex: -1, 'data-review': '' }, t(preview.key ? 'keyNew' : preview.backup ? 'import' : 'importReview')),
          button(withIcon('back', t('importBack')), back, 'ss-text ss-accent')),
        preview.key ? h(Fragment, null,
          h(PublicKey, { t, item: preview.key, showType: true, readDraft: readStandalone }),
          field(t('keyName'), input({ name: 'keyName', required: true, maxLength: 64,
            defaultValue: preview.key.name || preview.key.keyType || '', placeholder: t('keyName') })),
          preview.key.keyKind === 'encrypted' && h(Fragment, null,
            field(t('passphrase'), password({ name: 'credential', required: true, placeholder: t('keyEnterPhrase') })),
            checkbox(t('rememberPhrase'), { name: 'rememberPassphrase' }))) :
        preview.backup ? h(Fragment, null, hint(t('backupHint')),
          field(t('backupPass'), password({ name: 'master', maxLength: 1024, required: true }))) :
          h(Fragment, null,
            h('div', { className: 'ss-grid2' }, folderInput({ label: t('importFolder'), value: prefix, folders: state.folders,
              onChange: setPrefix, placeholder: t('importKeepFolder') }),
              rows.some(r => r.host && !r.username) && field(t('importFallback'), input({ maxLength: 96, value: fallback,
                onChange: e => {
                  setFallback(e.target.value)
                  setChoices(old => Object.fromEntries(Object.entries(old).filter(([i]) => preview.rows[i].username)))
                } }))),
            rows.some(r => r.login || r.keyKind) && checkbox(t('importInclude'), { checked: include, onChange(e) {
              setInclude(e.target.checked); job.setError('')
              setChoices(old => Object.fromEntries(Object.entries(old).filter(([, c]) => !c?.mode.startsWith('importFrom'))))
            } }),
            hint(t('importVerify'), 'ss-warn'),
            h(ImportList, { t, state, job, rows, chosen, include, choices, setChoices, excluded, setExcluded, setPreferred, failed, readSourceKey }),
            useMaster && h(Fragment, null, field(t('importXshellMaster'), password({ name: 'xshellMaster', maxLength: 1024, required: true })),
              hint(t('importMasterHint'))),
            (passwords > 0 || newKeys > 0) && hint(t('importSecrets', { passwords, keys: newKeys })),
            manyKeys && alertBox(t('importKeyLimit')), full && alertBox(t('full'))),
        protectionHint(t, state.protection),
        stale && alertBox(t('importStale')),
        submit(preview.key ? t('keyNew') : preview.backup ? t('import') : t('importConfirm', { n: chosen.length }), job.busy || blocked))))
}

function protectionHint(t, mode) {
  return hint(t(mode === 'none' ? 'importFirstProtection' : mode === 'device' ? 'importDevice' : 'importMaster'))
}

const forwardHosts = ['127.0.0.1', '0.0.0.0', '::1']
const proxyTypes = [['direct', 'proxyDirect'], ['system', 'proxySystem'], ['manual', 'proxyManual']]

function emptyRule(auto = false) { return { localPort: 0, remoteHost: '127.0.0.1', remotePort: '', auto } }
function ruleFields(t, rule, update, duplicate = false) {
  const local = Number(rule.localPort)
  const invalid = local > 0 && local < 1024 ? t('pfLocalRange') : duplicate ? t('pfDuplicate') : ''
  const port = key => field(t(key), input({ type: 'number', inputMode: 'numeric', min: key === 'localPort' ? 0 : 1,
    ...(key === 'localPort' && { ref: el => { el?.setCustomValidity(invalid) }, 'aria-invalid': invalid ? true : undefined }),
    autoFocus: key === 'remotePort' && rule.remotePort === '', max: 65535, required: true, value: rule[key],
    onChange: e => update({ ...rule, [key]: e.target.value }) }))
  return h('div', { className: 'ss-portFields' }, port('remotePort'), port('localPort'),
    field(t('remoteHost'), select(forwardHosts, k => k, rule.remoteHost, host => update({ ...rule, remoteHost: host }))))
}
function checkedRule(item) {
  const localPort = Number(item.localPort), remotePort = Number(item.remotePort)
  if (item.localPort === '' || !Number.isInteger(localPort) || localPort < 0 || (localPort && localPort < 1024) || localPort > 65535 ||
      !Number.isInteger(remotePort) || remotePort < 1 || remotePort > 65535 ||
      !forwardHosts.includes(item.remoteHost) || typeof item.auto !== 'boolean') fail('badForward')
  return { localPort, remotePort, remoteHost: item.remoteHost, auto: item.auto }
}
function networkDraft(p) {
  const network = p?.network
  const proxy = network?.proxy || { type: 'direct' }
  return { proxy, auth: network?.proxyAuth ? 'keepProxyAuth' : 'noProxyAuth', forwards: network?.forwards || [] }
}
function networkPayload(net, controls) {
  if (net.auth === 'choose') fail('proxyChanged')
  const forwards = net.forwards.map(checkedRule)
  const ports = forwards.map(x => x.localPort).filter(Boolean)
  if (new Set(ports).size !== ports.length) fail('badForward')
  const { type, host, port } = net.proxy
  const proxy = { type }
  if (type === 'manual') fail('badProxy')
  const manual = !['direct', 'system'].includes(type)
  if (manual) {
    proxy.host = host
    proxy.port = Number(port)
    if (net.auth === 'newProxyAuth') {
      proxy.username = controls.proxyUser.value
      proxy.password = controls.proxyPassword.value
      controls.proxyPassword.value = ''
    }
  }
  return { proxy, forwards, ...(manual && net.auth === 'keepProxyAuth' ? { keepProxyAuth: true } : {}) }
}
function NetworkSettings({ t, net, set, original, busy }) {
  return h(Fragment, null,
    h(ProxySettings, { t, locale: t('proxy'), busy, proxy: net.proxy, auth: net.auth, original, set }),
    h(SavedForwards, { t, locale: t('forward'), busy, forwards: net.forwards, set }))
}

const ProxySettings = React.memo(function ProxySettings({ t, proxy, auth, original, set }) {
  const [url, setUrl] = useState(() => proxy.host ? `${proxy.type}://${proxy.host.includes(':') ? '[' + proxy.host + ']' : proxy.host}:${proxy.port}` : '')
  const [hostError, setHostError] = useState(false)
  const manual = !['direct', 'system'].includes(proxy.type)
  const group = manual ? 'manual' : proxy.type
  const login = manual && proxy.type !== 'socks4'
  const canKeep = p => original?.proxyAuth && original.proxy.type === p.type &&
    original.proxy.host === p.host && original.proxy.port === Number(p.port)
  const setAuth = auth => set(n => ({ ...n, auth }))
  const option = (mode, label) => h('label', { className: 'ss-check' },
    h('input', { type: 'radio', name: 'proxyLogin', value: mode, required: true, checked: auth === mode,
      onChange: () => setAuth(mode) }), t(label))
  function setProxy(next) {
    let mode = next.type === proxy.type ? auth : 'noProxyAuth'
    if (original?.proxyAuth) mode = canKeep(next) ? 'keepProxyAuth' : 'choose'
    set(n => ({ ...n, proxy: next, auth: mode }))
  }
  function changeType(type) {
    setHostError(false)
    setProxy(type === 'manual' ? parseProxyAddress(url) || { type } : { type })
  }
  function changeHost(e) {
    const text = e.target.value.trim()
    if (/@|[?#]|:\/\/[^/]*:[^0-9]/.test(text.replace(/\[[^\]]*\]/, 'host'))) return setHostError(true)
    setHostError(false)
    setUrl(text)
    setProxy(parseProxyAddress(text) || { type: 'manual' })
  }
  return h('section', { className: 'ss-settings ss-proxy' },
    h('div', { className: 'ss-proxyHead' }, title(withIcon('network', t('proxy'))),
      h('div', { className: 'ss-proxyModes', role: 'radiogroup', 'aria-label': t('proxy') },
        proxyTypes.map(([type, label]) => h('label', { key: type },
          h('input', { type: 'radio', name: 'proxyType', value: type, checked: group === type, onChange: () => changeType(type) }),
          h('span', null, t(label)))))),
    proxy.type === 'system' && hint(t('systemHint')),
    !login && original?.proxyAuth && checkbox(t('clearProxy'), { required: true, checked: auth === 'noProxyAuth',
      onChange: e => setAuth(e.target.checked ? 'noProxyAuth' : 'choose') }),
    manual && h(Fragment, null,
      input({ className: 'ss-control ss-proxyUrl', dir: 'ltr', inputMode: 'url', value: url, required: true, maxLength: 280,
        'aria-label': t('proxyHost'), placeholder: 'http://127.0.0.1:7890  /  socks5://127.0.0.1:7890',
        ref: el => { el?.setCustomValidity(hostError || proxy.type === 'manual' ? t('proxyHostOnly') : '') },
        'aria-invalid': hostError || undefined, autoCapitalize: 'none', onChange: changeHost,
        onBlur: () => { if (url && proxy.type === 'manual') setHostError(true) } }),
      hostError && h('p', { className: 'ss-hint ss-bad', role: 'alert' }, t('proxyHostOnly')),
      login && !original?.proxyAuth && checkbox(t('proxyLoginToggle'), { checked: auth === 'newProxyAuth',
        onChange: e => setAuth(e.target.checked ? 'newProxyAuth' : 'noProxyAuth') }),
      login && original?.proxyAuth && h('div', { className: 'ss-proxyLogin', role: 'radiogroup', 'aria-label': t('proxySaved') },
        h('span', null, t('proxySaved')), canKeep(proxy) && option('keepProxyAuth', 'proxyKeep'),
        option('newProxyAuth', 'proxyReplace'), option('noProxyAuth', 'proxyClear')),
      auth === 'newProxyAuth' && h('div', { className: 'ss-grid2', key: JSON.stringify([proxy.type, proxy.host, proxy.port]) },
        field(t('proxyUser'), input({ name: 'proxyUser', required: true, maxLength: 255 })),
        field(t('proxyPass'), password({ name: 'proxyPassword', required: true, maxLength: 255 }))),
      (auth === 'keepProxyAuth' || auth === 'newProxyAuth') && proxy.type !== 'https' && hint(t('proxyWarning'), 'ss-warn')),
    auth === 'choose' && h('p', { className: 'ss-hint ss-warn', role: 'status' }, t('proxyChanged')))
})

const SavedForward = React.memo(function SavedForward({ t, rule, index, set, remove, duplicate }) {
  // A copied/imported manual rule remains inert until deliberately configured.
  const replace = next => set(n => ({ ...n, forwards: n.forwards.map((r, i) => i === index ? editedForward(r, next) : r) }))
  return h('div', { className: 'ss-portSaved', role: 'group', 'aria-label': t('pfRule', { n: index + 1 }) },
    ruleFields(t, rule, replace, duplicate),
    h('div', { className: 'ss-portOptions' },
      !rule.auto && h('small', { title: t('pfManualHint') }, t('manualRule')),
      ib('bin', t('pfRemoveRule', { n: index + 1 }), () => remove(index))),
    rule.manualOrigin && rule.auto && h('small', { role: 'status' }, t('pfAutoNext')))
})

const SavedForwards = React.memo(function SavedForwards({ t, locale, busy, forwards, set }) {
  const section = useRef(null), removed = useRef(null)
  const repeated = React.useMemo(() => duplicateForwardPorts(forwards), [forwards])
  const remove = React.useCallback(index => {
    removed.current = index
    set(n => ({ ...n, forwards: n.forwards.filter((_, i) => i !== index) }))
  }, [set])
  useLayoutEffect(() => {
    if (removed.current === null) return
    const index = Math.min(removed.current, forwards.length - 1)
    removed.current = null
    const next = section.current.querySelectorAll('.ss-portOptions button')[index]
    const target = next || section.current.querySelector('.ss-portHead button')
    target?.focus()
  }, [forwards.length])
  return h('section', { className: 'ss-settings ss-ports', ref: section },
    h('div', { className: 'ss-row ss-portHead' }, title(withIcon('transfer', t('forward'))),
      button(withIcon('plus', t('addForward')), () => set(n => ({ ...n, forwards: [...n.forwards, emptyRule(true)] })),
        'ss-small ss-accent', busy)),
    forwards.map((rule, index) => h(SavedForward, { key: index, t, locale, busy, rule, index, set, remove,
      duplicate: repeated.has(Number(rule.localPort)) })))
})

const ForwardRow = React.memo(function ForwardRow({ t, rule: r, busy, act }) {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), feedback === 'copied' ? 1800 : 6000)
    return () => clearTimeout(timer)
  }, [feedback])
  const host = r.remoteHost === '::1' ? '[::1]' : r.remoteHost
  const target = `${host}:${r.remotePort}`
  const address = r.bound && `127.0.0.1:${r.bound}`
  const listening = !!address && r.phase === 'listening'
  const pending = ['starting', 'stopping'].includes(r.phase)
  const mode = r.saved ? (r.auto ? 'autoRule' : 'manualRule') : 'tempRule'
  const toggle = address ? (r.saved ? 'stopForward' : 'stopRemove') : 'startForward'
  const copied = feedback === 'copied'
  async function copyAddress() {
    setFeedback('')
    try { await navigator.clipboard.writeText(address); setFeedback('copied') }
    catch { setFeedback('copyFailed') }
  }
  const warning = key => h('tr', { className: 'ss-portError' }, h('td', { colSpan: 4 },
    h('div', { role: 'alert' }, icon('pfWarn', 14), t(key))))
  return h(Fragment, null,
    h('tr', { className: 'ss-portLine' },
      h('td', { className: 'ss-portTarget', title: target, 'data-label': t('pfRemote') },
        h('code', { dir: 'ltr' }, h('span', null, host + ':'), h('b', null, r.remotePort))),
      h('td', { className: 'ss-portLocal' + (listening ? '' : ' ss-dim'), 'data-label': t('pfLocal') },
        address ? code(address) : r.localPort ? code(`127.0.0.1:${r.localPort}`) : t('pfAssigned')),
      h('td', { className: 'ss-portMeta' },
        h('span', { className: 'ss-portPhase', 'data-phase': r.phase }, h('i', { 'aria-hidden': true }), t(r.phase)),
        h('span', { role: 'status', className: copied ? 'ss-success' : '' }, t(copied ? 'copied' : mode))),
      h('td', { className: 'ss-portTools' },
        listening && ib(copied ? 'pfDone' : 'copy', t('pfCopy', { address }), copyAddress),
        ib(address ? (r.saved ? 'pfStop' : 'close') : 'pfStart', `${t(toggle)} · ${address ? address + ' → ' : ''}${target}`,
          () => act(address ? 'forwardStop' : 'forwardStart', { id: r.id }), busy || pending),
        !r.saved && !address && ib('bin', `${t('pfRemove')} · ${target}`, () => act('forwardStop', { id: r.id }), busy || pending))),
    r.error && warning(Object.hasOwn(words, r.error) ? r.error : 'bindFailed'),
    feedback === 'copyFailed' && warning('copyFailed'))
})

function ForwardPanel({ t, entry, feed }) {
  // Never steal another pane's focus when a network request completes.
  const [draft, setDraft] = useState()
  const job = useJob()
  const { terminalId, generation, forwards = [] } = entry
  function cancel() {
    if (job.busy) return
    job.setError('')
    setDraft(null)
  }
  function act(action, args) {
    return job.run('working', async signal => {
      const target = { terminalId, generation }
      if (action !== 'forwardAdd') return feed.act(action, { ...target, ...args }, signal)
      const rule = checkedRule(draft)
      try { await feed.act(action, { ...target, rule }, signal) }
      catch (error) {
        // Bind failures leave a stopped, retryable row. Don't add another on Enter.
        if (!signal.aborted && ['portBusy', 'bindDenied', 'bindFailed'].includes(errCode(error))) setDraft(null)
        throw error
      }
      if (!signal.aborted) setDraft(null)
    })
  }
  const rowAction = useViewEvent(act)
  const locale = t('forward')
  return h('div', { className: 'ss-ports ss-portPanel' },
    h('table', { className: 'ss-portTable', 'aria-label': t('forward') },
      h('thead', null, h('tr', { className: 'ss-portLine' },
        h('th', { scope: 'col' }, t('remotePort')), h('th', { scope: 'col' }, t('pfAddress')),
        h('th', { scope: 'col', className: 'ss-portMeta' }, h('span', null, t('pfStatus')), h('span', null, t('pfMode'))),
        h('th', { scope: 'col', className: 'ss-portTools' }, t('pfActions')))),
      h('tbody', null, forwards.map(rule => h(ForwardRow, { key: `${rule.id}:${rule.bound}`, t, locale, rule, busy: !!job.busy, act: rowAction })))),
    job.busy && progress(t(job.busy)),
    job.error && !forwards.some(r => r.error === job.error) && h('p', { role: 'alert', className: 'ss-bad' }, t(job.error)),
    draft ? h('form', { className: 'ss-portEdit', autoComplete: 'off',
      onKeyDownCapture(e) {
        if (e.key !== 'Escape' || e.repeat || e.nativeEvent.isComposing || e.target.getAttribute('aria-expanded') === 'true') return
        e.preventDefault(); e.stopPropagation(); cancel()
      },
      onSubmit(e) { e.preventDefault(); act('forwardAdd') } },
      h('fieldset', { disabled: !!job.busy }, ruleFields(t, draft, setDraft),
        h('div', { className: 'ss-portBtns' }, button(t('cancel'), cancel, 'ss-ghost'), submit(t('manualForward'), job.busy)))) :
      h('button', { className: 'ss-btn ss-portAdd', type: 'button', disabled: !!job.busy,
        onClick() { job.setError(''); setDraft(emptyRule()) } }, withIcon('plus', t('pfForward'))))
}

function Reconnect({ t, entry, feed, state }) {
  const job = useJob()
  const { terminalId, generation, reason, reusable } = entry
  const p = terminalLoginProfile(state.profiles, entry, endpoint)
  async function connect(_, credentials, signal) {
    const { secret, passphrase } = credentials
    await feed.act('reconnect', { terminalId, generation, secret, passphrase }, signal)
  }
  return h('div', { className: 'ss-stack ss-recovery' },
    bar(row(h('i', { className: 'ss-dot ss-busy' }), title(t(entry.state))),
      entry.state === 'waiting' && hint(t('retryAt', { n: entry.attempt, time: new Date(entry.retryAt).toLocaleTimeString() }))),
    reason && hint(t(Object.hasOwn(words, reason) ? reason : 'lost'), 'ss-warn'),
    alertBox(job.error && t(job.error)),
    entry.state === 'reconnecting' || job.busy ? progress(t('reconnecting')) : reason === 'changed' || !p ? null :
      reusable ? button(t('reconnect'), () => job.run('reconnecting', signal => connect(p, {}, signal))) :
        h('details', { className: 'ss-settings' }, h('summary', null, t('retryLogin')),
          h(KeyFeed.Provider, { value: feed }, h(Login, { t, key: p.revision + p.pin, profile: p, connect, job, reconnect: true }))))
}

const ProfileNetwork = React.memo(NetworkSettings)

// The folder draft does not change the login identity. Keep its keystrokes
// inside the combobox and read the exact value on submit, without a timer.
const ProfileFolder = React.memo(function ProfileFolder({ label, placeholder, initial, folders, draft }) {
  const [value, setValue] = useState(initial)
  return folderInput({ label, placeholder, folders, value, onChange: next => {
    draft.current = next
    setValue(next)
  } })
})

function ProfileEditor({ t, feed, state, initial, folder, finish, job }) {
  const tagDraft = useRef(null), passwordId = React.useId()
  const [network, setNetwork] = useState(() => networkDraft(initial))
  const [form, setForm] = useState(() => initial ? editable(initial) : {
    host: '', port: 22, username: '', name: '', auth: 'password', folder, tags: [],
  })
  const folderDraft = useRef(form.folder)
  const keys = state.keys || []
  const [choice, setChoice] = useState({ mode: !initial ? 'replace' : initial.saved ? 'keep' : 'clear' })
  const [clearLogin, setClearLogin] = useState(false)
  const changeTags = React.useCallback(tags => setForm(f => ({ ...f, tags })), [])
  const { setError } = job
  const chooseKey = React.useCallback(next => { setError(''); setChoice(next) }, [setError])
  const key = form.auth === 'key'
  const changed = initial && (initial.host !== form.host || initial.username !== form.username ||
    initial.port !== Number(form.port) || initial.auth !== form.auth)
  const canKeep = !changed && initial?.saved
  const keyMode = !canKeep && choice.mode === 'keep' ? 'choose' : choice.mode
  const stale = React.useMemo(() => {
    if (!key) return false
    const selected = keyMode === 'keep' ? boundKeyRef(initial) : choice.keyRef
    return selected && !keyByRef(keys, selected)
  }, [keyMode, key, initial, choice.keyRef, keys])
  const disabled = job.busy || (key && keyMode === 'choose') || stale || network.auth === 'choose'
  // A new draft may be filled out in any order. Existing identities must not
  // carry a password or private-key file over to a different login target.
  const loginKey = initial ? JSON.stringify([form.host, form.port, form.username, form.auth, keyMode, clearLogin]) : form.auth
  const set = (k, v) => {
    if (['host', 'port', 'username', 'auth'].includes(k)) {
      setClearLogin(false)
      if (initial?.saved) setChoice({ mode: 'keep' }) // becomes “choose” if the target differs
      else if (k === 'auth') setChoice({ mode: v === 'key' && keys.length ? 'choose' : initial ? 'clear' : 'replace' })
      else if (initial && choice.mode === 'useKey') setChoice({ mode: 'choose' })
    }
    setForm(f => ({ ...f, [k]: v }))
  }
  const control = (name, extra = {}) => field(t(name), input({ value: form[name], required: true,
    onChange: e => set(name, e.target.value), ...extra }))
  function save(e) {
    e.preventDefault()
    const el = e.currentTarget
    const connect = e.nativeEvent.submitter?.value === 'connect'
    job.run('working', async signal => {
      if (stale) fail('stale')
      const { elements: controls } = el
      const loginPassword = key ? null : controls.credential
      const edited = !key && loginPassword.dataset.edited === 'true'
      const actual = key ? keyMode : profilePasswordMode(initial?.saved, changed, clearLogin || (edited && !loginPassword.value),
        (!canKeep || edited) && !!loginPassword.value)
      if (actual === 'choose') fail(changed && initial.saved ? 'credentialBound' : 'keyChoose')
      const tags = tagDraft.current.read()
      const settings = networkPayload(network, controls)
      const args = { profile: { ...form, name: controls.profileName.value, folder: folderDraft.current, tags, port: Number(form.port) },
        mode: actual, network: settings,
        expectedProtection: state.protection }
      if (actual === 'useKey') args.keyRef = choice.keyRef
      else if (actual === 'replace' && key) {
        args.keyName = readKeyName(controls)
        args.rememberPassphrase = controls.rememberPassphrase?.checked === true
        args.secret = await readKeyFile(controls)
      } else if (actual === 'replace') {
        // A validation/write failure must not silently turn a replacement into
        // 'keep' or 'clear' on resubmit. The draft lives only in this input.
        args.secret = { password: loginPassword.value }
      }
      if (signal.aborted) return
      const data = await feed.act('save', args, signal)
      if (signal.aborted) return
      if (loginPassword && actual === 'replace') loginPassword.value = ''
      const saved = data.profiles.find(p => p.id === data.selected)
      if (!saved || (data.selectedRevision && data.selectedRevision !== saved.revision)) fail('stale')
      // Reuse the verified password for this one explicit, already-pinned
      // login. Never put it in a dialog, saved profile or pending trust state.
      const once = connect && saved.pin && saved.needsPassphrase ? args.secret?.passphrase : undefined
      await finish(saved, connect, signal, actual === 'replace' && key, once)
    })
  }
  return h('form', { className: 'ss-profileEditor', onSubmit: save, autoComplete: 'off' }, h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
    h('div', { className: 'ss-grid2' }, field(t('name'), input({ name: 'profileName', defaultValue: form.name,
      required: true, placeholder: t('nameHint'), 'data-first': '', maxLength: 64 })),
      h(ProfileFolder, { label: t('folder'), placeholder: t('ungrouped'), folders: state.folders,
        initial: form.folder, draft: folderDraft, busy: !!job.busy })),
    h('div', { className: 'ss-gridPort' }, control('host', { placeholder: 'server.example.com', maxLength: 253 }),
      control('port', { type: 'number', min: 1, max: 65535 })),
    h('div', { className: 'ss-grid2' }, control('username', { maxLength: 96 }),
      field(t('auth'), select(['password', 'key'], t, form.auth, val => set('auth', val)))),
    key ? h(ProfileKey, { t, locale: t('sshKeys'), busy: !!job.busy, keys, original: canKeep ? initial : null,
      unlink: !!initial?.keyId, choice, onChange: chooseKey }) :
      h('div', { className: 'ss-field' },
        bar(h('label', { htmlFor: passwordId }, t('loginPassword')),
          initial?.saved && button(t(clearLogin ? 'undoClear' : initial.keyId ? 'unlinkLogin' : 'clearPassword'),
            () => setClearLogin(value => !value), 'ss-text ' + (clearLogin ? 'ss-accent' : 'ss-danger'))),
        h(LoginPassword, { key: loginKey, id: passwordId, t, feed, version: state.catalogVersion, busy: job.busy,
          saved: canKeep && !clearLogin ? initial : null, disabled: clearLogin,
          required: !clearLogin && !!changed && !!initial?.saved,
          placeholder: t(clearLogin ? 'promptOnSave' : changed && initial.saved ? 'newPasswordRequired' : 'optionalPassword') })),
    changed && initial.saved && hint(t('bound'), 'ss-warn'),
    stale && alertBox(t('stale')),
    key && keyMode === 'replace' && h(KeyFileFields, { key: loginKey, t, job }),
    h(TagEditor, { t, locale: t('tags'), tags: form.tags, onChange: changeTags, profiles: state.profiles, draftRef: tagDraft }),
    h(ProfileNetwork, { t, locale: t('proxy'), busy: !!job.busy, net: network, set: setNetwork, original: initial?.network }),
    h('div', { className: 'ss-row ss-submitTools' }, submit(t('save'), disabled),
      state.session !== 'manager' && submit(t('saveAndConnect'), disabled, 'connect'))))
}

function Login({ t, profile: p, job, connect, keys = [], version, reconnect = false, freshLogin = false }) {
  const passwordId = React.useId()
  const key = p.auth === 'key'
  const temporary = reconnect || freshLogin
  const [choice, setChoice] = useState(() => ({
    mode: key && p.saved && (!freshLogin || p.needsPassphrase) ? 'keep' : key && !temporary && keys.length ? 'choose' : 'replace' }))
  const [link, setLink] = useState(false)
  // Consent covers the profiles that used this key when the box was checked.
  // A new catalog invalidates it without discarding the temporary login.
  const [consent, setConsent] = useState(null)
  const scopeChanged = consent !== null && consent !== version
  const bound = choice.mode === 'keep'
  const file = choice.mode === 'replace'
  const ref = bound ? boundKeyRef(p) : choice.keyRef
  const selected = keyByRef(keys, ref)
  const stale = !temporary && ref && !selected
  const savedPhrase = bound ? p.hasPassphrase : selected?.hasPassphrase
  const needs = bound ? p.needsPassphrase || (temporary && savedPhrase) : selected?.encrypted && !savedPhrase
  const prompt = needs || savedPhrase
  const passwordRequired = !!needs || (consent != null && !scopeChanged)
  const disabled = job.busy || stale || choice.mode === 'choose'
  function choose(next) {
    setChoice(next)
    setLink(false)
    setConsent(null)
    job.setError('')
  }
  function send(e) {
    e.preventDefault()
    if (disabled) return
    const controls = e.currentTarget.elements
    job.run('connecting', async signal => {
      const payload = {}
      const remember = !temporary && controls.remember?.checked === true
      const rememberPassphrase = !temporary && controls.rememberPassphrase?.checked === true
      if (!key) {
        payload.secret = { password: takeCredential(controls) }
        if (remember) payload.remember = true
      } else if (file) {
        if (remember) Object.assign(payload, { remember, rememberPassphrase, keyName: readKeyName(controls) })
        payload.secret = await readKeyFile(controls)
      } else {
        if (prompt) {
          const passphrase = takeCredential(controls)
          if (!passphrase && passwordRequired) fail('keyEnterPhrase')
          if (passphrase) payload.passphrase = passphrase
        }
        // Explicitly choose the bound unencrypted key for a manual retry.
        if (temporary && bound && !prompt) payload.passphrase = ''
        if (!temporary) {
          if (!bound || rememberPassphrase) payload.keyRef = ref
          if (remember || rememberPassphrase) Object.assign(payload, { remember: true, rememberPassphrase })
          if (rememberPassphrase) {
            if (scopeChanged || consent == null) fail('keyConfirmRequired')
            payload.version = consent
          }
        }
      }
      if (!signal.aborted) await connect(p, payload, signal)
    })
  }
  return h('form', { className: 'ss-keyLogin', onSubmit: send, autoComplete: 'off' },
    h('fieldset', { className: 'ss-stack', disabled: !!job.busy },
    row(icon('server'), title(p.name), code(endpoint(p))),
    h('details', { className: 'ss-settings' }, h('summary', null, t('pin')), code(p.pin)),
    key && (p.saved || (!temporary && (keys.length > 0 || !file))) && h(KeyPicker, { t, locale: t('sshKeys'), busy: !!job.busy, choice, original: p.saved ? p : null,
      keys: temporary ? [] : keys, onChange: choose, login: true, temporary }),
    stale && alertBox(t('stale')),
    !key ? h(Fragment, null,
      h('div', { className: 'ss-field' }, h('label', { htmlFor: passwordId }, t('loginPassword')),
        h(LoginPassword, { id: passwordId, t, busy: job.busy, 'data-first': '', required: true })),
      !temporary && checkbox(t('remember'), { name: 'remember', defaultChecked: false })) :
      file ? h(KeyFileFields, { t, job, login: true, temporary }) :
      !stale && choice.mode !== 'choose' && h(Fragment, { key: ref ? `${ref.id}:${ref.revision}` : 'bound' },
        prompt && field(t('passphrase'), password({ name: 'credential', autoComplete: 'off', 'data-first': '', required: passwordRequired,
          placeholder: t(passwordRequired ? 'keyEnterPhrase' : 'keyRetryPhrase') })),
        !temporary && !bound && checkbox(t('keyRememberLink'), { name: 'remember', checked: link,
          onChange: e => { setLink(e.currentTarget.checked); setConsent(null) } }),
        !temporary && prompt && ref && (bound || link) && checkbox(t('keyRememberShared'), { name: 'rememberPassphrase',
          checked: consent != null && !scopeChanged, disabled: version == null,
          onChange: e => { setConsent(e.currentTarget.checked ? version : null); job.setError('') } }),
        scopeChanged && h('p', { role: 'status', className: 'ss-hint ss-warn' }, t('keyScopeChanged'))),
    submit(t('connect'), disabled)))
}

function Backup({ t, feed, job, notice, state }) {
  const { protection } = state
  const [mode, setMode] = useState('importPaste')
  const portable = protection !== 'master'
  const passwordRef = useRef(null), confirmRef = useRef(null)
  async function saveBackup(signal, copy) {
    const backupPassword = passwordRef.current?.value
    if (portable) {
      if (!backupPassword) fail('masterInvalid')
      if (backupPassword !== confirmRef.current.value) fail('incorrect')
      passwordRef.current.value = confirmRef.current.value = ''
    }
    const { backup } = await feed.act('export', { backupPassword }, signal)
    if (signal.aborted) return
    const content = JSON.stringify(backup)
    if (copy) {
      try { await navigator.clipboard.writeText(content); notice(t('copied')) } catch { fail('copyFailed') }
      return
    }
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
    try {
      const link = document.createElement('a')
      link.href = url
      link.download = `dsh-ssh-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      notice(t('downloading'))
    } finally { setTimeout(() => URL.revokeObjectURL(url), 3000) }
  }
  const modes = ['importPaste', 'importFiles', ...(protection === 'none' ? [] : ['export'])]
  return h('div', { className: 'ss-stack ss-import' },
    h('div', { className: 'ss-filters', role: 'group', 'aria-label': t('backup') }, modes.map(id =>
      h('button', { key: id, type: 'button', className: 'ss-btn ss-filter', disabled: !!job.busy, 'aria-pressed': mode === id,
        onClick() { job.setError(''); setMode(id) } }, t(id)))),
    mode === 'export' ? h(Fragment, null, hint(t('keyBackupHint')), portable && h(Fragment, null, hint(t('portable')),
      field(t('portablePass'), password({ ref: passwordRef, maxLength: 1024 })),
      field(t('confirmBackup'), password({ ref: confirmRef, maxLength: 1024 }))),
    row(button(withIcon('transfer', t('download')), () => job.run('working', signal => saveBackup(signal, false)), 'ss-primary', !!job.busy),
      button(withIcon('copy', t('backupCopy')), () => job.run('working', signal => saveBackup(signal, true)), 'ss-ghost', !!job.busy))) :
    h(ImportProfiles, { key: mode, t, state, feed, job, notice, paste: mode === 'importPaste' }))
}

function useActions({ t, feed, state, onConnected, onSaved }) {
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const [attempt, setAttempt] = useState(null)
  const job = useJob()
  function show(type, p, extra) {
    job.setError(''); setNotice('')
    setDialog(type ? { type, p, version: state.catalogVersion, origin: feed.get().board, ...extra } : null)
  }
  const dismiss = () => show(null)
  const handle = (action, args, success = dismiss) => job.run('working', async signal => {
    const value = await feed.act(action, args, signal)
    if (!signal.aborted) success(value)
  })
  const openDataDir = () => handle('openDataDir', {}, () => setNotice(t('dataDirOpened')))
  async function connect(p, args, signal, origin = feed.get().board, freshLogin = false) {
    if (state.session === 'manager') fail('missingAgent')
    if (p.pin && (!p.saved || p.needsPassphrase || freshLogin) && !args.secret && !args.keyRef && args.passphrase === undefined) {
      return show('connect', p, { origin, freshLogin })
    }
    setAttempt({ name: p.name, stage: p.pin ? 'connecting' : 'probeHost' })
    try {
      if (!p.pin) {
        const proof = await feed.act('probe', refOf(p), signal)
        if (!signal.aborted) show('verifyTitle', p, { proof, origin, freshLogin })
        return
      }
      const data = await feed.act('connect', { ...refOf(p), pin: p.pin, ...args, expectedProtection: state.protection === 'none' ? 'device' : state.protection }, signal)
      if (signal.aborted) return
      dismiss()
      feed.show(data.terminalId, origin)
      onConnected?.(data.terminalId)
    } catch (e) {
      if (p.pin && !signal.aborted && ['badKey', 'authFailed', 'needSecret'].includes(errCode(e))) {
        show('connect', p, { origin, freshLogin })
      }
      throw e
    } finally { setAttempt(null) }
  }
  const start = p => job.run('connecting', signal => connect(p, {}, signal))
  const pick = e => handle('select', { terminalId: e.terminalId }, () => {
    dismiss(); feed.show(e.terminalId); onConnected?.(e.terminalId)
  })
  const lock = () => state.connected ? show('lockTitle') : handle('lock')
  const organize = (action, args) => handle(action, { ...args, expectedProtection: state.protection }, data => {
    const saved = data.profiles.find(p => p.id === data.selected)
    dismiss(); onSaved?.(saved)
    setNotice(`${t(action === 'copy' ? 'pasted' : 'moved')} · ${saved.name} → ${saved.folder || t('ungrouped')}`)
  })
  const connecting = job.busy && (attempt || job.busy === 'connecting')
  const message = (job.busy || job.error || notice) ? h('div', { className: 'ss-response' },
    connecting ? h(ConnectionStatus, { t, name: attempt?.name || dialog?.p?.name, abort: job.abort,
      stage: attempt?.stage || (dialog?.type === 'verifyTitle' ? 'saveTrust' : 'connecting') }) : job.busy && progress(t(job.busy)),
    job.error === 'connectCancelled' ? h('div', { className: 'ss-row ss-between ss-dim', role: 'status' },
      h('small', null, t('connectCancelled')), ib('close', t('close'), () => job.setError(''))) :
      alertBox(job.error && t(job.error), ib('close', t('close'), () => job.setError(''))),
    notice && h('div', { className: 'ss-success ss-feedback', role: 'status' }, notice)) : null
  useEffect(() => { if (!canBrowse(state)) dismiss() }, [state.unlocked, state.loading, state.error, state.elsewhere, state.configured])
  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timeout)
  }, [notice])
  function renderDialog(organization) {
    if (!dialog || !canBrowse(state)) return null
    const { type, p, proof, folder = '' } = dialog
    const keyDialog = ['sshKeys', 'keyNew', 'keyEdit', 'keyRemove'].includes(type)
    let panel
    if (type === 'new' || type === 'editTitle') {
      panel = h(ProfileEditor, { t, initial: p, state, folder, job, feed, async finish(saved, launch, signal, importedFile, once) {
        dismiss(); onSaved?.(saved)
        if (launch) await connect(saved, once ? { passphrase: once } : {}, signal, dialog.origin)
        else setNotice(importedFile && saved.keyName ? [t('updated'), saved.keyType, saved.keyName].filter(Boolean).join(' · ') : t('updated'))
      } })
    } else if (type === 'tgEdit') panel = h(QuickTags, { t, profile: p, profiles: state.profiles, busy: !!job.busy,
      save: draft => job.run('working', async signal => {
        const tags = draft.read()
        if (JSON.stringify(tags) === JSON.stringify(p.tags)) return dismiss()
        await feed.act('save', { profile: { ...editable(p), tags }, mode: 'keep', expectedProtection: state.protection }, signal)
        if (!signal.aborted) { dismiss(); setNotice(t('updated')) }
      }) })
    else if (type === 'connect') panel = h(Login, { key: p.revision + p.pin + state.protection, t, profile: p, job,
      keys: state.keys || [], version: state.catalogVersion,
      freshLogin: dialog.freshLogin, connect: (item, args, signal) => connect(item, args, signal, dialog.origin, dialog.freshLogin) })
    else if (type === 'pasteProfile' || type === 'moveProfile') panel = h(OrganizeProfile, {
      t, state, busy: !!job.busy, source: p, folder, copy: type === 'pasteProfile',
      save: args => organize(type === 'pasteProfile' ? 'copy' : 'move', { ...args, version: dialog.version }) })
    else if (type === 'settings') panel = h(SshSettings, { t, state, busy: !!job.busy, openDataDir, save: settings =>
      handle('settings', { ...settings, expectedProtection: state.protection, version: dialog.version }, () => {
        dismiss(); setNotice(t('updated'))
      }) })
    else if (keyDialog) {
      panel = h(KeyManager, { t, state, feed, job, dialog, show, setNotice, openDataDir })
    } else if (type === 'details') {
      const active = state.terminals.some(e => e.profileId === p.id)
      const linked = keyByRef(state.keys || [], boundKeyRef(p))
      const meta = (label, text) => bar(hint(t(label)), code(text))
      panel = stack(row(icon('server'), title(p.name)), code(endpoint(p)),
        row(button(withIcon('tag', t('tgEdit')), () => show('tgEdit', p), 'ss-small ss-ghost ss-accent', !!job.busy),
          ...p.tags.map(tag => h(TagBadges, { t, key: tag.name, tags: [tag] }))),
        meta('folder', p.folder || t('ungrouped')), meta('auth', t(p.auth) + ' · ' + t(p.saved ? 'saved' : 'unsaved')),
        p.keyName && h(Fragment, null, meta('sshKeys', linked ? keyCaption(t, linked) : p.keyName),
          linked ? h(PublicKey, { t, item: linked, key: keyToken(linked), busy: !!job.busy, showType: !linked.keyType }) : alertBox(t('stale')),
          hint(t('keyIndependent'))),
        meta('proxy', t(p.network?.proxy.type || 'direct')),
        p.pin && stack(bar(hint(t('pin')), button(t('forget'), () => show('forgetTitle', p), 'ss-text', active || !!job.busy)), code(p.pin)),
        organization && row(button(withIcon('copy', t('copyProfile')), () => organization.copy(p), 'ss-small', !!job.busy),
          !!state.folders.length && button(withIcon('move', t('moveProfile')), () => show('moveProfile', p, { folder: p.folder }), 'ss-small', !!job.busy)),
        bar(button(withIcon('bin', t('delete')), () => show('deleteTitle', p), 'ss-danger ss-ghost', active || !!job.busy),
          button(withIcon('edit', t('edit')), () => show('editTitle', p), 'ss-primary', !!job.busy)))
    }
    else if (type === 'verifyTitle') {
      panel = stack(title(p.name), code(endpoint(p)), hint(t('verify')), h('div', { className: 'ss-card' }, code(proof.pin)),
        button(t('trust'), () => job.run('connecting', async signal => {
          const data = await feed.act('trust', { ...refOf(p), ...proof }, signal)
          if (signal.aborted) return
          const saved = data.profiles.find(x => x.id === p.id)
          if (!saved || saved.revision !== p.revision || saved.pin !== proof.pin) fail('stale')
          setDialog(null)
          await connect(saved, {}, signal, dialog.origin, dialog.freshLogin)
        }), 'ss-primary', !!job.busy))
    } else if (type === 'forgetTitle') {
      panel = h('form', { className: 'ss-stack', onSubmit(e) {
        e.preventDefault(); handle('forget', { ...refOf(p), pin: p.pin, confirmHost: e.currentTarget.elements.host.value })
      } }, code(endpoint(p)), code(p.pin), hint(t('confirmHost')), field(t('host'), input({ name: 'host', required: true })), submit(t('forget'), job.busy))
    } else if (type === 'deleteTitle') panel = stack(title(p.name), code(endpoint(p)), hint(t('deleteInfo')),
      button(t('delete'), () => handle('remove', refOf(p)), 'ss-danger', !!job.busy))
    else if (type === 'backup') panel = h(Backup, { t, feed, job, state, notice: msg => { dismiss(); onSaved?.(); setNotice(msg) } })
    else if (type === 'protect') panel = h(Master, { t, state, feed, changing: true, done() { dismiss(); setNotice(t('protectionChanged')) } })
    else if (type === 'lockTitle') panel = stack(hint(t('lockHint')),
      button(t('lock'), () => handle('lock'), 'ss-danger', !!job.busy))
    else if (type === 'removeFolder') panel = stack(title(folder), hint(t('ungroupNote')),
      button(t('delete'), () => handle('folder', { from: folder, to: '', version: dialog.version }, () => { dismiss(); onSaved?.() }), 'ss-danger', !!job.busy))
    else if (type === 'addFolder' || type === 'editFolder') panel = h('form', { className: 'ss-stack', onSubmit(e) {
      e.preventDefault()
      const to = e.currentTarget.elements.path.value.split('/').map(s => s.trim()).join('/')
      if (!to || to.split('/').some(part => !part)) return job.setError('badFolder')
      handle('folder', { from: type === 'addFolder' ? '' : folder, to, version: dialog.version, expectedProtection: state.protection }, () => { dismiss(); onSaved?.({ folder: to }) })
    } }, field(t('folderPath'), input({ name: 'path', required: true, maxLength: 240, 'data-first': '',
      defaultValue: type === 'addFolder' && folder ? folder + '/' : folder, placeholder: t('folderHint') })), submit(t('save'), job.busy))
    return h(Modal, { t, key: type + ':' + state.protection, label: t(type), close: dismiss, busy: job.busy,
      ...(keyDialog ? { glyph: 'key' } : {}),
      ...(type === 'backup' ? { glyph: 'transfer' } : {}),
      ...(type === 'tgEdit' ? { anchor: dialog.anchor, glyph: 'tag' } : {}) }, message,
      h(KeyFeed.Provider, { value: feed, key: state.catalogVersion?.split(':', 2).join(':') }, panel))
  }
  return { show, pick, start, lock, organize, dialog, dismiss, message, renderDialog, busy: !!job.busy }
}

// Keep the drag/keyboard wrappers live, but reuse the contents of unchanged
// rows when a query, folder, another terminal, or the dialog state changes.
const ProfileContents = React.memo(function ProfileContents({ t, p, active, online, status, section, compact,
  canConnect, movable, busy, show, start, copy }) {
    const proxy = p.network?.proxy.type || 'direct'
    const auth = [t(p.auth), p.keyType, p.keyName, p.publicPreview,
      t(p.needsPassphrase ? 'keyNeedsPhrase' : p.saved ? 'saved' : 'unsaved')].filter(Boolean).join(' · ')
    const address = endpoint(p)
    const note = [p.name, address, status, p.tags?.map(tag => tag.name).join(', '), p.folder, auth, t(proxy)].filter(Boolean).join(' · ')
    const summary = h(Fragment, null,
      h('span', { className: 'ss-alias' }, h('span', { className: 'ss-hostIcon' }, icon('server', 15),
        active && h('i', { className: 'ss-dot' + (online ? '' : ' ss-busy') })),
        h('strong', { dir: 'auto', title: note }, profileListName(p.name))),
      h('span', { className: 'ss-address', dir: 'ltr', title: busy ? undefined : address }, address),
      p.keyId && h('span', { className: 'ss-keyType', 'data-compact': compact, dir: 'ltr',
        title: keyTypeText(t, profileKeyInfo(p)) }, p.keyType || icon('key', 12)),
      compact && h(TagBadges, { t, tags: p.tags, compact }),
      compact && h('span', { className: 'ss-itemEnd', 'aria-hidden': true },
        !active && proxy !== 'direct' && h('small', { title: t(proxy) }, icon('network', 13)),
        active ? h('small', { className: 'ss-accent' }, t('another')) : icon('arrow', 14)))
    const tagTitle = `${t('tgEdit')} · ${p.name}`
    const tagButton = !compact && h('button', { type: 'button', className: 'ss-btn ss-rowTags', disabled: busy,
      title: tagTitle, 'aria-label': tagTitle, 'aria-haspopup': 'dialog',
      onClick: e => show('tgEdit', p, { anchor: e.currentTarget }) },
      p.tags?.length ? h(TagBadges, { t, tags: p.tags }) : h(Fragment, null, icon('tag', 13), h('span', null, t('tgAdd'))))
    return h(Fragment, null,
      movable && h('button', { type: 'button', className: 'ss-btn ss-grip', disabled: busy,
        'aria-label': `${t('moveProfile')} · ${p.name}`, title: t('dragProfile'),
        onClick: () => show('moveProfile', p, { folder: p.folder }) }, icon('drag', 14)),
      h('button', { type: 'button', className: 'ss-btn ss-entry', title: busy ? undefined : note, disabled: busy,
        'aria-keyshortcuts': !compact ? 'Control+C Meta+C' : undefined,
        'aria-label': `${t(compact ? active ? 'another' : 'connect' : 'details')} · ${note}`,
        onClick: () => compact ? start(p) : show('details', p) }, summary),
      !compact && h(Fragment, null, tagButton, h('span', { className: 'ss-profileMeta' },
          section === 'recent' && p.folder && h('small', { className: 'ss-path', title: p.folder }, p.folder),
          proxy !== 'direct' && h('span', { title: t(proxy), 'aria-label': t(proxy) }, icon('network', 14)),
          h('span', { className: !p.saved ? 'ss-auth ss-unsaved' : p.keyType ? 'ss-auth ss-authKey' : 'ss-auth', title: auth, 'aria-label': auth },
            icon(p.auth === 'key' ? 'key' : 'lock', 13), p.keyType || t(p.saved ? p.auth : 'unsaved'))),
        h('div', { className: 'ss-itemTools' },
          ib('copy', `${t('copyProfile')} · ${p.name}`, () => copy(p), busy),
          ib('edit', `${t('edit')} · ${p.name}`, () => show('editTitle', p), busy),
          ib('dots', `${t('details')} · ${p.name}`, () => show('details', p), busy),
          canConnect && button(withIcon(active ? 'plus' : 'ssh', t(active ? 'another' : 'connect'), 14),
            () => start(p), 'ss-connect', busy, `${t(active ? 'another' : 'connect')} · ${p.name} · ${address}`))))
})

const FolderContents = React.memo(function FolderContents({ t, path, name, count, open, setFolded, compact, depth,
  busy, show, copied, paste }) {
    function toggle() {
      setFolded(old => {
        const next = new Set(old)
        if (next.has(path)) next.delete(path); else next.add(path)
        return next
      })
    }
    const action = (type, glyph, text = type) => ib(glyph, `${t(text)} · ${path}`, () => show(type, null, { folder: path }), busy)
    return h(Fragment, null,
        h('button', { type: 'button', className: 'ss-btn ss-folder', 'aria-expanded': open, onClick: toggle,
          onKeyDown(e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            if (open === (e.key === 'ArrowLeft')) toggle()
          }, title: path }, icon(open ? 'down' : 'step', 13), icon(open ? 'folderOpen' : 'folder'),
        h('span', { dir: 'auto' }, name), h('small', null, count)),
        !compact && h('div', { className: 'ss-folderTools' },
          copied && ib('paste', `${t('pasteInto')} · ${path}`, () => paste(path), busy),
          action('new', 'plus'),
          depth < 5 && action('addFolder', 'folderAdd', 'addChild'), action('editFolder', 'edit'), action('removeFolder', 'bin', 'unfolder')))
})

function ProfileList({ t, state, a, compact, controls, organization }) {
  const { q, section, folded, setFolded, root } = controls
  const show = useViewEvent(a.show), start = useViewEvent(a.start)
  const copy = useViewEvent(organization?.copy), paste = useViewEvent(organization?.paste)
  const locale = t('title'), busy = a.busy, canConnect = state.session !== 'manager'
  const movable = !!organization && state.folders.length > 0
  const terminals = React.useMemo(() => {
    const byProfile = new Map()
    for (const e of state.terminals) {
      if (!byProfile.has(e.profileId)) byProfile.set(e.profileId, [])
      byProfile.get(e.profileId).push(e)
    }
    return byProfile
  }, [state.terminals])
  function leaf(p, depth) {
    const links = terminals.get(p.id)?.filter(e => profileMatchesTerminal(p, e))
    const active = !!links?.length, online = active && links.some(e => e.state === 'online')
    const status = active ? [...new Set(links.map(e => t(e.state)))].join(' / ') : ''
    return h('li', { key: p.id, className: 'ss-profile', style: { '--ss-depth': depth },
      ...(organization && organization.sourceProps(p)) },
      h(ProfileContents, { t, locale, p, active, online, status, section, compact, canConnect, movable, busy, show, start, copy }))
  }
  function folder(node, depth) {
    const { path, folders, items, name, count } = node
    const open = !folded.has(path)
    return h('li', { key: 'folder:' + path, className: 'ss-branch', style: { '--ss-depth': depth } },
      h('div', { className: 'ss-folderRow', ...organization?.dropProps(path),
        onKeyDown: e => organization?.shortcuts(e, null, path) },
        h(FolderContents, { t, locale, path, name, count, open, setFolded, compact, depth, busy, show, copied: !!organization?.copied, paste })),
      open && h('ul', { className: 'ss-children' }, folders.map(f => folder(f, depth + 1)), items.map(p => leaf(p, depth + 1)),
        !count && !folders.length && h('li', { className: 'ss-emptyFolder' }, compact ? null :
          button(withIcon('plus', t('new')), () => a.show('new', null, { folder: path }), 'ss-text', a.busy))))
  }
  if (!root.count && !root.folders.length) return h('div', { className: 'ss-noMatch' },
    hint(t(q || controls.tag || section !== 'all' ? 'noResults' : 'empty')),
    (q || controls.tag || section !== 'all') && button(t('clearFilter'), controls.clear, 'ss-text ss-accent'))
  return h('ul', { className: 'ss-library', 'aria-label': locale },
    root.folders.map(f => folder(f, 0)), root.items.map(p => leaf(p, 0)))
}

function useLibraryView(state, quick = false, visible = true) {
  const [q, setQuery] = useState('')
  const [section, setSection] = useState('all')
  const [tag, setTag] = useState('')
  const known = quick ? null : tagCatalog(state.profiles)
  const activeTag = known?.has(tag) ? tag : ''
  useEffect(() => { if (tag && !activeTag) setTag('') }, [tag, activeTag])
  const [normal, setNormal] = useState(new Set())
  const [filtered, setFiltered] = useState(new Set())
  const searching = !!activeTag || q.trim() !== ''
  const setQ = React.useCallback(value => { setQuery(value); setFiltered(old => old.size ? new Set() : old) }, [])
  const selectTag = React.useCallback(name => { setTag(name); setFiltered(old => old.size ? new Set() : old) }, [])
  const selectSection = key => { setSection(key); setQ('') }
  const clear = () => { setTag(''); selectSection('all') }
  const root = React.useMemo(() => visible ? libraryTree(state.profiles, state.folders, section, q, activeTag) : null,
    [visible, state.profiles, state.folders, section, q, activeTag])
  const folded = searching ? filtered : normal
  const setFolded = searching ? setFiltered : setNormal
  const anyClosed = folded.size > 0
  function reveal(p) {
    clear()
    if (p?.folder) setNormal(old => new Set([...old].filter(f => p.folder !== f && !p.folder.startsWith(f + '/'))))
  }
  useEffect(() => {
    if (!state.unlocked) { clear(); setNormal(new Set()) }
  }, [state.unlocked])
  const tabs = (t, busy, organization) => h('div', { className: 'ss-filters', role: 'group', 'aria-label': t('filter') },
    ...[['all', 'server'], ['recent', 'recent'], ...(!quick && (state.folders.length || section === 'ungrouped') ? [['ungrouped', 'folder']] : [])]
      .map(([key, glyph]) => h('button', { type: 'button', key, onClick: () => selectSection(key), 'aria-pressed': section === key,
        ...(key === 'ungrouped' && organization && { ...organization.dropProps(''), onKeyDown: e => organization.shortcuts(e, null, '') }),
        className: 'ss-btn ss-filter', disabled: busy }, icon(glyph, 14), t(key), key === 'all' && h('small', null, state.profiles.length))),
    !quick && known.size > 0 && h(TagFilter, { t, locale: t('filterTags'), known, value: activeTag, onChange: selectTag }))
  const collapse = t => root.folders.length > 0 && ib(anyClosed ? 'expandAll' : 'collapseAll', t(anyClosed ? 'expandAll' : 'collapseAll'),
    () => setFolded(anyClosed ? new Set() : new Set(state.folders)))
  return { q, setQ, section, tag, root, folded, setFolded, tabs, collapse, clear, reveal }
}

function Connections({ t, terminals, a }) {
  if (!terminals.length) return null
  return h('div', { className: 'ss-connections', 'aria-label': t('terminals') },
    terminals.map(e => {
      const label = `${t('switchTab')} · ${terminalName(e)} · ${e.target} · ${e.terminalId} · ${t(e.state)}`
      return h('button', { key: e.terminalId, className: 'ss-btn ss-live', type: 'button', disabled: a.busy,
        onClick: () => a.pick(e), title: label, 'aria-label': label },
      h('i', { className: 'ss-dot' + (e.state === 'online' && !e.busy ? '' : ' ss-busy') }),
      h('span', null, terminalName({ number: e.number, name: profileListName(e.name) })), e.keyType && h('small', null, e.keyType),
      e.state !== 'online' && h('small', null, t(e.state)), icon('arrow', 13))
    }))
}

function Manager({ t, session, pool, Portal, goChat, openBoard }) {
  const [state, feed] = useFeed(pool, session, 'library')
  const gate = useLibrary(state, feed, true)
  const view = useLibraryView(state)
  const a = useActions({ t, feed, state, onConnected: () => { goChat(); openBoard(session) }, onSaved: view.reveal })
  const organization = useOrganization({ t, state, a, view })
  const empty = !state.profiles.length && !state.folders.length
  const add = () => a.show('new')
  const newButton = () => button(withIcon('plus', t('new')), add, 'ss-primary', a.busy)
  const folderButton = () => button(withIcon('folderAdd', t('addFolder')), () => a.show('addFolder'), 'ss-plain', a.busy)
  const backup = () => a.show('backup')
  return h('div', { className: 'ss ss-page', ...guard, onKeyDown(e) {
    e.stopPropagation()
    if (a.dialog || e.target.closest('input, textarea, [contenteditable], [role=combobox]')) return
    organization.shortcuts(e, null)
  } }, h('style', null, css),
    h('div', { className: 'ss-shell' },
      h('header', { className: 'ss-pageHead' },
        h('div', { className: 'ss-hgroup' }, ib('back', t('back'), goChat), heading(t('title')),
          !gate && h('button', { type: 'button', className: 'ss-btn ss-keyLaunch', 'aria-haspopup': 'dialog',
            onClick: () => a.show('sshKeys'), disabled: a.busy }, withIcon('key', t('sshKeys')))),
        !gate && h('div', { className: 'ss-tools' }, ib('settings', t('settings'), () => a.show('settings'), a.busy),
          button(withIcon('transfer', t('backup')), backup, 'ss-ghost ss-small', a.busy),
          ib('shield', t('protect'), () => a.show('protect'), a.busy),
          state.unlocked && ib('lock', t('lock'), a.lock, a.busy),
          !empty && h(Fragment, null, h('span', { className: 'ss-divider' }), folderButton(), newButton()))),
      gate ? h('section', { className: 'ss-locked' }, icon('lock', 23), h(Master, { t, state, feed, gate }),
        compatibleHost(state) && gate !== 'working' && !state.elsewhere && h(LockedDataFolder, { t, feed })) :
        h('section', { className: 'ss-listPane' },
          state.cleanupWarning && alertBox(t('cleanupWarning')), state.migrationWarning && alertBox(t('migrationWarning')),
          !a.dialog && a.message,
          empty ? h('div', { className: 'ss-empty' }, h('div', { className: 'ss-emptyArt', 'aria-hidden': true }, icon('server', 52), icon('ssh', 31)),
            heading(t('empty')), row(newButton(), folderButton()), button(withIcon('transfer', t('importProfiles')), backup, 'ss-ghost ss-small', a.busy)) :
            h(Fragment, null,
              h(Connections, { t, a, terminals: state.terminals }),
              h('div', { className: 'ss-toolbar' }, view.tabs(t, a.busy, organization),
                h('div', { className: 'ss-tools' }, searchBox(t, view.q, view.setQ), view.collapse(t), ib('refresh', t('refresh'), feed.refresh, a.busy))),
              organization.clipboard,
              session === 'manager' && hint(t('noChat')),
              h(ProfileList, { t, state, a, controls: view, organization })))),
    a.dialog && h(Portal, null, a.renderDialog(organization)))
}

Object.assign(words, {
  resizeCommand: ['拖动或按 ↑ ↓ 调整命令框高度，双击还原', 'Drag or press ↑ / ↓ to resize the command box. Double-click to reset.'],
  commandHeight: ['{n} 像素', '{n} pixels'],
  sendingInput: ['正在发送终端输入…', 'Sending terminal input…'],
  pasteHelp: ['粘贴：Ctrl+V、Ctrl+Shift+V 或 Shift+Insert，macOS 用 ⌘V', 'Paste: Ctrl+V, Ctrl+Shift+V or Shift+Insert. On macOS use ⌘V.'],
  pasteFailed: ['无法读取剪贴板，请使用系统菜单中的「粘贴」。', 'Could not read the clipboard. Use Paste from the system menu.'],
})

// Consume only one terminal's cursor. The active selection never redirects an
// in-flight command, and changing tabs cannot replay keystrokes into another PTY.
async function follow(session, id, shellId, signal, accept, after = 0) {
  while (!signal.aborted) {
    const batch = await rpc(session, 'events', { terminalId: id, shellId, after }, signal)
    if (signal.aborted) return
    after = batch.cursor
    if (batch.events.length || batch.lost) await accept(batch)
    if (batch.closed) return
  }
}
function logLabel(event, t) {
  if (event.kind === 'interrupted') return `\n── ${t('interrupted')} · ${t('generation', { n: event.generation })} · ${new Date(event.time).toLocaleTimeString()} ──\n${event.outcomeUnknown ? t('outcomeUnknown') + '\n' : ''}`
  if (event.kind === 'restored') return `\n── ${t('restored')} · ${t('generation', { n: event.generation })} · ${new Date(event.time).toLocaleTimeString()} ──\n${t('fresh')}\n`
  if (event.kind === 'retryFailed') return `\n${t('retryFailed')} · ${t(Object.hasOwn(words, event.code) ? event.code : 'lost')}\n`
  if (event.kind === 'command') return `[${t(event.source)} · ${new Date(event.time).toLocaleTimeString()}] $ ${event.text}\n`
  if (event.kind === 'exit') return `\n${t('exit')} ${event.exitCode ?? event.signal ?? t('unknown')} · ${event.durationMs} ms${event.truncated ? ' · ' + t('truncated') : ''}\n`
  if (event.kind === 'closed') return `\n${t('disconnected')} · ${t(Object.hasOwn(words, event.code) ? event.code : 'lost')}\n`
  if (event.kind === 'error') return `\n${t(Object.hasOwn(words, event.code) ? event.code : 'internal')}\n`
  if (event.kind === 'connected') return `${t('connected')} · ${new Date(event.time).toLocaleTimeString()}\n`
  return event.text
}
const ActivityLine = React.memo(function ActivityLine({ event: e, t }) {
  const className = e.kind === 'command' ? 'ss-accent' :
    ['stderr', 'error', 'interrupted', 'retryFailed'].includes(e.kind) || (e.kind === 'exit' && e.exitCode !== 0) ? 'ss-bad' :
    e.kind === 'stdout' ? '' : 'ss-dim'
  return h('span', { className }, logLabel(e, t))
})

const Activity = React.memo(function Activity({ t, session, id, displayError, locale }) {
  const [events, setEvents] = useState([])
  const [lost, setLost] = useState(false)
  const log = useRef(null), pinned = useRef(true)
  useEffect(() => {
    const c = new AbortController()
    follow(session, id, undefined, c.signal, batch => {
      if (batch.lost) setLost(true)
      setEvents(previous => {
        let all = (batch.lost ? [] : previous).concat(batch.events)
        let length = 0, at = all.length
        while (at && all.length - at < 1200 && (length += all[at - 1].text.length) <= 262144) --at
        return at ? all.slice(at) : all
      })
    }).catch(e => { if (!c.signal.aborted) displayError(errCode(e)) })
    return () => c.abort()
  }, [session, id])
  useLayoutEffect(() => {
    const el = log.current
    if (el && pinned.current) el.scrollTop = el.scrollHeight
  }, [events])
  useLayoutEffect(() => {
    const el = log.current
    const observer = new ResizeObserver(() => { if (pinned.current) el.scrollTop = el.scrollHeight })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const text = () => events.map(e => logLabel(e, t)).join('')
  return h('div', { className: 'ss-logbox' },
    ib('copy', t('copy'), () => navigator.clipboard.writeText(text()).catch(() => displayError('copyFailed'))),
    h('pre', { className: 'ss-log', ref: log, tabIndex: 0, dir: 'ltr', 'aria-label': t('activity'),
      onScroll(e) { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 35 } },
      (lost || events[0]?.seq > 1) && `${t('historyLost')}\n`,
      events.map(e => h(ActivityLine, { key: e.seq, event: e, t, locale }))))
})

let TerminalClass
function Shell({ t, session, entry, theme, inputs }) {
  const mac = /Mac|iPad|iPhone|iPod/.test(navigator.platform)
  const host = useRef(null)
  const paintTheme = useRef(null)
  const [paused, setPaused] = useState('')
  const [sending, setSending] = useState(false)
  const [pasteFailed, setPasteFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const { terminalId, shellId, generation } = entry
  useLayoutEffect(() => { paintTheme.current?.() }, [theme])
  useLayoutEffect(() => {
    const el = host.current
    const c = new AbortController()
    const signal = c.signal
    let term, frame, timer, observer, inflight, sequence, armed = false
    const ready = () => !signal.aborted && armed && el.contains(el.ownerDocument.activeElement)
    const view = el.ownerDocument.defaultView
    const clipboard = shellPasteHandlers({
      mac, ready,
      readText: () => view.navigator.clipboard.readText(),
      insert(text) { setPasteFailed(false); term.paste(text) },
      unavailable: () => setPasteFailed(true),
    })
    const mount = () => {
      if (signal.aborted || !el.clientWidth || !el.clientHeight) return
      if (term) { fit(); return }
      try {
        TerminalClass ??= terminalClass()
        const colors = () => {
          const appearance = getComputedStyle(el)
          return { foreground: appearance.color, background: appearance.backgroundColor, cursor: appearance.color,
            cursorAccent: appearance.backgroundColor, selectionBackground: appearance.getPropertyValue('--dsw-alias-border-l2').trim() }
        }
        term = new TerminalClass({ allowProposedApi: false, logLevel: 'off', linkHandler: { activate() {} }, disableStdin: true,
          scrollback: 1200, cursorBlink: true, fontSize: 13, fontFamily: 'Consolas, ui-monospace, monospace',
          windowOptions: {}, minimumContrastRatio: 4.5, theme: colors(),
        })
        paintTheme.current = () => { term.options.theme = colors() }
        for (const osc of [0, 1, 2, 4, 7, 8, 9, 10, 11, 12, 22, 50, 52, 104, 110, 111, 112, 1337]) {
          term.parser.registerOscHandler(osc, () => true)
        }
        // Suppress title/window requests and device/position replies, including
        // those generated while a previous screen is replayed on remount.
        for (const final of ['t', 'n', 'c']) {
          for (const prefix of ['', '?', '>']) term.parser.registerCsiHandler({ final, ...(prefix ? { prefix } : {}) }, () => true)
        }
        term.parser.registerCsiHandler({ intermediates: '$', final: 'p' }, () => true)
        term.parser.registerCsiHandler({ prefix: '?', intermediates: '$', final: 'p' }, () => true)
        term.parser.registerDcsHandler({ intermediates: '$', final: 'q' }, () => true)
        term.open(el)
        fit()
        term.onData(text => {
          if (!text || !ready()) return
          clipboard.cancel()
          const task = inputs.send({ terminalId, generation, shellId }, sequence, text)
          if (task !== inflight) track(task).catch(stop)
        })
        replay().catch(stop)
      } catch (e) { stop(e) }
    }
    async function replay() {
      const paint = async batch => {
        if (batch.lost) { term.reset(); term.writeln(t('historyLost')) }
        if (batch.events.length) await new Promise(resolve => term.write(batch.events.map(x => x.text).join(''), resolve))
      }
      const previous = inputs.current(shellId)
      if (previous) await track(previous)
      if (signal.aborted) return
      const first = await rpc(session, 'events', { terminalId, shellId, initial: true }, signal)
      if (signal.aborted) return
      if (first.closed) return stop(new Error('shellClosed'))
      await paint(first)
      if (signal.aborted) return
      sequence = first.inputSeq
      // Never steal keyboard focus on connect, expand, tab switch or reconnect.
      // Even after replay the user must deliberately focus this terminal.
      term.options.disableStdin = false
      armed = true
      await follow(session, terminalId, shellId, signal, paint, first.cursor)
      if (!signal.aborted) stop(new Error('shellClosed'))
    }
    function fit() {
      if (!term || !el.clientWidth || !el.clientHeight) return
      const screen = el.querySelector('.xterm-screen')
      if (!screen?.clientWidth || !screen.clientHeight) return
      const w = screen.clientWidth / term.cols, h = screen.clientHeight / term.rows
      const cols = Math.max(10, Math.min(500, Math.floor((el.clientWidth - 17) / w)))
      const rows = Math.max(2, Math.min(250, Math.floor(el.clientHeight / h)))
      if (cols === term.cols && rows === term.rows) return
      term.resize(cols, rows)
      rpc(session, 'shellResize', { terminalId, generation, shellId, cols, rows }, signal).catch(stop)
    }
    function stop(e) {
      if (signal.aborted) return
      setPaused(errCode(e))
      setSending(false)
      c.abort()
      inputs.cancel(shellId)
      if (term) term.options.disableStdin = true
    }
    async function track(task) {
      inflight = task
      timer = setTimeout(() => setSending(true), 180)
      try { sequence = await task }
      finally {
        clearTimeout(timer)
        inflight = undefined
        if (!signal.aborted) setSending(false)
      }
    }
    const capture = { capture: true, signal }
    el.addEventListener('keydown', clipboard.keydown, capture)
    el.addEventListener('keyup', clipboard.keyup, capture)
    el.addEventListener('paste', clipboard.paste, capture)
    el.addEventListener('focusout', clipboard.cancel, capture)
    view.addEventListener('blur', clipboard.cancel, { signal })
    observer = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(mount) })
    observer.observe(el)
    mount()
    return () => {
      paintTheme.current = null; armed = false; c.abort(); observer.disconnect(); cancelAnimationFrame(frame); clearTimeout(timer)
      term?.dispose()
    }
  }, [session, terminalId, generation, shellId, attempt, inputs, mac])
  return h(Fragment, null,
    sending && progress(t('sendingInput')),
    pasteFailed && alertBox(t('pasteFailed'), ib('close', t('close'), () => setPasteFailed(false))),
    paused && alertBox(`${t('pausedInput')} · ${t(paused)}`, button(withIcon('refresh', t('reloadShell')), () => {
      setPaused(''); setAttempt(n => n + 1)
    }, 'ss-small')),
    h('div', { className: 'lssh-pty', ref: host, role: 'group', 'aria-label': t('interactive'), dir: 'ltr',
      'aria-keyshortcuts': mac ? 'Meta+V Meta+Shift+V Shift+Insert' : 'Control+V Control+Shift+V Shift+Insert' }))
}

function CommandBox({ t, entry, feed, job }) {
  const tabKey = terminalKey(entry)
  const { drafts } = feed
  const [text, setText] = useState(() => drafts.get(tabKey)?.text || '')
  const [preferred, setPreferred] = useState(() => drafts.get(tabKey)?.height)
  const [space, setSpace] = useState(0)
  const grip = useRef(null), drag = useRef(null), id = React.useId()
  const bounds = commandBounds(space)
  const height = commandHeight(bounds, preferred)
  const busy = entry.busy || !!job.busy
  useLayoutEffect(() => {
    // Measure the stable flex allocation, not the textarea being dragged. A
    // temporary split or warning must not overwrite the user's preferred size.
    const handle = grip.current, area = handle.parentElement
    const measure = () => setSpace(area.clientHeight - handle.offsetHeight)
    const observer = new ResizeObserver(measure)
    observer.observe(area); observer.observe(handle); measure()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (feed.get().terminals.some(e => terminalKey(e) === tabKey && e.state === 'online')) drafts.set(tabKey, { text, height: preferred })
    else drafts.delete(tabKey)
  }, [tabKey, text, preferred, feed])
  function execute() {
    if (busy || !text.trim()) return
    // Switching or collapsing tabs must not cancel a command. Disconnect
    // still closes the exact SSH transport that received the request.
    job.run('running', async () => {
      await feed.act('exec', { terminalId: entry.terminalId, generation: entry.generation, command: text })
    })
  }
  function endDrag(e) { if (drag.current?.id === e.pointerId) drag.current = null }
  return h(Fragment, null,
    h('div', { ref: grip, className: 'ss-commandGrip', role: 'separator', tabIndex: 0,
      title: t('resizeCommand'), 'aria-label': `${t('resizeCommand')} · ${terminalName(entry)}`,
      'aria-controls': id, 'aria-orientation': 'horizontal', 'aria-valuenow': height,
      'aria-valuemin': bounds.min, 'aria-valuemax': bounds.max, 'aria-valuetext': t('commandHeight', { n: height }),
      onPointerDown(e) {
        if (e.button !== 0 || drag.current) return
        e.preventDefault(); e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { id: e.pointerId, y: e.clientY, height }
      },
      onPointerMove(e) {
        const start = drag.current
        if (start?.id === e.pointerId) setPreferred(commandHeight(bounds, start.height, e.clientY - start.y))
      },
      onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag,
      onDoubleClick() { setPreferred(bounds.min) },
      onKeyDown(e) {
        const next = commandHeight(bounds, height, e.key)
        if (next === undefined) return
        e.preventDefault(); e.stopPropagation(); setPreferred(next)
      },
    }, h('span', null, icon('drag', 18))),
    h('div', { className: 'ss-command', style: { height } },
      h('textarea', { id, value: text, className: 'ss-control', placeholder: t('runHint'), title: t('runHint'),
        'aria-label': t('command') + ' · ' + terminalName(entry), autoComplete: 'off', rows: 1, spellCheck: false, dir: 'ltr', disabled: busy,
        onChange: e => setText(e.target.value), onKeyDown(e) {
          e.stopPropagation()
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); execute() }
        } }), button(withIcon('arrow', t('run')), execute, 'ss-primary', busy || !text.trim())))
}

function ConsoleTab({ t, entry, state, feed, theme, onDisconnect, zoom, closePane }) {
  const tabKey = terminalKey(entry)
  const [copied, setCopied] = useState(false)
  const job = useJob()
  const { terminalId, shellId, generation } = entry
  const usable = entry.state === 'online'
  const mode = state.views[tabKey]
  const shell = usable && shellId && mode === shellId
  const ports = usable && mode === 'ports'
  const listening = entry.forwards?.some(f => f.bound)
  const warning = entry.forwards?.some(f => f.error)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])
  function toggleShell() {
    if (shellId) { feed.view(entry, shellId); return }
    job.run('connecting', async signal => {
      const opened = await feed.act('shellOpen', { terminalId, generation, cols: 80, rows: 14 }, signal)
      if (!signal.aborted) { feed.view(entry, opened.shellId); feed.refresh() }
    })
  }
  function copyId() {
    navigator.clipboard.writeText(terminalId).then(() => setCopied(true)).catch(() => job.setError('copyFailed'))
  }
  function switchMode(name, active, action, extra) {
    return h('button', { type: 'button', 'aria-pressed': !!active, onClick: action, disabled: !!job.busy && !entry.busy,
      className: 'ss-btn ss-filter', title: name === 'interactive' ? t('pasteHelp') : t(name === 'ports' ? 'forward' : name) }, t(name), extra)
  }
  const meta = [terminalName(entry), entry.target, entry.keyType, terminalId, t(entry.state), t('generation', { n: generation }), t(entry.route || 'direct')].filter(Boolean).join(' · ')
  return h('div', { className: 'ss-tabBody' },
    h('div', { className: 'ss-paneHead' },
      h('span', { className: 'ss-target', title: meta }, h('i', { className: usable && !entry.busy ? 'ss-dot' : 'ss-dot ss-busy' }),
        h('b', null, '#' + entry.number), h('span', { dir: 'ltr' }, entry.target)),
      ib(copied ? 'check' : 'copy', `${t(copied ? 'copied' : 'copyId')} · ${terminalId}`, copyId),
      zoom, closePane, button(icon('power', 15), onDisconnect, 'ss-icon ss-danger', false, `${t(entry.busy ? 'stop' : 'disconnect')} · ${terminalName(entry)}`)),
    usable && h('div', { className: 'ss-modeBar' },
      switchMode('activity', !shell && !ports, () => feed.view(entry, 'activity'), entry.busy && h('i', { className: 'ss-dot ss-busy' })),
      switchMode('interactive', shell, toggleShell, shellId && !shell && h('i', { className: 'ss-dot' })),
      switchMode('ports', ports, () => feed.view(entry, 'ports'), warning ? h('small', { className: 'ss-warn' }, '!') :
        listening && h('i', { className: 'ss-dot', 'aria-label': t('listening') })),
      shell && button(icon('close', 14), () => job.run('working', async signal => {
        await feed.act('shellClose', { terminalId, generation, shellId }, signal); feed.view(entry, 'activity'); feed.refresh()
      }), 'ss-icon ss-danger', !!job.busy, t('closeShell'))),
    alertBox(job.error && t(job.error), ib('close', t('close'), () => job.setError(''))),
    job.busy && progress(t(job.busy)),
    !usable && h(Reconnect, { t, entry, feed, state }),
    entry.interruption?.outcomeUnknown && hint(t('outcomeUnknown'), 'ss-warn'),
    ports ? h('div', { className: 'ss-portView' }, h(ForwardPanel, { key: tabKey, t, entry, feed })) :
      shell ? h(Shell, { key: shellId, session: state.session, t, entry, theme, inputs: feed.inputs }) :
      h('div', { className: 'ss-logArea' + (usable ? ' ss-withCommand' : '') },
        h(Activity, { session: state.session, t, locale: t('activity'), id: terminalId, displayError: job.setError }),
        usable && h(CommandBox, { t, entry, feed, job })),
    h('div', { className: 'ss-statusLine' }, h('span', { title: terminalId }, terminalId),
      h('span', null, t(entry.route || 'direct')),
      entry.keyType && h('span', { title: t('loginKey') }, entry.keyType),
      h('span', null, t('generation', { n: generation }))))
}

// Only one live renderer per chat. A second DSH pane may open the same page
// via its guide, but must not write to / resize the same PTY concurrently.
function SidebarTerminal({ t, sessionId, pool, manage, useTabInfo, useDocumentPortal, useTheme }) {
  const { tab } = useTabInfo()
  const [state, feed] = useFeed(pool, sessionId)
  const theme = useTheme(snapshot => snapshot.revision)
  const Portal = useDocumentPortal()
  const owner = useRef(Symbol('terminal-view'))
  const claim = () => feed.patch({ renderer: owner.current })
  useLayoutEffect(() => {
    if (!tab.visible) return
    if (!feed.get().renderer) claim()
    return () => {
      if (feed.get().renderer === owner.current) feed.patch({ renderer: null })
    }
  }, [tab.visible, feed])
  useEffect(() => {
    if (tab.visible && !state.renderer && !feed.get().renderer) claim()
  }, [state.renderer, tab.visible, feed])
  useEffect(() => tab.actions.bindCommands({ refresh: feed.refresh }), [feed, tab.actions])
  if (!tab.visible) return null
  return h('section', { ...guard, className: 'ss ss-workbench', 'aria-label': t('board') }, h('style', null, css),
    state.renderer === owner.current ? h(TerminalWorkspace, { t, theme, feed, state, manage, Portal, requested: tab.navigation.revision > 0 }) :
      state.renderer && h('div', { className: 'ss-noMatch' }, button(withIcon('rail', t('showHere')), claim, 'ss-ghost')))
}

function SplitHandle({ t, board, update }) {
  const across = board.axis === 'columns'
  const drag = useRef(null)
  const resize = value => update({ ratio: clampSplit(value) })
  return h('div', { className: 'ss-sash', role: 'separator', tabIndex: 0,
    'aria-label': t('resizePanes'), 'aria-orientation': across ? 'vertical' : 'horizontal',
    'aria-valuenow': board.ratio, 'aria-valuemin': 20, 'aria-valuemax': 80,
    onPointerDown(e) {
      if (e.button !== 0) return
      e.preventDefault(); e.stopPropagation()
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { id: e.pointerId, bounds: e.currentTarget.parentElement.getBoundingClientRect() }
    },
    onPointerMove(e) {
      if (drag.current?.id !== e.pointerId) return
      const r = drag.current.bounds
      const fraction = across ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height
      if (Number.isFinite(fraction)) resize(100 * fraction)
    },
    onLostPointerCapture() { drag.current = null }, onDoubleClick() { resize(50) },
    onKeyDown(e) {
      const amount = { ArrowLeft: -5, ArrowRight: 5, ArrowUp: -5, ArrowDown: 5 }[e.key]
      if (!amount && e.key !== 'Home' && e.key !== 'End') return
      e.preventDefault(); e.stopPropagation()
      resize(amount ? board.ratio + amount : e.key === 'Home' ? 20 : 80)
    },
  })
}

function TerminalPicker({ t, state, a, manage, pick }) {
  const view = useLibraryView(state, true)
  const needle = view.q.trim().toLowerCase()
  const others = state.terminals.filter(e => !state.board.slots.includes(e.terminalId) &&
    (!needle || [terminalName(e), e.target, e.terminalId].join(' ').toLowerCase().includes(needle)))
  return h('div', { className: 'ss-picker ss-popover' },
    bar(title(t('newTerminal')), row(ib('menu', t('manage'), manage, a.busy),
      button(withIcon('plus', t('new')), () => a.show('new'), 'ss-small ss-plain', a.busy))),
    state.profiles.length > 0 && h(Fragment, null, searchBox(t, view.q, view.setQ),
      h(Connections, { t, terminals: others, a: { ...a, pick } }), bar(view.tabs(t, a.busy), view.collapse(t)),
      h(ProfileList, { t, state, a, compact: true, controls: view })),
    state.profiles.length === 0 && h('div', { className: 'ss-noMatch' }, icon('server', 26), hint(t('empty')),
      button(withIcon('transfer', t('importProfiles')), () => a.show('backup'), 'ss-ghost', a.busy)))
}

function TerminalWorkspace({ t, theme, state, feed, manage, Portal, requested }) {
  const { terminals, board } = state
  const strip = useRef(null)
  // A restored tab does not grant permission to consult the OS keyring.
  // The picker, guide and explicit unlock control are intentional user actions.
  const gate = useLibrary(state, feed, requested)
  const job = useJob()
  const [picker, setPicker] = useState(false)
  const [opening, setOpening] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [focusError, setFocusError] = useState('')
  const a = useActions({ t, state, feed, onConnected: () => setPicker(false) })
  const entryFor = id => terminals.find(e => e.terminalId === id)
  const selected = entryFor(board.slots[board.selected])
  const split = board.slots.length === 2
  const login = splitLogin(state, endpoint)
  const splitLabel = key => login ? `${t(key)} · ${t('newTerminal')} · ${selected.target}` : t(key)
  const update = diff => feed.patch({ board: { ...feed.get().board, ...diff } })
  const busy = a.busy || !!job.busy
  const pending = terminals.find(e => terminalKey(e) === confirm)
  const displayed = board.zoom ? [board.selected] : board.slots.map((_, i) => i)

  useLayoutEffect(() => {
    const area = strip.current, tab = area?.querySelector('[aria-pressed=true]')
    if (!tab) return
    const r = area.getBoundingClientRect(), b = tab.getBoundingClientRect()
    if (b.left < r.left) area.scrollLeft += b.left - r.left
    else if (b.right > r.right) area.scrollLeft += b.right - r.right
  }, [selected?.terminalId, terminals.length, gate])
  useEffect(() => { if (!pending) setConfirm(null) }, [pending])
  useEffect(() => { if (gate) setPicker(false) }, [gate])

  function selectPane(i, entry) {
    if (feed.get().board.selected === i && (!entry || entry.focused)) return
    update({ selected: i })
    if (entry) feed.focus(entry.terminalId).catch(e => setFocusError(errCode(e)))
  }
  function pick(entry) {
    setPicker(false)
    feed.show(entry.terminalId)
    feed.focus(entry.terminalId).catch(e => setFocusError(errCode(e)))
  }
  async function divide(axis) {
    // Two rapid clicks can arrive before the new controls paint. Reserve the
    // empty slot synchronously, before useActions snapshots its destination.
    const current = feed.get()
    if (busy || a.dialog || current.board.slots !== board.slots || current.board.selected !== board.selected) return
    const next = splitTerminal(current.board, axis)
    const sibling = splitLogin(current, endpoint)
    feed.patch({ board: next })
    setPicker(false)
    if (!sibling) return
    if (!sibling.reusable) return a.show('connect', sibling.profile, { freshLogin: true })
    setOpening({ slots: next.slots, target: endpoint(sibling.profile) })
    try { await a.start(sibling.profile) }
    finally { setOpening(null) }
  }
  function merge(selected = board.selected) {
    const next = mergeTerminals({ ...board, selected })
    feed.patch({ board: next })
    const id = next.slots[0]
    if (id && !entryFor(id)?.focused) feed.focus(id).catch(e => setFocusError(errCode(e)))
  }
  function disconnect(entry) {
    if (terminalKey(entry) !== confirm && (entry.busy || entry.shellId || entry.forwards?.some(f => f.bound))) {
      setConfirm(terminalKey(entry)); return
    }
    setConfirm(null)
    job.run('working', async signal => {
      await feed.act('disconnect', { terminalId: entry.terminalId, generation: entry.generation }, signal)
    })
  }
  function pane(i) {
    const entry = entryFor(board.slots[i])
    const choose = () => selectPane(i, entry)
    const closePane = split && ib('close', t('closePane'), () => merge(1 - i), busy)
    const zoom = split && ib(board.zoom ? 'less' : 'more', t(board.zoom ? 'smaller' : 'bigger'),
      () => update({ selected: i, zoom: !board.zoom }), busy)
    const closed = !split && !entry && state.closed
    return h('section', { key: entry?.terminalId || 'pick-' + i, className: 'ss-pane' + (board.selected === i ? ' ss-currentPane' : ''),
      'aria-label': entry ? terminalName(entry) : t('chooseTerminal'), onPointerDownCapture: choose, onFocusCapture: choose },
      entry ? h(ConsoleTab, { key: terminalKey(entry), t, entry, state, feed, theme, onDisconnect: () => disconnect(entry), zoom, closePane }) :
        closed ? h(Fragment, null,
          bar(hint(`${terminalName(closed)} · ${t('disconnected')}`), ib('close', t('close'), () => feed.patch({ closed: null }))),
          h(Activity, { t, locale: t('activity'), session: state.session, id: closed.terminalId, displayError: job.setError })) :
          h(Fragment, null, split && h('div', { className: 'ss-blankBar' }, closePane),
            opening?.slots === board.slots ? h('div', { className: 'ss-noMatch' }, icon('ssh', 24), code(opening.target)) :
              h(TerminalPicker, { t, state, a, manage, pick })))
  }
  if (gate) return h('div', { className: 'ss-locked' }, h(Master, { t, state, feed, gate }))
  const visibleSplit = split && !board.zoom
  return h(Fragment, null,
    h('div', { className: 'ss-consoleBar' },
      h('div', { ref: strip, className: 'ss-tabs', role: 'group', 'aria-label': t('terminals') },
        terminals.length ? terminals.map(e => h('button', { type: 'button', key: e.terminalId, className: 'ss-btn ss-tab',
          'aria-pressed': selected === e, onClick: () => pick(e), disabled: busy,
          title: [terminalName(e), e.target, e.terminalId, t(e.busy ? 'running' : e.state)].join(' · ') },
        h('i', { className: 'ss-dot' + (e.busy || e.state !== 'online' ? ' ss-busy' : '') }),
        h('span', null, terminalName(e)))) : h('span', { className: 'ss-tabsLabel' }, t('terminal'))),
      h('div', { className: 'ss-tools' },
        ib('plus', t('newTerminal'), () => {
          if (state.closed) feed.patch({ closed: null })
          else if (!state.profiles.length && !split) a.show('new')
          else setPicker(true)
        }, busy),
        (!split || board.axis !== 'rows') && ib('splitRows', splitLabel('splitBelow'), () => divide('rows'), busy),
        (!split || board.axis !== 'columns') && ib('splitCols', splitLabel('splitRight'), () => divide('columns'), busy),
        split && ib('merge', t('mergePanes'), () => merge(), busy))),
    !a.dialog && !picker && a.message, job.busy && progress(t(job.busy)),
    alertBox((job.error || focusError) && t(job.error || focusError), ib('refresh', t('refresh'), () => {
      job.setError(''); setFocusError(''); feed.refresh()
    })),
    pending && h('div', { className: 'ss-confirm' }, hint(`${terminalName(pending)} · ${pending.target} — ${t('confirmDisconnect')}`, 'ss-warn'),
      row(button(t('cancel'), () => setConfirm(null), 'ss-small'), button(t('disconnect'), () => disconnect(pending), 'ss-small ss-danger', busy))),
    h('div', { className: 'ss-panes' + (visibleSplit ? ' ss-split ss-' + board.axis : ''),
      style: { '--ss-ratio': `${board.ratio}%` } }, pane(displayed[0]), visibleSplit && h(SplitHandle, { t, board, update }), visibleSplit && pane(1)),
    (picker || a.dialog) && h(Portal, null, a.dialog ? a.renderDialog() :
      h(Modal, { t, label: t('chooseTerminal'), busy: a.busy, close: () => setPicker(false) }, a.message,
        h(TerminalPicker, { t, state, a, manage, pick }))))
}

function Shortcut({ t, sessionId, useDocumentPortal, pool, manage, openBoard }) {
  const Portal = useDocumentPortal()
  const [state, feed] = useFeed(pool, sessionId, 'library')
  const [open, setOpen] = useState(false)
  const gate = useLibrary(state, feed, open)
  const view = useLibraryView(state, true, open && !gate)
  const anchor = useRef(null)
  const close = () => { setOpen(false); view.clear() }
  const launch = () => { close(); openBoard(sessionId) }
  const a = useActions({ t, state, feed, onConnected: launch, onSaved: view.reveal })
  const { terminals, profiles, folders, error } = state
  const current = terminals.find(x => x.focused) || terminals[0]
  const needle = view.q.trim().toLowerCase()
  const connected = open && needle ? terminals.filter(e => [terminalName(e), e.target, e.terminalId].join(' ').toLowerCase().includes(needle)) : terminals
  const locked = !state.loading && !state.unlocked && !state.canResume && state.configured
  const tooltip = [t('quick'), error ? t('uncertain') : current ? `${terminalName(current)} · ${current.target} · ${current.terminalId} · ${t(current.state)}` : locked ? t('locked') : ''].filter(Boolean).join(' · ')
  const contents = !open || (a.dialog && !gate) ? null : gate ? h(Master, { t, state, feed, gate }) : h(Fragment, null,
    profiles.length + folders.length > 0 && h(Fragment, null, searchBox(t, view.q, view.setQ, true),
      h(Connections, { t, a, terminals: connected }), bar(view.tabs(t, a.busy), view.collapse(t)),
      h('div', { className: 'ss-quickList' }, h(ProfileList, { t, state, a, controls: view, compact: true }))),
    h('div', { className: 'ss-quickFoot' },
      button(withIcon('menu', t('manage')), () => { close(); manage() }, 'ss-ghost', a.busy),
      row(ib('rail', t('showBoard'), launch, a.busy), state.unlocked && ib('lock', t('lock'), a.lock, a.busy),
        button(withIcon('plus', t('new')), () => a.show('new'), 'ss-primary', a.busy))))
  return h(Fragment, null, h('style', null, css),
    h('button', { type: 'button', ref: anchor, className: 'ss-trigger', 'aria-haspopup': 'dialog', 'aria-expanded': open,
      title: tooltip, 'aria-label': 'SSH · ' + tooltip, onClick() { setOpen(true); a.dismiss(); feed.refresh() } },
      icon('ssh', 15), 'SSH', error ? '?' : current ? h(Fragment, null, h('i', { className: current.state === 'online' ? 'ss-dot' : 'ss-dot ss-busy' }),
        h('span', { className: 'ss-current' }, terminalName(current)), terminals.length > 1 && `+${terminals.length - 1}`) :
        !!locked && icon('lock', 12), icon('down', 11)),
    current && h('button', { type: 'button', className: 'ss-trigger ss-showBoard', title: t('showBoard'),
      'aria-label': t('showBoard'), onClick: launch }, icon('rail', 15)),
    open && h(Portal, null, a.dialog && !gate ? a.renderDialog() :
      h(Modal, { t, label: t('quick'), anchor: anchor.current, busy: a.busy, close }, a.message, contents)))
}

function Main({ t, pool, goChat, openBoard, useSessions, useDocumentPortal }) {
  const Portal = useDocumentPortal()
  const session = useSessions(s => {
    const candidates = Object.values(s.byId).filter(item => item.retainedBy?.mainView > 0)
    return candidates.length === 1 ? candidates[0].id : 'manager'
  })
  return h(Manager, { t, session, pool, goChat, openBoard, Portal, key: session })
}

const plugin = {
  inject: ['slots', 'locale', 'layout', 'sidebarRight', 'sidebarRightTabs'],
  apply(ctx) {
    const pool = new Map()
    ctx.effect(() => () => { for (const feed of pool.values()) feed.stop(); pool.clear() })
    for (const [index, locale] of ['zh', 'en'].entries()) {
      const dict = Object.fromEntries(Object.entries(words).map(([k, pair]) => [k, pair[index]]))
      ctx.effect(() => ctx.locale.register(ns, locale, dict))
    }
    const t = ctx.locale.bind(ns)
    function register(name, options, component) {
      ctx.effect(() => ctx.slots.inject(name, () => ctx.slots.register({ name, ...options, locale: ns }, component)))
    }
    const goChat = () => ctx.layout.selectPanel(null)
    const manage = () => ctx.layout.selectPanel(panelKey)
    const sidebar = ctx.sidebarRight
    const tabId = '@local/dsh-ssh/workbench'
    const openBoard = sidebarOpener(sidebar, panelKey)
    ctx.effect(() => openBoard.dispose)
    ctx.effect(() => ctx.sidebarRightTabs.register({ id: tabId, kind: panelKey, title: () => t('board'),
      guide: [{ id: 'ssh', order: 21, title: () => t('board'), icon: ({ size }) => icon('ssh', size || 19) }],
    }))
    register('sidebar.right.pane.tab', { key: tabId }, props => h(SidebarTerminal, { ...props, pool, manage, key: props.sessionId }))
    register('sidebar.right.pane.tab.title', { key: tabId }, props => withIcon('ssh', props.t('board'), 15))
    register('main', { key: panelKey }, props => h(Main, { ...props, pool, goChat, openBoard }))
    register('sidebar.panellist', { id: panelKey, label: () => t('title'), order: 25 }, props => icon('ssh', props.owner?.size ?? 17))
    register('conversation.input.left', { id: panelKey, order: 15 }, props => h(Shortcut, {
      ...props, pool, key: props.sessionId, manage, openBoard,
    }))
  },
}

return plugin
}})
