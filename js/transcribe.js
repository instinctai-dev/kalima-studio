import { extractAudio, encodeWav } from "./audio.js";

// engine: "whisper" (in-browser) | "groq" (free API with the user's own key)
export async function transcribe({ file, engine, model, language, groqKey, onStatus, onSegments, signal }) {
  onStatus({ key: "st_audio" });
  const audio = await extractAudio(file);
  if (signal?.aborted) throw new Error("cancelled");
  if (engine === "groq") return groq({ audio, language, groqKey, onStatus, onSegments, signal });
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL("./whisper.worker.js", import.meta.url), { type: "module" });
    const all = [];
    signal?.addEventListener("abort", () => { w.terminate(); reject(new Error("cancelled")); });
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === "status") onStatus(m);
      else if (m.type === "load") onStatus({ key: "st_download", p: m.p });
      else if (m.type === "segments") { all.push(...m.segs); onSegments?.(m.segs, m.done / m.total); onStatus({ key: "st_transcribing", i: m.done, total: m.total }); }
      else if (m.type === "done") { w.terminate(); resolve(all); }
      else if (m.type === "error") { w.terminate(); reject(new Error(m.message)); }
    };
    w.onerror = (e) => { w.terminate(); reject(new Error(e.message || "worker error")); };
    w.postMessage({ audio, model, language }, [audio.buffer]);
  });
}

async function groq({ audio, language, groqKey, onStatus, onSegments, signal }) {
  if (!groqKey) throw new Error("Groq API key missing");
  const sr = 16000, piece = 600 * sr; // 10 min per request (keeps WAV under the 25 MB limit)
  const total = Math.ceil(audio.length / piece), all = [];
  for (let i = 0; i < total; i++) {
    if (signal?.aborted) throw new Error("cancelled");
    onStatus({ key: "st_transcribing", i: i + 1, total });
    const wav = encodeWav(audio.subarray(i * piece, Math.min(audio.length, (i + 1) * piece)));
    const fd = new FormData();
    fd.append("file", wav, "audio.wav");
    fd.append("model", "whisper-large-v3-turbo");
    fd.append("response_format", "verbose_json");
    if (language !== "auto") fd.append("language", language === "arabic" ? "ar" : language === "english" ? "en" : language);
    const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST", headers: { Authorization: "Bearer " + groqKey }, body: fd, signal,
    });
    if (!r.ok) throw new Error(`Groq ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    const off = i * 600;
    const segs = (j.segments || []).map((s) => ({ start: off + s.start, end: off + s.end, text: s.text.trim() })).filter((s) => s.text);
    all.push(...segs);
    onSegments?.(segs, (i + 1) / total);
  }
  return all;
}
