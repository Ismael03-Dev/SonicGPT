module.exports = `
:root { --bg:#efeee9; --panel:#fff; --text:#1f1f1d; --muted:#77756d; --line:#e3e1d9; --soft:#f5f4ef; --user:#efede5; --accent:#2f6bff; --danger:#d9483b; --serif:Georgia,"Times New Roman",serif; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#1a1a18; --panel:#262624; --text:#f2f1ec; --muted:#a3a198; --line:#383731; --soft:#30302c; --user:#363530; } }
:root[data-theme="light"] { color-scheme:light; }
:root[data-theme="dark"] { color-scheme:dark; --bg:#1a1a18; --panel:#262624; --text:#f2f1ec; --muted:#a3a198; --line:#383731; --soft:#30302c; --user:#363530; }
:root[data-size="large"] .bubble { font-size:18px; }
.seg { display:flex; gap:6px; margin-bottom:8px; } .seg button { flex:1; padding:8px; border:1px solid var(--line); border-radius:10px; background:transparent; } .seg button.on { background:var(--text); color:var(--panel); }
#customInput { width:100%; min-height:70px; padding:10px; border:1px solid var(--line); border-radius:10px; background:var(--soft); color:var(--text); font:inherit; }
.cards { margin-top:14px; } .card { display:flex; gap:14px; padding:14px 0; border-bottom:1px solid var(--line); }
.card img { width:56px; height:56px; padding:10px; border-radius:14px; background:#fff; border:1px solid var(--line); flex-shrink:0; }
.card div { min-width:0; } .card a { display:block; color:var(--text); font-weight:600; text-decoration:underline dotted; text-underline-offset:4px; overflow-wrap:anywhere; }
.card a + a { font-weight:400; margin-top:4px; } .card p { margin:4px 0 0; font-size:13px; color:var(--muted); }
.gen { width:min(280px,75vw); } .gen b { display:block; margin-bottom:10px; font-weight:400; color:var(--muted); }
.gen div { position:relative; border-radius:20px; } .gen canvas { display:block; width:100%; height:auto; }
.gen em { position:absolute; right:10px; bottom:14px; font-style:normal; font-size:13px; padding:5px 12px; border-radius:999px; background:var(--soft); border:1px solid var(--line); }
.gen.late { position:relative; background:var(--soft); border-radius:20px; padding-top:46px; } .gen.late b { position:absolute; top:16px; left:20px; color:var(--text); font-weight:600; } .gen.late em { display:none; }
.katex-display { overflow-x:auto; overflow-y:hidden; padding:4px 0; }
.tablewrap { overflow-x:auto; margin:0 0 .8em; } .tablewrap table { border-collapse:collapse; } .tablewrap th, .tablewrap td { text-align:left; padding:8px 12px; border-bottom:1px solid var(--line); }
* { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
html, body { height:100%; margin:0; }
body { font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); overflow:hidden; }
button { font:inherit; color:inherit; cursor:pointer; }
.app { display:flex; height:100dvh; padding:10px; gap:10px; }
.sidebar { width:270px; flex-shrink:0; display:flex; flex-direction:column; padding:6px 4px; }
.side-top { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
.side-top img { width:34px; height:34px; border-radius:10px; object-fit:cover; }
.side-top b { font-family:var(--serif); font-size:20px; font-weight:500; }
.new-chat { display:flex; align-items:center; gap:10px; width:100%; padding:11px 14px; border:0; border-radius:14px; background:var(--text); color:var(--panel); font-weight:600; margin-bottom:14px; }
.conv-list { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:2px; }
.conv { display:flex; align-items:center; gap:6px; padding:10px 12px; border-radius:12px; font-size:14px; color:var(--muted); cursor:pointer; }
.conv:hover, .conv.active { background:var(--panel); color:var(--text); }
.conv span { flex:1; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.conv button { border:0; background:none; opacity:0; padding:2px 4px; border-radius:8px; color:var(--muted); }
.conv:hover button { opacity:1; }
.conv button:hover { color:var(--danger); }
.profile { display:flex; align-items:center; gap:10px; padding:12px 6px 4px; border-top:1px solid var(--line); font-size:13px; }
.profile img { width:32px; height:32px; border-radius:50%; object-fit:cover; background:var(--line); }
.profile span { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.profile button { border:1px solid var(--line); background:transparent; border-radius:10px; padding:6px 10px; font-size:12px; color:var(--muted); }
.panel { flex:1; min-width:0; display:flex; flex-direction:column; background:var(--panel); border-radius:24px; position:relative; overflow:hidden; box-shadow:0 1px 2px rgba(0,0,0,.04); }
.topbar { display:flex; align-items:center; justify-content:space-between; padding:14px 16px 0; min-height:56px; }
.round { width:40px; height:40px; border-radius:50%; border:0; background:var(--soft); display:grid; place-items:center; font-size:18px; }
.menu-btn { display:none; }
.scroll { flex:1; overflow-y:auto; padding:10px 20px 20px; }
.hero { display:none; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:14px; height:100%; padding-bottom:12vh; }
.hero img { width:60px; height:60px; border-radius:18px; object-fit:cover; }
.hero h2 { font-family:var(--serif); font-weight:400; font-size:clamp(26px,5vw,36px); margin:0; line-height:1.2; }
.hero small { color:var(--muted); background:var(--soft); padding:7px 14px; border-radius:999px; }
.empty .hero { display:flex; }
.empty #messages { display:none; }
#messages { max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:22px; }
.row { display:flex; flex-direction:column; max-width:100%; animation:rise .2s ease-out; }
.row.user { align-items:flex-end; }
.bubble { line-height:1.65; font-size:15.5px; word-wrap:break-word; overflow-wrap:anywhere; }
.bubble p { margin:0 0 .8em; } .bubble p:last-child { margin:0; }
.row.user .bubble { background:var(--user); padding:10px 16px; border-radius:20px; max-width:85%; }
.bubble pre { background:var(--soft); border:1px solid var(--line); padding:12px 14px; border-radius:12px; overflow-x:auto; font-size:13px; }
.bubble code { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:.9em; background:var(--soft); padding:1px 5px; border-radius:6px; }
.bubble pre code { background:none; padding:0; }
.bubble img { display:block; max-width:min(340px,100%); border-radius:14px; margin-top:10px; cursor:zoom-in; }
.row.error .bubble { color:var(--danger); }
.status { display:flex; align-items:center; gap:8px; color:var(--muted); font-size:14px; }
.dots { display:inline-flex; gap:3px; } .dots i { width:6px; height:6px; border-radius:50%; background:var(--muted); animation:bounce 1.2s infinite; } .dots i:nth-child(2){animation-delay:.15s} .dots i:nth-child(3){animation-delay:.3s}
.composer-wrap { padding:0 16px 16px; }
.composer { max-width:760px; margin:0 auto; border:1px solid var(--line); border-radius:24px; padding:12px 12px 10px 16px; background:var(--panel); box-shadow:0 2px 12px rgba(0,0,0,.05); }
.composer:focus-within { border-color:var(--muted); }
#textInput { width:100%; border:0; outline:0; resize:none; background:transparent; color:var(--text); font:inherit; font-size:16px; line-height:1.5; max-height:180px; padding:2px 0; }
.tools { display:flex; align-items:center; gap:8px; margin-top:6px; }
.tool { width:36px; height:36px; border-radius:50%; border:0; background:transparent; display:grid; place-items:center; font-size:18px; color:var(--muted); }
.tool:hover { background:var(--soft); }
.tool.rec { background:var(--danger); color:#fff; }
.chip { background:var(--soft); color:var(--muted); border-radius:999px; padding:7px 13px; font-size:13px; border:0; display:inline-flex; align-items:center; gap:6px; }
.spacer { flex:1; }
#sendBtn { width:38px; height:38px; border-radius:50%; border:0; background:var(--text); color:var(--panel); font-size:18px; display:grid; place-items:center; }
#sendBtn:disabled { opacity:.35; }
.preview { display:none; align-items:center; gap:8px; margin-bottom:8px; }
.preview.on { display:flex; }
.preview img { width:54px; height:54px; border-radius:12px; object-fit:cover; }
.preview button { border:0; background:var(--soft); border-radius:50%; width:24px; height:24px; }
.login { position:fixed; inset:0; z-index:50; display:none; flex-direction:column; align-items:center; justify-content:center; gap:16px; text-align:center; background:var(--bg); padding:20px; }
.login img { width:76px; height:76px; border-radius:22px; }
.login h2 { font-family:var(--serif); font-weight:400; font-size:30px; margin:0; }
.google-btn { display:flex; align-items:center; gap:10px; background:var(--text); color:var(--panel); padding:13px 22px; border-radius:14px; text-decoration:none; font-weight:600; }
.google-btn img { width:20px; height:20px; border-radius:50%; background:#fff; padding:2px; }
#lightbox { display:none; position:fixed; inset:0; background:rgba(0,0,0,.88); z-index:100; align-items:center; justify-content:center; flex-direction:column; gap:16px; }
#lightbox img { max-width:94%; max-height:80%; border-radius:12px; }
.lb-actions { display:flex; gap:10px; }
.lb-actions a, .lb-actions button { background:#fff; color:#111; border:0; padding:10px 18px; border-radius:12px; text-decoration:none; font-size:14px; }
.overlay { display:none; }
@keyframes rise { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:none; } }
@keyframes bounce { 0%,60%,100% { transform:translateY(0); opacity:.5; } 30% { transform:translateY(-4px); opacity:1; } }
@media (max-width: 860px) {
  .app { padding:0; gap:0; }
  .panel { border-radius:0; }
  .menu-btn { display:grid; }
  .sidebar { position:fixed; z-index:30; top:0; bottom:0; left:0; width:84%; max-width:310px; background:var(--bg); padding:16px 12px; transform:translateX(-102%); transition:transform .22s ease; }
  .sidebar.open { transform:none; }
  .overlay.on { display:block; position:fixed; inset:0; background:rgba(0,0,0,.35); z-index:20; }
}
.ico { width:20px; height:20px; flex-shrink:0; }
.new-chat .ico { width:18px; height:18px; }
.conv button .ico { width:16px; height:16px; }
.group-label { padding:14px 12px 6px; font-size:12px; font-weight:600; color:var(--muted); letter-spacing:.02em; }
.lead { color:var(--muted); max-width:420px; margin:0; line-height:1.5; }
.legal { color:var(--muted); font-size:12px; }
.suggest { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; width:100%; max-width:640px; margin-top:10px; }
.suggest button { text-align:left; border:1px solid var(--line); background:var(--panel); border-radius:16px; padding:13px 15px; display:flex; flex-direction:column; gap:4px; transition:background .15s, border-color .15s; }
.suggest button:hover { background:var(--soft); border-color:var(--muted); }
.suggest b { font-size:13.5px; }
.suggest span { font-size:13px; color:var(--muted); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.foot { max-width:760px; margin:8px auto 0; text-align:center; font-size:12px; color:var(--muted); }
.actions { display:flex; gap:4px; margin-top:6px; }
.copy, .retry { display:inline-flex; align-items:center; gap:6px; border:0; background:transparent; color:var(--muted); font-size:12.5px; padding:5px 8px; border-radius:8px; }
.copy:hover, .retry:hover { background:var(--soft); color:var(--text); }
.copy .ico, .retry .ico { width:15px; height:15px; }
.copy em, .retry em { font-style:normal; }
.code { margin:.4em 0 .9em; border:1px solid var(--line); border-radius:14px; overflow:hidden; background:var(--soft); }
.code-head { display:flex; align-items:center; justify-content:space-between; padding:4px 6px 4px 14px; font-size:12px; color:var(--muted); border-bottom:1px solid var(--line); }
.code pre { margin:0; border:0; border-radius:0; background:transparent; }
.bubble a { color:var(--accent); text-decoration:underline; text-underline-offset:2px; }
.bubble blockquote { margin:0 0 .8em; padding:2px 0 2px 14px; border-left:3px solid var(--line); color:var(--muted); }
.row.error .retry { align-self:flex-start; margin-top:4px; }
:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
.scroll { scroll-behavior:smooth; }
@media (max-width:560px) { .suggest { grid-template-columns:1fr; } .suggest span { -webkit-line-clamp:1; } }
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; scroll-behavior:auto !important; } }
.bubble.streaming .txt > p:last-child::after { content:""; display:inline-block; width:7px; height:1.05em; margin-left:3px; vertical-align:-3px; border-radius:2px; background:var(--text); animation:blink 1s steps(2) infinite; }
.bubble audio { display:block; margin-top:10px; max-width:100%; }
@keyframes blink { to { opacity:0; } }
.chip .ico { width:14px; height:14px; }
.model-wrap { position:relative; }
.menu { display:none; position:absolute; bottom:calc(100% + 8px); left:0; width:min(300px,82vw); background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:6px; box-shadow:0 8px 30px rgba(0,0,0,.14); z-index:15; }
.menu.open { display:block; }
.menu button { display:flex; align-items:center; gap:10px; width:100%; text-align:left; border:0; background:transparent; border-radius:12px; padding:10px 12px; }
.menu button:hover, .menu button.on { background:var(--soft); }
.menu button div { flex:1; display:flex; flex-direction:column; gap:2px; }
.menu b { font-size:14px; }
.menu span { font-size:12.5px; color:var(--muted); line-height:1.35; }
.menu .ico { width:16px; height:16px; color:var(--accent); }
.side-link { display:flex; align-items:center; gap:10px; width:100%; border:0; background:transparent; color:var(--muted); padding:10px 12px; border-radius:12px; margin-bottom:6px; font-size:14px; }
.side-link:hover { background:var(--panel); color:var(--text); }
.modal { display:none; position:fixed; inset:0; z-index:60; background:rgba(0,0,0,.45); align-items:center; justify-content:center; padding:14px; }
.modal.on { display:flex; }
.modal-card { width:min(580px,100%); max-height:90dvh; overflow-y:auto; background:var(--panel); border-radius:22px; padding:20px; }
.modal-head { display:flex; align-items:center; justify-content:space-between; }
.modal-head h3 { margin:0; font-family:var(--serif); font-weight:500; font-size:24px; }
.muted { color:var(--muted); font-size:14px; line-height:1.5; }
.keyform { display:flex; gap:8px; margin:14px 0; }
.keyform input { flex:1; min-width:0; border:1px solid var(--line); background:var(--panel); color:var(--text); border-radius:12px; padding:10px 12px; font:inherit; }
.keyform button { border:0; background:var(--text); color:var(--panel); border-radius:12px; padding:0 16px; font-weight:600; }
.newkey { background:var(--soft); border:1px solid var(--line); border-radius:14px; padding:12px; margin:12px 0; }
.newkey small { color:var(--muted); }
.newkey-row { display:flex; align-items:center; gap:8px; margin-top:8px; }
.newkey code { flex:1; min-width:0; overflow-x:auto; white-space:nowrap; font-size:13px; font-family:ui-monospace,Menlo,Consolas,monospace; }
.keylist { display:flex; flex-direction:column; gap:6px; }
.keyitem { display:flex; align-items:center; gap:10px; border:1px solid var(--line); border-radius:14px; padding:10px 12px; }
.keyitem div { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
.keyitem b { font-size:14px; }
.keyitem span { font-size:12.5px; color:var(--muted); font-family:ui-monospace,Menlo,Consolas,monospace; }
.keyitem small { color:var(--muted); font-size:12px; }
.keyitem button { border:0; background:transparent; color:var(--muted); padding:6px; border-radius:10px; }
.keyitem button:hover { color:var(--danger); background:var(--soft); }
.keydoc { margin:14px 0 0; background:var(--soft); border:1px solid var(--line); border-radius:14px; padding:12px; overflow-x:auto; font-size:12.5px; line-height:1.5; }
.saved { display:block; max-width:min(100%,420px); border-radius:16px; margin-top:8px; }
button { transition:transform .12s, opacity .12s; } button:active { transform:scale(.96); }
.usage { padding:4px 12px 12px; font-size:12.5px; color:var(--muted); }
.bar { height:5px; border-radius:99px; background:var(--line); margin-top:7px; overflow:hidden; }
.bar i { display:block; height:100%; width:0; background:var(--accent); border-radius:99px; transition:width .3s; }
.usage.warn .bar i { background:var(--danger); }
.sec { margin:20px 0 8px; font-size:14px; }
.switch { display:flex; align-items:center; gap:10px; font-size:14px; margin-bottom:10px; }
.switch input { width:18px; height:18px; accent-color:var(--accent); }
.btn-row { display:flex; gap:8px; flex-wrap:wrap; }
.ghost { border:1px solid var(--line); background:transparent; border-radius:12px; padding:9px 14px; font-size:14px; margin-top:8px; }
.ghost:hover { background:var(--soft); }
.ghost.danger { color:var(--danger); }
.muted a, .legal a { color:var(--accent); }
.sources { display:flex; flex-wrap:wrap; gap:6px; margin-top:12px; }
.sources a { font-size:12.5px; background:var(--soft); border:1px solid var(--line); color:var(--muted); padding:5px 11px; border-radius:999px; text-decoration:none; }
.sources a:hover { color:var(--text); }
`;
