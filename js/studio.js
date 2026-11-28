import { t, applyI18n, toggleLang, initTheme, toggleTheme } from "./i18n.js";
import { putProject, getProject, delProject, listProjects, uid } from "./db.js";
import { toSRT, toVTT, toTXT, parseSRT, splitLong, fmtShort } from "./srt.js";
import { transcribe } from "./transcribe.js";
import { drawFrame, outputSize, ensureFont, burn, PRESETS, FONTS, activeCue } from "./render.js";
import { initAuth, cloudEnabled, currentUser, signIn, signOut, pushProject, pullProjects, deleteCloud } from "./auth.js";

const $ = (id) => document.getElementById(id);
const S = { p: null, video: null, url: null, t: 0, playing: false, abort: null, saveTimer: null };

initTheme(); applyI18n();
$("themeBtn").onclick = toggleTheme;
$("langBtn").onclick = () => toggleLang(() => { renderAuthChip(); if (S.p) { renderCues(); setPlayIcon(); } else renderHome(); });

// ---------- auth chip ----------
function renderAuthChip() {
  const u = currentUser();
  $("authChip").textContent = u ? u.email : "● " + t("local_mode");
}
$("authChip").onclick = () => {
  $("authTitle").textContent = currentUser() ? currentUser().email : t("sign_in");
  $("authLocal").hidden = cloudEnabled(); $("authForm").hidden = !cloudEnabled() || !!currentUser();
  if (currentUser()) { $("authLocal").hidden = false; $("authLocal").innerHTML = ""; const b = document.createElement("button"); b.className = "btn"; b.textContent = t("sign_out"); b.onclick = async () => { await signOut(); $("authDlg").close(); }; $("authLocal").append(b); }
  $("authDlg").showModal();
};
$("aClose").onclick = () => $("authDlg").close();
const doAuth = (up) => async () => {
  $("aErr").textContent = "";
  try { await signIn($("aEmail").value, $("aPass").value, up); $("authDlg").close(); await mergeCloud(); renderHome(); } catch (e) { $("aErr").textContent = e.message; }
};
$("aIn").onclick = doAuth(false); $("aUp").onclick = doAuth(true);
async function mergeCloud() {
  try {
    const local = new Set((await listProjects()).map((p) => p.id));
    for (const c of await pullProjects()) if (!local.has(c.id)) await putProject({ ...c, createdAt: c.updatedAt || Date.now(), updatedAt: c.updatedAt || Date.now() });
  } catch (e) { console.warn(e); }
}
initAuth(() => renderAuthChip()).then(renderAuthChip).catch(console.warn); renderAuthChip();

// ---------- home ----------
const fmtDur = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
async function renderHome() {
  $("home").hidden = false; $("editor").hidden = true; $("backBtn").hidden = true; $("pname").hidden = true;
  const list = await listProjects(), box = $("projects");
  box.innerHTML = list.length ? "" : `<div class="msg">${t("no_projects")}</div>`;
  for (const p of list) {
    const d = document.createElement("div"); d.className = "proj";
    d.innerHTML = `<b></b><small></small><div class="row" style="margin-top:.6rem"><span class="chip">${(p.cues || []).length} ✎</span><button class="btn sm bad" style="flex:0">✕</button></div>`;
    d.querySelector("b").textContent = p.name;
    d.querySelector("small").textContent = `${fmtDur(p.duration || 0)} · ${new Date(p.updatedAt).toLocaleDateString()}`;
    d.onclick = () => openProject(p.id);
    d.querySelector("button").onclick = async (e) => { e.stopPropagation(); if (confirm(t("delete_confirm"))) { await delProject(p.id); deleteCloud(p.id); renderHome(); } };
    box.append(d);
  }
}
const drop = $("drop");
["dragenter", "dragover"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("on"); }));
["dragleave", "drop"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove("on"); }));
drop.addEventListener("drop", (ev) => ev.dataTransfer.files[0] && newProject(ev.dataTransfer.files[0]));
$("file").onchange = (e) => e.target.files[0] && newProject(e.target.files[0]);

async function newProject(file) {
  const p = {
    id: uid(), name: file.name.replace(/\.[^.]+$/, ""), createdAt: Date.now(), updatedAt: Date.now(),
    cues: [], style: { ...PRESETS.reels }, aspect: "9:16", fit: "fit", lang: "arabic", blob: file, duration: 0,
  };
  await putProject(p); openProject(p.id);
}
$("backBtn").onclick = async () => { await saveNow(); stopLoop(); renderHome(); };

