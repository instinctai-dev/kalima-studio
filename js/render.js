// One renderer used by BOTH the live preview and the burn-in export, so what you see is what you get.
export const ASPECTS = {
  orig: null,
  "9:16": [1080, 1920],
  "1:1": [1080, 1080],
  "4:5": [1080, 1350],
  "16:9": [1920, 1080],
};
export const FONTS = ["Cairo", "Tajawal", "Noto Kufi Arabic", "Almarai", "Lalezar", "Reem Kufi"];
export const PRESETS = {
  clean: { font: "Cairo", weight: 700, size: 4.2, color: "#ffffff", outline: 6, outlineColor: "#000000", box: false, boxColor: "#000000", boxOpacity: 0.55, bottom: 12, animate: true },
  reels: { font: "Lalezar", weight: 400, size: 6.2, color: "#ffe14d", outline: 12, outlineColor: "#000000", box: false, boxColor: "#000000", boxOpacity: 0.55, bottom: 22, animate: true },
  box: { font: "Tajawal", weight: 800, size: 4.4, color: "#ffffff", outline: 0, outlineColor: "#000000", box: true, boxColor: "#111827", boxOpacity: 0.78, bottom: 12, animate: true },
  neon: { font: "Noto Kufi Arabic", weight: 800, size: 4.6, color: "#7cf7e4", outline: 8, outlineColor: "#4c1d95", box: false, boxColor: "#000000", boxOpacity: 0.5, bottom: 16, animate: true },
};

export function outputSize(video, aspect) {
  if (ASPECTS[aspect]) return ASPECTS[aspect];
  let w = video.videoWidth || 1280, h = video.videoHeight || 720;
  const k = Math.min(1, 1920 / Math.max(w, h));
  w = Math.round((w * k) / 2) * 2; h = Math.round((h * k) / 2) * 2;
  return [w, h];
}

const bgCanvas = typeof document !== "undefined" ? document.createElement("canvas") : null;

function drawVideo(ctx, W, H, v, fit) {
  const vw = v.videoWidth, vh = v.videoHeight;
  if (!vw) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); return; }
  const cover = Math.max(W / vw, H / vh), contain = Math.min(W / vw, H / vh);
  if (fit === "fit" && Math.abs(cover - contain) > 0.01) {
    bgCanvas.width = 48; bgCanvas.height = Math.max(2, Math.round((48 * H) / W));
    const b = bgCanvas.getContext("2d");
    const bc = Math.max(bgCanvas.width / vw, bgCanvas.height / vh);
    b.drawImage(v, (bgCanvas.width - vw * bc) / 2, (bgCanvas.height - vh * bc) / 2, vw * bc, vh * bc);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bgCanvas, 0, 0, W, H);
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(v, (W - vw * contain) / 2, (H - vh * contain) / 2, vw * contain, vh * contain);
  } else {
    const k = fit === "fit" ? contain : cover;
    ctx.drawImage(v, (W - vw * k) / 2, (H - vh * k) / 2, vw * k, vh * k);
  }
}

const isRTL = (t) => /[\u0590-\u08FF]/.test(t);
function wrap(ctx, text, maxW) {
  const out = [];
  for (const para of text.split("\n")) {
    let cur = "";
    for (const w of para.split(" ")) {
      const test = cur ? cur + " " + w : w;
      if (cur && ctx.measureText(test).width > maxW) { out.push(cur); cur = w; } else cur = test;
    }
    out.push(cur);
  }
  return out;
}

export function drawSubtitle(ctx, W, H, cue, st, t) {
  const fs = (H * st.size) / 100;
  ctx.save();
  ctx.font = `${st.weight} ${fs}px "${st.font}", "Noto Sans Arabic", sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.direction = isRTL(cue.text) ? "rtl" : "ltr";
  const lines = wrap(ctx, cue.text, W * 0.88);
  const lh = fs * 1.38, th = lines.length * lh;
  const cy = H * (1 - st.bottom / 100) - th / 2;
  let sc = 1;
  if (st.animate) { const p = Math.min(1, (t - cue.start) / 0.14); sc = 0.82 + 0.18 * (1 - Math.pow(1 - p, 3)); }
  ctx.translate(W / 2, cy); ctx.scale(sc, sc);
  ctx.lineJoin = "round"; ctx.miterLimit = 2;
  lines.forEach((ln, i) => {
    const y = -th / 2 + lh * (i + 0.5);
    const w = ctx.measureText(ln).width;
    if (st.box) {
      const px = fs * 0.5, py = fs * 0.12;
      ctx.fillStyle = hexA(st.boxColor, st.boxOpacity);
      rr(ctx, -w / 2 - px, y - lh / 2 + py, w + px * 2, lh - py * 2, fs * 0.28); ctx.fill();
    }
    if (st.outline > 0) { ctx.lineWidth = (fs * st.outline) / 30; ctx.strokeStyle = st.outlineColor; ctx.strokeText(ln, 0, y); }
    ctx.fillStyle = st.color; ctx.fillText(ln, 0, y);
  });
  ctx.restore();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

export const activeCue = (cues, t) => cues.find((c) => t >= c.start && t < c.end);

export function drawFrame(ctx, W, H, video, cues, st, fit, t) {
  drawVideo(ctx, W, H, video, fit);
  const c = activeCue(cues, t);
  if (c) drawSubtitle(ctx, W, H, c, st, t);
}

export async function ensureFont(st) {
  try { await document.fonts.load(`${st.weight} 40px "${st.font}"`, "عربي Abc"); } catch {}
}

// Burn subtitles into a new video by replaying the source onto a canvas and recording it.
export async function burn({ blob, cues, style, aspect, fit, onProgress, signal }) {
  await ensureFont(style);
  const v = document.createElement("video");
  v.src = URL.createObjectURL(blob); v.playsInline = true; v.preload = "auto";
  await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error("video load failed")); });
  const [W, H] = outputSize(v, aspect);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const dest = ac.createMediaStreamDestination();
  const srcNode = ac.createMediaElementSource(v);
  srcNode.connect(dest); // not connected to speakers: silent export
  const stream = cv.captureStream(30);
  dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  const mimes = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  const mime = mimes.find((m) => MediaRecorder.isTypeSupported(m)) || "";
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000, audioBitsPerSecond: 160_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((res) => (rec.onstop = res));
  await ac.resume();
  v.currentTime = 0;
  await new Promise((r) => { v.onseeked = r; });
  drawFrame(ctx, W, H, v, cues, style, fit, 0);
  rec.start(500);
  await v.play();
  let stopped = false;
  const stop = () => { if (stopped) return; stopped = true; setTimeout(() => rec.state !== "inactive" && rec.stop(), 300); };
  const dur = v.duration;
  await new Promise((resolve) => {
    v.onended = () => { stop(); resolve(); };
    const tick = () => {
      if (signal?.aborted) { v.pause(); stop(); return resolve(); }
      drawFrame(ctx, W, H, v, cues, style, fit, v.currentTime);
      onProgress?.(Math.min(1, v.currentTime / dur));
      if (stopped || v.ended) { stop(); return resolve(); }
      (v.requestVideoFrameCallback ? v.requestVideoFrameCallback.bind(v) : requestAnimationFrame)(tick);
    };
    tick();
  });
  await done;
  ac.close(); URL.revokeObjectURL(v.src);
  if (signal?.aborted) throw new Error("cancelled");
  const type = (mime.split(";")[0]) || "video/webm";
  return { blob: new Blob(chunks, { type }), ext: type.includes("mp4") ? "mp4" : "webm" };
}
