// Subtitle format helpers: SRT / VTT / TXT + cue normalisation.
const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, "0");
export function fmtTime(t, sep = ",") {
  t = Math.max(0, t);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60);
  const ms = Math.round((t - Math.floor(t)) * 1000);
  const carry = ms === 1000;
  return `${pad(h)}:${pad(m)}:${pad(carry ? s + 1 : s)}${sep}${pad(carry ? 0 : ms, 3)}`;
}
export const fmtShort = (t) => {
  t = Math.max(0, t);
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}.${String(Math.floor((t % 1) * 10))}`;
};
export const toSRT = (cues) =>
  cues.map((c, i) => `${i + 1}\n${fmtTime(c.start)} --> ${fmtTime(c.end)}\n${c.text}\n`).join("\n");
export const toVTT = (cues) =>
  "WEBVTT\n\n" + cues.map((c) => `${fmtTime(c.start, ".")} --> ${fmtTime(c.end, ".")}\n${c.text}\n`).join("\n");
export const toTXT = (cues) => cues.map((c) => c.text).join("\n");

const parseTs = (s) => {
  const m = s.trim().match(/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/);
  if (!m) return NaN;
  return (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3] + +("0." + m[4]);
};
export function parseSRT(text) {
  const out = [];
  const blocks = text.replace(/\r/g, "").replace(/^WEBVTT.*\n/, "").split(/\n\s*\n/);
  for (const b of blocks) {
    const lines = b.split("\n").filter((l) => l.trim() !== "");
    const i = lines.findIndex((l) => l.includes("-->"));
    if (i < 0) continue;
    const [a, z] = lines[i].split("-->");
    const start = parseTs(a), end = parseTs(z.trim().split(/\s/)[0]);
    const body = lines.slice(i + 1).join("\n").replace(/<[^>]+>/g, "").trim();
    if (!isNaN(start) && !isNaN(end) && body) out.push({ start, end, text: body });
  }
  return out;
}

// Split long segments into short, reel-friendly cues, timing proportional to characters.
export function splitLong(cues, maxChars = 36) {
  const out = [];
  for (const c of cues) {
    const text = c.text.replace(/\s+/g, " ").trim();
    if (!text) continue;
    if (text.length <= maxChars) { out.push({ ...c, text }); continue; }
    const words = text.split(" ");
    const parts = [];
    let cur = "";
    for (const w of words) {
      if (cur && (cur + " " + w).length > maxChars) { parts.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
    }
    if (cur) parts.push(cur);
    const total = parts.reduce((a, p) => a + p.length, 0);
    let t = c.start;
    const dur = Math.max(0.2, c.end - c.start);
    for (const p of parts) {
      const d = (dur * p.length) / total;
      out.push({ start: t, end: t + d, text: p });
      t += d;
    }
  }
  return out;
}