// ---------- editor ----------
async function openProject(id) {
  const p = await getProject(id); if (!p) return;
  S.p = p; S.t = 0; S.playing = false;
  $("home").hidden = true; $("editor").hidden = false; $("backBtn").hidden = false; $("pname").hidden = false;
  $("pname").value = p.name; $("aspect").value = p.aspect; $("fit").value = p.fit; $("lang").value = p.lang || "arabic";
  if (!p.blob) { $("reattach").onchange = async (e) => { const f = e.target.files[0]; if (f) { p.blob = f; await putProject(p); openProject(id); } }; alert(t("attach_video")); $("reattach").click(); return; }
  await attachVideo(p.blob);
  syncStyleUI(); renderCues(); drawNow(); startLoop(); setTab("subs");
}
async function attachVideo(blob) {
  if (S.url) URL.revokeObjectURL(S.url);
  S.url = URL.createObjectURL(blob);
  const v = S.video = document.createElement("video");
  v.src = S.url; v.playsInline = true; v.preload = "auto";
  await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(); }).catch(() => alert("Cannot read this file"));
  S.p.duration = v.duration || 0;
  if (v.videoWidth) await new Promise((r) => { v.onseeked = r; v.currentTime = Math.min(0.05, v.duration / 2); });
  v.onended = () => { S.playing = false; setPlayIcon(); };
  await ensureFont(S.p.style); sizeCanvas();
}
function sizeCanvas() {
  const [W, H] = outputSize(S.video, S.p.aspect), k = Math.min(1, 960 / Math.max(W, H));
  const cv = $("cv"); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
}
let raf = 0, lastKey = "";
function startLoop() { cancelAnimationFrame(raf); const f = () => { frame(); raf = requestAnimationFrame(f); }; f(); }
function stopLoop() { cancelAnimationFrame(raf); S.video?.pause(); S.playing = false; }
function drawNow() { frame(true); }
function frame(force) {
  if (!S.video || !S.p) return;
  S.t = S.video.currentTime;
  const key = S.t.toFixed(3) + JSON.stringify(S.p.style) + S.p.aspect + S.p.fit + S.p.cues.length + (S.dirty || 0);
  if (!force && !S.playing && key === lastKey) return;
  lastKey = key;
  const cv = $("cv"), ctx = cv.getContext("2d");
  drawFrame(ctx, cv.width, cv.height, S.video, S.p.cues, S.p.style, S.p.fit, S.t);
  $("tm").textContent = `${fmtShort(S.t)} / ${fmtShort(S.p.duration)}`;
  $("seek").value = (S.t / (S.p.duration || 1)) * 1000;
  $("tl").querySelector("u") && ($("tl").querySelector("u").style.left = (S.t / (S.p.duration || 1)) * 100 + "%");
  const a = S.p.cues.findIndex((c) => S.t >= c.start && S.t < c.end);
  if (a !== S.active) { S.active = a; document.querySelectorAll(".cue").forEach((el, i) => el.classList.toggle("on", i === a)); document.querySelectorAll(".tl i").forEach((el, i) => el.classList.toggle("on", i === a)); }
}
const setPlayIcon = () => { $("playBtn").textContent = S.playing ? "⏸" : "▶"; };
async function togglePlay() {
  if (!S.video) return;
  if (S.playing) { S.video.pause(); S.playing = false; } else { if (S.video.ended) S.video.currentTime = 0; await S.video.play(); S.playing = true; }
  setPlayIcon();
}
$("playBtn").onclick = togglePlay;
$("seek").oninput = (e) => { S.video.currentTime = (e.target.value / 1000) * S.p.duration; };
$("tl").onclick = (e) => { const r = $("tl").getBoundingClientRect(); S.video.currentTime = ((e.clientX - r.left) / r.width) * S.p.duration; };
document.addEventListener("keydown", (e) => { if (e.code === "Space" && S.p && !$("editor").hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); togglePlay(); } });
$("pname").oninput = (e) => { S.p.name = e.target.value; touch(); };

// ---------- saving ----------
function touch() { S.dirty = (S.dirty || 0) + 1; $("saveState").textContent = t("saving"); clearTimeout(S.saveTimer); S.saveTimer = setTimeout(saveNow, 500); }
async function saveNow() {
  if (!S.p) return; clearTimeout(S.saveTimer);
  S.p.updatedAt = Date.now(); await putProject(S.p); $("saveState").textContent = "✓ " + t("saved");
  pushProject(S.p).catch(console.warn);
}

// ---------- tabs ----------
function setTab(n) { document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === n)); document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("on", p.id === "pane-" + n)); }
document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));

