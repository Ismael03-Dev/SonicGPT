module.exports = String.raw`
var $ = function (id) { return document.getElementById(id); };
var ids = ["loginScreen","app","overlay","sidebar","newChatBtn","topNewBtn","menuBtn","convList","userAvatar","userName","logoutBtn","panel","scroll","heroTitle","messages","suggest","settingsBtn","settingsModal","closeSettings","memToggle","memList","memClear","exportBtn","deleteAccountBtn","usage","usageText","usageBar","modelBtn","modelLabel","modelMenu","keysBtn","keysModal","closeKeys","newKeyBox","newKeyValue","copyKey","keyForm","keyName","keyList","keyDoc","preview","previewImg","removeImg","textInput","fileInput","attachBtn","micBtn","sendBtn","lightbox","lightboxImg","downloadBtn","closeLightbox"];
var els = {};
ids.forEach(function (id) { els[id] = $(id); });
var state = { model: localStorage.getItem("sonicgpt_model") || "sonicgpt-1", models: [], token: null, user: null, conversationId: null, pendingImage: null, recorder: null, recording: false, chunks: [], busy: false };
var TICK = String.fromCharCode(96);
var FENCE = new RegExp(TICK + TICK + TICK + "([\\s\\S]*?)" + TICK + TICK + TICK, "g");
var INLINE = new RegExp(TICK + "([^" + TICK + "\\n]+)" + TICK, "g");

function auth() { return { "Authorization": "Bearer " + state.token }; }
function jsonAuth() { return { "Content-Type": "application/json", "Authorization": "Bearer " + state.token }; }
function escapeHtml(str) { var d = document.createElement("div"); d.textContent = str; return d.innerHTML; }

function renderMarkdown(text) {
  var blocks = [];
  var src = String(text || "").replace(/^\[Image (modifiée|générée) et envoyée[^\]]*\]\s*$/gm, "");
  var html = escapeHtml(src).replace(FENCE, function (m, code) {
    var lang = (code.match(/^(\w*)\n/) || [])[1] || "code";
    blocks.push('<div class="code"><div class="code-head"><span>' + lang + '</span><button class="copy" data-copy="code">' + ICONS.copy + "<em>Copier</em></button></div><pre><code>" + code.replace(/^\w*\n/, "").trim() + "</code></pre></div>");
    return "\u0000" + (blocks.length - 1) + "\u0000";
  });
  var formulas = [];
  html = html.replace(/(\x60[^\x60\n]*\x60)|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)([^$\n]*?[^$\s\\])\$(?!\d)/g, function (m, code, a, b, c, d) {
    if (code) return code;
    var big = a || b;
    var mark = big ? "$$" : "$";
    formulas.push(mark + String(big || c || d).replace(/\n/g, " ") + mark);
    return String.fromCharCode(1) + (formulas.length - 1) + String.fromCharCode(1);
  });
  html = html.replace(/(^[ \t]*[|].*[|][ \t]*$\n?)+/gm, function (block) {
    var rows = block.trim().split("\n").filter(function (r) { return !/^[ \t|:-]+$/.test(r); });
    blocks.push('<div class="tablewrap"><table>' + rows.map(function (r, i) {
      var tag = i ? "td" : "th";
      return "<tr>" + r.trim().slice(1, -1).split("|").map(function (c) { return "<" + tag + ">" + c.trim().replace(/[*][*](.+?)[*][*]/g, "<strong>$1</strong>") + "</" + tag + ">"; }).join("") + "</tr>";
    }).join("") + "</table></div>");
    return String.fromCharCode(10, 0) + (blocks.length - 1) + String.fromCharCode(0, 10, 10);
  });
  html = html.replace(INLINE, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  html = html.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
  html = html.replace(/^#{1,3}\s+(.+)$/gm, "<strong>$1</strong>").replace(/^\s*[-*]\s+(.+)$/gm, "• $1").replace(/^&gt;\s?(.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.trim().split(/\n\n+/).map(function (p) {
    return /^(\u0000\d+\u0000|<blockquote>)/.test(p) ? p : "<p>" + p.replace(/\n/g, "<br>") + "</p>";
  }).join("");
  return html.replace(/\u0000(\d+)\u0000/g, function (m, i) { return blocks[+i]; }).replace(/\u0001(\d+)\u0001/g, function (m, i) { return formulas[+i]; });
}

function renderMath(el) {
  if (!window.renderMathInElement) return;
  try { renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false }); } catch (e) {}
}

function setEmpty(empty) { els.panel.classList.toggle("empty", empty); }
function scrollBottom() { els.scroll.scrollTop = els.scroll.scrollHeight; }

function getPref(key) { try { return localStorage.getItem("sonicgpt_" + key) || ""; } catch (e) { return ""; } }
function setPref(key, value) { try { localStorage.setItem("sonicgpt_" + key, value); } catch (e) {} }
function applyPrefs() {
  var root = document.documentElement;
  var values = { theme: getPref("theme") || "system", size: getPref("size") || "normal" };
  root.dataset.theme = values.theme;
  root.dataset.size = values.size;
  document.querySelectorAll(".seg button").forEach(function (b) { b.classList.toggle("on", values[b.parentNode.dataset.pref] === b.dataset.v); });
}
document.querySelectorAll(".seg button").forEach(function (b) { b.onclick = function () { setPref(b.parentNode.dataset.pref, b.dataset.v); applyPrefs(); }; });
document.getElementById("customInput").value = getPref("custom");
document.getElementById("customInput").oninput = function () { setPref("custom", this.value); };
applyPrefs();

function makeLoader(tool) {
  var edit = tool === "edit_image";
  var box = document.createElement("div");
  box.className = "gen";
  box.innerHTML = "<b></b><div><canvas width='600' height='760'></canvas><em></em></div>";
  var ctx = box.querySelector("canvas").getContext("2d");
  var start = Date.now();
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var frame = 0;
  function draw() {
    var t = (Date.now() - start) / 1000;
    var percent = Math.round(96 * (1 - Math.exp(-t / (edit ? 16 : 7))));
    var late = percent >= 50;
    var move = still ? 0 : t;
    box.classList.toggle("late", late);
    box.querySelector("em").textContent = percent + " %";
    box.querySelector("b").textContent = late ? (edit ? "Application des modifications" : "Création de l’image") : (edit ? "Analyse de l’image" : "Création d’une première ébauche");
    ctx.clearRect(0, 0, 600, 760);
    ctx.fillStyle = late ? "#9a9a9a" : "#e0527a";
    var gap = late ? 60 : 30;
    var cx = 300 + Math.sin(move * 0.9) * 150;
    var cy = 380 + Math.cos(move * 0.7) * 180;
    for (var x = gap / 2; x < 600; x += gap) {
      for (var y = gap / 2; y < 760; y += gap) {
        var near = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / 360);
        var wave = 0.5 + 0.5 * Math.sin((x + y) / 90 - move * 3);
        ctx.globalAlpha = late ? near : 0.15 + 0.85 * near * (0.4 + 0.6 * wave);
        ctx.beginPath();
        ctx.arc(x, y, late ? 1 + 6 * near : 3, 0, 6.3);
        ctx.fill();
      }
    }
    frame = requestAnimationFrame(draw);
  }
  draw();
  box.stop = function () { cancelAnimationFrame(frame); box.remove(); };
  return box;
}

function makeCards(sources) {
  var list = document.createElement("div");
  list.className = "cards";
  sources.slice(0, 4).forEach(function (src) {
    if (src.url.indexOf("http") !== 0) return;
    var card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<img alt=''><div><a></a><a></a><p></p></div>";
    card.querySelector("img").src = "https://www.google.com/s2/favicons?sz=64&domain=" + encodeURIComponent(hostOf(src.url));
    var links = card.querySelectorAll("a");
    links[0].textContent = src.title;
    links[1].textContent = "Accéder à " + hostOf(src.url);
    links.forEach(function (a) { a.href = src.url; a.target = "_blank"; a.rel = "noopener noreferrer"; });
    card.querySelector("p").textContent = src.snippet || "";
    list.appendChild(card);
  });
  return list;
}

function attachActions(row, raw) {
  row.dataset.raw = raw;
  var actions = document.createElement("div");
  actions.className = "actions";
  actions.innerHTML = '<button class="copy" data-copy="msg">' + ICONS.copy + "<em>Copier</em></button>";
  row.appendChild(actions);
}

function addRow(role, html, raw) {
  setEmpty(false);
  var row = document.createElement("div");
  row.className = "row " + role;
  var bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = html;
  row.appendChild(bubble);
  if (role === "bot" && raw) attachActions(row, raw);
  els.messages.appendChild(row);
  scrollBottom();
  return bubble;
}

function addStatus(text) {
  setEmpty(false);
  var el = document.createElement("div");
  el.className = "status";
  el.innerHTML = '<span class="dots"><i></i><i></i><i></i></span><span>' + text + "</span>";
  els.messages.appendChild(el);
  scrollBottom();
  return el;
}

function addImages(bubble, sources) {
  sources.forEach(function (src) {
    var img = document.createElement("img");
    img.onload = scrollBottom;
    img.onclick = function () { openLightbox(img.src); };
    img.src = src;
    bubble.appendChild(img);
  });
}

function extractImages(data) {
  var sources = [];
  if (Array.isArray(data.media)) sources = sources.concat(data.media);
  if (Array.isArray(data.images)) sources = sources.concat(data.images);
  if (data.image) sources.push(data.image);
  if (data.imageUrl) sources.push(data.imageUrl);
  var out = [];
  sources.forEach(function (m) {
    if (typeof m === "string") { out.push(/^(http|data:)/.test(m) ? m : "data:image/png;base64," + m); return; }
    var mime = m.mimeType || m.mime_type || "image/png";
    if (mime.indexOf("image") !== 0) return;
    var url = m.url || m.imageUrl || m.src;
    var b64 = m.base64 || m.b64_json || m.data;
    if (url) out.push(url);
    else if (b64) out.push(b64.indexOf("data:") === 0 ? b64 : "data:" + mime + ";base64," + b64);
  });
  return out;
}

function openLightbox(src) {
  els.lightboxImg.src = src;
  els.downloadBtn.href = src;
  els.downloadBtn.download = "sonicgpt_" + Date.now() + ".jpg";
  els.lightbox.style.display = "flex";
}

function toggleSidebar(open) {
  els.sidebar.classList.toggle("open", open);
  els.overlay.classList.toggle("on", open);
}

function newChat() {
  state.conversationId = null;
  els.messages.innerHTML = "";
  setEmpty(true);
  toggleSidebar(false);
  loadConversations();
  els.textInput.focus();
}

function initAuth() {
  var params = new URLSearchParams(window.location.search);
  var urlToken = params.get("token");
  if (urlToken) { localStorage.setItem("sonicgpt_jwt", urlToken); window.history.replaceState({}, document.title, "/"); }
  state.token = localStorage.getItem("sonicgpt_jwt");
  if (!state.token) return showLogin();
  fetch("/api/me", { headers: auth() })
    .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
    .then(function (user) { state.user = user; showApp(); })
    .catch(function () { localStorage.removeItem("sonicgpt_jwt"); showLogin(); });
}

function showLogin() { els.loginScreen.style.display = "flex"; els.app.style.display = "none"; }

function showApp() {
  var name = state.user.name || state.user.email || "";
  els.loginScreen.style.display = "none";
  els.app.style.display = "flex";
  var first = name.split(" ")[0];
  var hour = new Date().getHours();
  var hello = hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";
  els.userName.textContent = name;
  if (state.user.avatarUrl) els.userAvatar.src = state.user.avatarUrl;
  els.heroTitle.textContent = first ? hello + " " + first + ", par quoi on commence ?" : hello + ", que veux-tu créer ?";
  loadConversations();
  loadModels();
  loadUsage();
}

function groupLabel(value) {
  var d = new Date(/[TZ]/.test(value) ? value : String(value).replace(" ", "T") + "Z");
  if (isNaN(d)) return "Récent";
  var day = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()); };
  var n = Math.round((day(new Date()) - day(d)) / 86400000);
  return n <= 0 ? "Aujourd’hui" : n === 1 ? "Hier" : n <= 7 ? "7 derniers jours" : "Plus ancien";
}

async function loadConversations() {
  try {
    var res = await fetch("/v1/conversations", { headers: auth() });
    var data = await res.json();
    els.convList.innerHTML = "";
    var lastGroup = "";
    (data.conversations || []).forEach(function (c) {
      var group = groupLabel(c.updated_at || c.updatedAt || c.created_at || "");
      if (group !== lastGroup) {
        lastGroup = group;
        var label = document.createElement("div");
        label.className = "group-label";
        label.textContent = group;
        els.convList.appendChild(label);
      }
      var item = document.createElement("div");
      item.className = "conv" + (c.id === state.conversationId ? " active" : "");
      var title = document.createElement("span");
      title.textContent = c.title || "Conversation";
      var del = document.createElement("button");
      del.innerHTML = ICONS.trash;
      del.setAttribute("aria-label", "Supprimer");
      del.onclick = function (e) { e.stopPropagation(); deleteConversation(c.id); };
      item.appendChild(title);
      item.appendChild(del);
      item.onclick = function () { loadChat(c.id); };
      els.convList.appendChild(item);
    });
  } catch (e) { console.error(e); }
}

async function deleteConversation(id) {
  if (!confirm("Supprimer cette conversation ?")) return;
  await fetch("/v1/conversations/" + id, { method: "DELETE", headers: auth() });
  if (state.conversationId === id) newChat(); else loadConversations();
}

async function loadChat(id) {
  state.conversationId = id;
  els.messages.innerHTML = "";
  toggleSidebar(false);
  var res = await fetch("/v1/conversations/" + id, { headers: auth() });
  var data = await res.json();
  var list = data.messages || [];
  setEmpty(list.length === 0);
  list.forEach(function (m) {
    var html = renderMarkdown(m.content);
    var bubble = addRow(m.role === "user" ? "user" : "bot", html, m.role === "user" ? "" : String(m.content || "").replace(/^\[Image (modifiée|générée) et envoyée[^\]]*\]\s*$/gm, "").trim());
    renderMath(bubble);
    if (m.image) {
      var img = document.createElement("img");
      img.className = "saved";
      img.alt = "Image créée par HedgehogAI";
      img.src = "data:" + m.image.mimeType + ";base64," + m.image.base64;
      var link = document.createElement("a");
      link.href = img.src;
      link.download = "sonicgpt-image";
      link.appendChild(img);
      bubble.appendChild(link);
    }
    if (m.cards) bubble.appendChild(makeCards(m.cards));
  });
  loadConversations();
  scrollBottom();
}

function setPendingImage(image) {
  state.pendingImage = image;
  els.preview.classList.toggle("on", !!image);
  if (image) els.previewImg.src = "data:" + image.mimeType + ";base64," + image.base64;
}

function autoGrow() {
  els.textInput.style.height = "auto";
  els.textInput.style.height = Math.min(els.textInput.scrollHeight, 180) + "px";
}

function sendMessage() {
  var text = els.textInput.value.trim();
  if (state.busy || (!text && !state.pendingImage)) return;
  var img = state.pendingImage;
  var content = text || "Regarde cette image.";
  setPendingImage(null);
  els.textInput.value = "";
  autoGrow();
  var userBubble = addRow("user", renderMarkdown(content));
  if (img) addImages(userBubble, ["data:" + img.mimeType + ";base64," + img.base64]);
  request(content, img);
}

var TOOL_STATUS = { web_search: "Recherche sur le web…", web_fetch: "Lecture de la page…", generate_image: "Création de l’image…", edit_image: "Retouche de l’image…", generate_voice: "Enregistrement de la voix…" };

async function readEvents(res, onEvent) {
  var reader = res.body.getReader();
  var decoder = new TextDecoder();
  var buffer = "";
  var handle = function (part) {
    var line = part.trim();
    if (line.indexOf("data:") !== 0) return;
    var event;
    try { event = JSON.parse(line.slice(5).trim()); } catch (e) { return; }
    onEvent(event);
  };
  while (true) {
    var chunk = await reader.read();
    if (chunk.done) break;
    buffer += decoder.decode(chunk.value, { stream: true });
    var parts = buffer.split(/\r?\n\r?\n/);
    buffer = parts.pop();
    parts.forEach(handle);
  }
  handle(buffer + decoder.decode());
}

async function request(text, img) {
  state.busy = true;
  var ctrl = new AbortController();
  state.abort = ctrl;
  els.sendBtn.innerHTML = ICONS.stop;
  els.sendBtn.setAttribute("aria-label", "Arrêter la réponse");
  var loader = null;
  var status = addStatus("HedgehogAI réfléchit...");
  var isNew = !state.conversationId;
  var bubble = null, txt = null, mediaBox = null;
  var full = "", stepStart = 0, queued = false;

  var ensureBubble = function () {
    if (bubble) return;
    status.remove();
    bubble = addRow("bot", '<div class="txt"></div><div class="media"></div>');
    txt = bubble.querySelector(".txt");
    mediaBox = bubble.querySelector(".media");
    bubble.classList.add("streaming");
  };
  var paint = function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      if (!txt) return;
      var near = els.scroll.scrollHeight - els.scroll.scrollTop - els.scroll.clientHeight < 140;
      txt.innerHTML = renderMarkdown(full);
      if (near) scrollBottom();
    });
  };
  var onEvent = function (ev) {
    if (ev.type === "delta") { ensureBubble(); full += ev.delta; paint(); }
    else if (ev.type === "reset") { full = full.slice(0, stepStart); paint(); }
    else if (ev.type === "tool_call") {
      stepStart = full.length;
      if (ev.tool === "generate_image" || ev.tool === "edit_image") {
        ensureBubble();
        if (loader) loader.stop();
        loader = makeLoader(ev.tool);
        mediaBox.appendChild(loader);
        scrollBottom();
      }
      if (!bubble && status.lastChild) status.lastChild.textContent = TOOL_STATUS[ev.tool] || "Je m’en occupe…";
    } else if (ev.type === "media") {
      ensureBubble();
      if (loader && ev.mediaType !== "audio") { loader.stop(); loader = null; }
      if (ev.mediaType === "audio") {
        var audio = document.createElement("audio");
        audio.controls = true;
        audio.src = "data:" + (ev.mimeType || "audio/mpeg") + ";base64," + ev.base64;
        mediaBox.appendChild(audio);
      } else addImages(mediaBox, extractImages({ media: [ev] }));
    } else if (ev.type === "sources") {
      ensureBubble();
      if (ev.cards) { bubble.appendChild(makeCards(ev.sources || [])); scrollBottom(); return; }
      var box = document.createElement("div");
      box.className = "sources";
      (ev.sources || []).forEach(function (src) {
        if (!/^https?:\/\//.test(src.url)) return;
        var link = document.createElement("a");
        link.href = src.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.title = src.title || src.url;
        link.textContent = hostOf(src.url);
        box.appendChild(link);
      });
      bubble.appendChild(box);
    } else if (ev.type === "error") throw new Error(ev.error || "Une erreur est survenue.");
  };

  try {
    if (isNew) {
      var created = await fetch("/v1/conversations", { method: "POST", headers: jsonAuth(), body: JSON.stringify({ model: state.model, ownerId: state.user.userId }) });
      state.conversationId = (await created.json()).id;
    }
    var payload = { content: text, model: state.model, stream: true, callerId: state.user.userId, webAccess: true, source: "web" };
    if (img) { payload.imageBase64 = img.base64; payload.imageMimeType = img.mimeType; }
    payload.instructions = getPref("custom");
    var timer = setTimeout(function () { ctrl.abort(); }, 150000);
    var res = await fetch("/public/v1/conversations/" + state.conversationId + "/messages", { method: "POST", headers: jsonAuth(), body: JSON.stringify(payload), signal: ctrl.signal });
    if (!res.ok || !res.body) {
      var info = null;
      try { info = await res.json(); } catch (e) {}
      throw new Error((info && info.error && info.error.message) || "Une erreur est survenue côté serveur.");
    }
    await readEvents(res, onEvent);
    clearTimeout(timer);
    if (!bubble) { ensureBubble(); full = "Je n’ai rien à répondre pour le moment."; }
    bubble.classList.remove("streaming");
    txt.innerHTML = renderMarkdown(full);
    renderMath(txt);
    attachActions(bubble.parentNode, full);
    scrollBottom();
    if (isNew) loadConversations();
  } catch (e) {
    if (status.parentNode) status.remove();
    if (bubble) bubble.classList.remove("streaming");
    var errBubble = addRow("bot error", escapeHtml(e.name === "AbortError" ? "Réponse interrompue." : e.message));
    var retry = document.createElement("button");
    retry.className = "retry";
    retry.innerHTML = ICONS.retry + "<em>Réessayer</em>";
    retry.onclick = function () { if (state.busy) return; errBubble.parentNode.remove(); request(text, img); };
    errBubble.parentNode.appendChild(retry);
  } finally {
    if (loader) loader.stop();
    state.busy = false;
    state.abort = null;
    els.sendBtn.innerHTML = ICONS.up;
    els.sendBtn.setAttribute("aria-label", "Envoyer");
    els.textInput.focus();
    loadUsage();
  }
}

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return url; }
}

async function loadMemories() {
  var res = await fetch("/api/memories", { headers: auth() });
  var data = await res.json();
  var facts = data.facts || [];
  els.memToggle.checked = !!data.enabled;
  els.memList.innerHTML = "";
  facts.forEach(function (f) {
    var row = document.createElement("div");
    row.className = "keyitem";
    row.innerHTML = "<div><b></b></div>";
    row.querySelector("b").textContent = f.fact;
    var del = document.createElement("button");
    del.innerHTML = ICONS.trash;
    del.setAttribute("aria-label", "Oublier");
    del.onclick = async function () { await fetch("/api/memories/" + f.id, { method: "DELETE", headers: auth() }); loadMemories(); };
    row.appendChild(del);
    els.memList.appendChild(row);
  });
  if (!facts.length) els.memList.innerHTML = '<p class="muted">Rien de retenu pour le moment.</p>';
  els.memClear.style.display = facts.length ? "inline-block" : "none";
}

function openSettings() {
  els.settingsModal.classList.add("on");
  toggleSidebar(false);
  loadMemories();
}

async function exportData() {
  var res = await fetch("/api/account/export", { headers: auth() });
  if (!res.ok) { alert("Export impossible pour le moment."); return; }
  var link = document.createElement("a");
  link.href = URL.createObjectURL(await res.blob());
  link.download = "sonicgpt-donnees.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

async function deleteAccount() {
  if (!confirm("Supprimer définitivement ton compte et toutes tes données ? Cette action est irréversible.")) return;
  var res = await fetch("/api/account", { method: "DELETE", headers: jsonAuth(), body: JSON.stringify({ confirm: true }) });
  if (res.ok) { localStorage.removeItem("sonicgpt_jwt"); window.location.reload(); }
  else alert("Impossible de supprimer le compte pour le moment.");
}

async function loadUsage() {
  try {
    var res = await fetch("/api/usage", { headers: auth() });
    var u = await res.json();
    els.usage.style.display = "block";
    var line = function (name, w) {
      if (!w.resetAt) return name + " : " + w.percent + " % utilisé";
      var date = new Date(w.resetAt);
      var when = date.toLocaleString("fr-FR", name === "Session" ? { hour: "2-digit", minute: "2-digit" } : { weekday: "short", hour: "2-digit", minute: "2-digit" });
      return name + " : " + w.percent + " % · réinitialisation " + when;
    };
    els.usageText.style.whiteSpace = "pre-line";
    els.usageText.textContent = line("Session", u.session) + String.fromCharCode(10) + line("Semaine", u.week) + (u.plan === "pro" ? " · Pro" : "");
    var top = Math.max(u.session.percent, u.week.percent);
    els.usageBar.style.width = top + "%";
    els.usage.classList.toggle("warn", top >= 90);
  } catch (e) {}
}

async function loadModels() {
  try {
    var res = await fetch("/v1/models", { headers: auth() });
    state.models = (await res.json()).data || [];
    if (!state.models.some(function (m) { return m.id === state.model; })) state.model = "sonicgpt-1";
    renderModels();
  } catch (e) { console.error(e); }
}

function renderModels() {
  var current = state.models.filter(function (m) { return m.id === state.model; })[0];
  els.modelLabel.textContent = current ? (current.label || current.id) : state.model;
  els.modelMenu.innerHTML = "";
  state.models.forEach(function (m) {
    var item = document.createElement("button");
    item.type = "button";
    item.className = m.id === state.model ? "on" : "";
    item.innerHTML = "<div><b></b><span></span></div>" + (m.id === state.model ? ICONS.check : "");
    item.querySelector("b").textContent = m.label || m.id;
    item.querySelector("span").textContent = m.description || "";
    item.onclick = function () {
      state.model = m.id;
      localStorage.setItem("sonicgpt_model", m.id);
      toggleModelMenu(false);
      renderModels();
    };
    els.modelMenu.appendChild(item);
  });
}

function toggleModelMenu(open) {
  els.modelMenu.classList.toggle("open", open);
  els.modelBtn.setAttribute("aria-expanded", open ? "true" : "false");
}

function keyDate(value) {
  if (!value) return "jamais utilisée";
  var d = new Date(String(value).replace(" ", "T") + "Z");
  return isNaN(d) ? "" : "utilisée le " + d.toLocaleDateString("fr-FR");
}

async function loadKeys() {
  var res = await fetch("/api/keys", { headers: auth() });
  var data = await res.json();
  els.keyList.innerHTML = "";
  (data.keys || []).forEach(function (k) {
    var row = document.createElement("div");
    row.className = "keyitem";
    row.innerHTML = "<div><b></b><span></span><small></small></div>";
    row.querySelector("b").textContent = k.name;
    row.querySelector("span").textContent = k.hint;
    row.querySelector("small").textContent = keyDate(k.lastUsedAt);
    var del = document.createElement("button");
    del.innerHTML = ICONS.trash;
    del.setAttribute("aria-label", "Supprimer la clé");
    del.onclick = async function () {
      if (!confirm("Supprimer la clé « " + k.name + " » ? Les applications qui l’utilisent cesseront de fonctionner.")) return;
      await fetch("/api/keys/" + k.id, { method: "DELETE", headers: auth() });
      loadKeys();
    };
    row.appendChild(del);
    els.keyList.appendChild(row);
  });
  if (!els.keyList.children.length) els.keyList.innerHTML = '<p class="muted">Aucune clé pour le moment.</p>';
}

function openKeys() {
  els.newKeyBox.style.display = "none";
  els.keyDoc.textContent = "curl " + location.origin + "/v1/chat/completions \\\n  -H \"Authorization: Bearer VOTRE_CLE\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"model\":\"" + state.model + "\",\"messages\":[{\"role\":\"user\",\"content\":\"Bonjour !\"}]}'";
  els.keysModal.classList.add("on");
  toggleSidebar(false);
  loadKeys();
}

async function createKey(e) {
  e.preventDefault();
  var res = await fetch("/api/keys", { method: "POST", headers: jsonAuth(), body: JSON.stringify({ name: els.keyName.value }) });
  var data = await res.json();
  if (!res.ok) { alert((data.error && data.error.message) || "Impossible de créer la clé."); return; }
  els.keyName.value = "";
  els.newKeyValue.textContent = data.key;
  els.newKeyBox.style.display = "block";
  loadKeys();
}

function toggleMic() {
  if (state.recording) { state.recorder.stop(); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
    state.recorder = new MediaRecorder(stream);
    state.chunks = [];
    state.recorder.ondataavailable = function (e) { if (e.data.size > 0) state.chunks.push(e.data); };
    state.recorder.onstop = function () {
      state.recording = false;
      els.micBtn.classList.remove("rec");
      els.micBtn.innerHTML = ICONS.mic;
      stream.getTracks().forEach(function (t) { t.stop(); });
      var reader = new FileReader();
      reader.onloadend = function () { sendAudio(reader.result.split(",")[1]); };
      reader.readAsDataURL(new Blob(state.chunks, { type: "audio/webm" }));
    };
    state.recorder.start();
    state.recording = true;
    els.micBtn.classList.add("rec");
    els.micBtn.innerHTML = ICONS.stop;
  }).catch(function () { addRow("bot error", "Micro inaccessible."); });
}

async function sendAudio(base64) {
  var status = addStatus("Transcription...");
  try {
    var res = await fetch("/public/v1/audio/transcriptions", { method: "POST", headers: jsonAuth(), body: JSON.stringify({ audioBase64: base64 }) });
    var data = await res.json();
    status.remove();
    els.textInput.value = data.text || "";
    sendMessage();
  } catch (e) { status.remove(); addRow("bot error", "Erreur de transcription."); }
}

els.newChatBtn.onclick = newChat;
els.topNewBtn.onclick = newChat;
els.menuBtn.onclick = function () { toggleSidebar(true); };
els.overlay.onclick = function () { toggleSidebar(false); };
els.sendBtn.onclick = function () { if (state.busy && state.abort) state.abort.abort(); else sendMessage(); };
els.micBtn.onclick = toggleMic;
els.attachBtn.onclick = function () { els.fileInput.click(); };
els.removeImg.onclick = function () { setPendingImage(null); };
els.textInput.oninput = autoGrow;
els.textInput.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && !window.matchMedia("(pointer: coarse)").matches) { e.preventDefault(); sendMessage(); } };
els.messages.onclick = function (e) {
  var btn = e.target.closest(".copy");
  if (!btn) return;
  var text = btn.dataset.copy === "code" ? btn.closest(".code").querySelector("code").textContent : btn.closest(".row").dataset.raw;
  navigator.clipboard.writeText(text || "").then(function () {
    var label = btn.querySelector("em");
    label.textContent = "Copié";
    setTimeout(function () { label.textContent = "Copier"; }, 1500);
  });
};
els.suggest.onclick = function (e) {
  var btn = e.target.closest("button");
  if (!btn) return;
  els.textInput.value = btn.dataset.prompt;
  sendMessage();
};
els.modelBtn.onclick = function (e) { e.stopPropagation(); toggleModelMenu(!els.modelMenu.classList.contains("open")); };
document.addEventListener("click", function (e) { if (!e.target.closest(".model-wrap")) toggleModelMenu(false); });
els.settingsBtn.onclick = openSettings;
els.closeSettings.onclick = function () { els.settingsModal.classList.remove("on"); };
els.settingsModal.onclick = function (e) { if (e.target === els.settingsModal) els.settingsModal.classList.remove("on"); };
els.memToggle.onchange = function () { fetch("/api/memories/settings", { method: "PUT", headers: jsonAuth(), body: JSON.stringify({ enabled: els.memToggle.checked }) }); };
els.memClear.onclick = async function () {
  if (!confirm("Effacer tout ce que HedgehogAI a retenu sur toi ?")) return;
  await fetch("/api/memories", { method: "DELETE", headers: auth() });
  loadMemories();
};
els.exportBtn.onclick = exportData;
els.deleteAccountBtn.onclick = deleteAccount;
els.keysBtn.onclick = openKeys;
els.closeKeys.onclick = function () { els.keysModal.classList.remove("on"); };
els.keysModal.onclick = function (e) { if (e.target === els.keysModal) els.keysModal.classList.remove("on"); };
els.keyForm.onsubmit = createKey;
els.copyKey.onclick = function () {
  navigator.clipboard.writeText(els.newKeyValue.textContent).then(function () {
    var label = els.copyKey.querySelector("em");
    label.textContent = "Copié";
    setTimeout(function () { label.textContent = "Copier"; }, 1500);
  });
};
els.logoutBtn.onclick = function () { localStorage.removeItem("sonicgpt_jwt"); window.location.reload(); };
els.closeLightbox.onclick = function () { els.lightbox.style.display = "none"; };
els.lightbox.onclick = function (e) { if (e.target === els.lightbox) els.lightbox.style.display = "none"; };
els.fileInput.onchange = function () {
  var file = els.fileInput.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onloadend = function () { setPendingImage({ base64: reader.result.split(",")[1], mimeType: file.type }); };
  reader.readAsDataURL(file);
  els.fileInput.value = "";
};

initAuth();
`;