// ---------- cues ----------
const sortCues = () => S.p.cues.sort((a, b) => a.start - b.start);
function renderCues() {
  const box = $("cues"); box.innerHTML = ""; S.active = -2;
  if (!S.p.cues.length) box.innerHTML = `<div class="msg" style="margin-top:1rem">${t("no_cues")}</div>`;
  S.p.cues.forEach((c, i) => {
    const d = document.createElement("div"); d.className = "cue";
    d.innerHTML = `<div class="meta"><span>${i + 1}</span><input type="number" step=".1" min="0" data-k="start"><span>–</span><input type="number" step=".1" min="0" data-k="end"><button class="btn sm" data-a="now" >${t("set_now")}</button></div><textarea dir="auto" rows="2"></textarea><div class="acts"><button class="btn sm" data-a="split">${t("split")}</button><button class="btn sm" data-a="merge">${t("merge")}</button><button class="btn sm bad" data-a="del">${t("del")}</button></div>`;
    const [si, ei] = d.querySelectorAll("input"), ta = d.querySelector("textarea");
    si.value = c.start.toFixed(2); ei.value = c.end.toFixed(2); ta.value = c.text;
    si.onchange = () => { c.start = Math.max(0, +si.value); touch(); renderTimeline(); };
    ei.onchange = () => { c.end = Math.max(c.start + 0.1, +ei.value); touch(); renderTimeline(); };
    ta.oninput = () => { c.text = ta.value; touch(); };
    ta.onfocus = () => { S.video.currentTime = c.start + 0.01; };
    d.querySelector('[data-a="now"]').onclick = () => { c.start = +S.t.toFixed(2); si.value = c.start.toFixed(2); if (c.end <= c.start) { c.end = c.start + 1.5; ei.value = c.end.toFixed(2); } touch(); renderTimeline(); };
    d.querySelector('[data-a="del"]').onclick = () => { S.p.cues.splice(i, 1); touch(); renderCues(); };
    d.querySelector('[data-a="merge"]').onclick = () => { const n = S.p.cues[i + 1]; if (!n) return; c.text += " " + n.text; c.end = n.end; S.p.cues.splice(i + 1, 1); touch(); renderCues(); };
    d.querySelector('[data-a="split"]').onclick = () => {
      const words = c.text.split(" "), at = Math.max(1, Math.floor(words.length / 2));
      const tm = S.t > c.start + 0.2 && S.t < c.end - 0.2 ? S.t : c.start + ((c.end - c.start) * at) / words.length;
      const a = { start: c.start, end: tm, text: words.slice(0, at).join(" ") }, b = { start: tm, end: c.end, text: words.slice(at).join(" ") || "…" };
      S.p.cues.splice(i, 1, a, b); touch(); renderCues();
    };
    box.append(d);
  });
  renderTimeline();
}
function renderTimeline() {
  const tl = $("tl"), D = S.p.duration || 1; tl.innerHTML = "";
  S.p.cues.forEach((c) => { const i = document.createElement("i"); i.style.left = (c.start / D) * 100 + "%"; i.style.width = Math.max(0.4, ((c.end - c.start) / D) * 100) + "%"; tl.append(i); });
  tl.append(document.createElement("u")); S.active = -2; touch2();
}
const touch2 = () => { S.dirty = (S.dirty || 0) + 1; };
$("addCue").onclick = () => { S.p.cues.push({ start: S.t, end: Math.min(S.p.duration, S.t + 2), text: "…" }); sortCues(); touch(); renderCues(); };
$("clearCues").onclick = () => { if (confirm(t("delete_confirm"))) { S.p.cues = []; touch(); renderCues(); } };
$("srtIn").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; S.p.cues = parseSRT(await f.text()); touch(); renderCues(); e.target.value = ""; };

// ---------- transcription ----------
$("engine").onchange = () => { const g = $("engine").value === "groq"; $("groqOpts").hidden = !g; $("whisperOpts").hidden = g; };
$("groqKey").value = localStorage.getItem("ks.groq") || "";
$("groqKey").onchange = () => localStorage.setItem("ks.groq", $("groqKey").value.trim());
$("lang").onchange = () => { S.p.lang = $("lang").value; touch(); };
const setGen = (running) => { $("genBtn").disabled = running; $("cancelBtn").hidden = !running; $("genBar").hidden = !running; };
$("cancelBtn").onclick = () => S.abort?.abort();
$("genBtn").onclick = async () => {
  const msg = $("genMsg"); msg.className = "msg"; S.abort = new AbortController(); setGen(true);
  const bar = $("genBar").firstElementChild; bar.style.width = "3%";
  let segs = [];
  try {
    segs = await transcribe({
      file: S.p.blob, engine: $("engine").value, model: $("model").value, language: $("lang").value, groqKey: $("groqKey").value.trim(), signal: S.abort.signal,
      onStatus: (m) => { msg.textContent = m.key === "st_download" ? `${t("st_download")} ${m.p?.file || ""} ${m.p?.progress ? Math.round(m.p.progress) + "%" : ""}` : t(m.key, m); },
      onSegments: (s, frac) => { bar.style.width = Math.max(5, frac * 100) + "%"; },
    });
    S.p.cues = splitLong(segs, +$("maxChars").value || 34);
    msg.className = "msg ok"; msg.textContent = t("st_done", { n: S.p.cues.length });
    touch(); renderCues();
  } catch (e) { msg.className = "msg err"; msg.textContent = t("st_err") + e.message; } finally { setGen(false); }
};

// ---------- style ----------
const sel = $("s_font"); FONTS.forEach((f) => sel.add(new Option(f, f)));
const num = ["size", "outline", "boxOpacity", "bottom"], txt = ["font", "color", "outlineColor", "boxColor"], chk = ["box", "animate"];
function syncStyleUI() { const s = S.p.style; [...num, ...txt].forEach((k) => ($("s_" + k).value = s[k])); chk.forEach((k) => ($("s_" + k).checked = s[k])); }
[...num, ...txt].forEach((k) => ($("s_" + k).oninput = async (e) => { S.p.style[k] = num.includes(k) ? +e.target.value : e.target.value; if (k === "font") await ensureFont(S.p.style); touch(); }));
chk.forEach((k) => ($("s_" + k).onchange = (e) => { S.p.style[k] = e.target.checked; touch(); }));
document.querySelectorAll("[data-preset]").forEach((b) => (b.onclick = async () => { S.p.style = { ...PRESETS[b.dataset.preset] }; await ensureFont(S.p.style); syncStyleUI(); touch(); }));
$("aspect").onchange = (e) => { S.p.aspect = e.target.value; sizeCanvas(); touch(); drawNow(); };
$("fit").onchange = (e) => { S.p.fit = e.target.value; touch(); };

// ---------- export ----------
const dl = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const base = () => (S.p.name || "subtitles").replace(/[\\/:*?"<>|]+/g, "_");
document.querySelectorAll("[data-exp]").forEach((b) => (b.onclick = () => {
  const k = b.dataset.exp, c = S.p.cues;
  if (k === "srt") dl(new Blob(["\ufeff" + toSRT(c)], { type: "text/plain;charset=utf-8" }), base() + ".srt");
  if (k === "vtt") dl(new Blob([toVTT(c)], { type: "text/vtt;charset=utf-8" }), base() + ".vtt");
  if (k === "txt") dl(new Blob([toTXT(c)], { type: "text/plain;charset=utf-8" }), base() + ".txt");
  if (k === "json") { const { blob, ...rest } = S.p; dl(new Blob([JSON.stringify(rest, null, 2)], { type: "application/json" }), base() + ".kalima.json"); }
}));
$("jsonIn").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); if (Array.isArray(j.cues)) { S.p.cues = j.cues; if (j.style) S.p.style = j.style; syncStyleUI(); touch(); renderCues(); } } catch {} e.target.value = ""; };

$("burnCancel").onclick = () => S.abort?.abort();
$("burnBtn").onclick = async () => {
  if (!window.MediaRecorder) { $("burnMsg").textContent = t("unsupported"); return; }
  stopLoop(); setPlay0();
  const msg = $("burnMsg"), bar = $("burnBar"); msg.className = "msg"; $("burnDl").hidden = true; bar.hidden = false; $("burnBtn").disabled = true; $("burnCancel").hidden = false;
  S.abort = new AbortController();
  try {
    const { blob, ext } = await burn({
      blob: S.p.blob, cues: S.p.cues, style: S.p.style, aspect: S.p.aspect, fit: S.p.fit, signal: S.abort.signal,
      onProgress: (p) => { bar.firstElementChild.style.width = p * 100 + "%"; msg.textContent = t("exporting", { p: Math.round(p * 100) }); },
    });
    const a = $("burnDl"); const url = URL.createObjectURL(blob);
    a.href = url; a.download = `${base()}-subtitled.${ext}`; a.textContent = `${t("download")} (${(blob.size / 1048576).toFixed(1)} MB · ${ext.toUpperCase()})`; a.hidden = false;
    msg.className = "msg ok"; msg.textContent = t("export_done");
  } catch (e) { msg.className = "msg err"; msg.textContent = e.message === "cancelled" ? "" : t("st_err") + e.message; }
  finally { bar.hidden = true; $("burnBtn").disabled = false; $("burnCancel").hidden = true; startLoop(); }
};
function setPlay0() { S.playing = false; setPlayIcon(); }
window.__ks = S; // handy for debugging / tests
renderHome();
