// Runs Whisper fully in the browser (transformers.js + ONNX). Audio never leaves the device.
import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5/dist/transformers.min.js";
env.allowLocalModels = false;

let asr = null, loadedKey = "";
const post = (m) => self.postMessage(m);

async function load(model, device) {
  const key = model + device;
  if (asr && loadedKey === key) return;
  const opts = {
    device,
    dtype: device === "webgpu" ? { encoder_model: "fp32", decoder_model_merged: "q4" } : "q8",
    progress_callback: (p) => post({ type: "load", p }),
  };
  asr = await pipeline("automatic-speech-recognition", model, opts);
  loadedKey = key;
}

self.onmessage = async (e) => {
  const { audio, model, language } = e.data;
  try {
    post({ type: "status", key: "st_loading" });
    try {
      let dev = "wasm";
      try { if (navigator.gpu && (await navigator.gpu.requestAdapter())) dev = "webgpu"; } catch {}
      await load(model, dev);
    } catch (err) {
      asr = null;
      await load(model, "wasm");
    }
    const sr = 16000, win = 30 * sr;
    const total = Math.ceil(audio.length / win);
    for (let i = 0; i < total; i++) {
      post({ type: "status", key: "st_transcribing", i: i + 1, total });
      const chunk = audio.subarray(i * win, Math.min(audio.length, (i + 1) * win));
      // skip near-silent windows (avoids Whisper hallucinations)
      let e2 = 0;
      for (let k = 0; k < chunk.length; k += 16) e2 += chunk[k] * chunk[k];
      if (Math.sqrt(e2 / (chunk.length / 16)) < 0.002) { post({ type: "segments", segs: [], done: i + 1, total }); continue; }
      const out = await asr(chunk, {
        language: language === "auto" ? null : language,
        task: "transcribe",
        return_timestamps: true,
      });
      const off = i * 30;
      const segs = (out.chunks || [])
        .map((c) => ({ start: off + (c.timestamp[0] ?? 0), end: off + (c.timestamp[1] ?? Math.min(30, chunk.length / sr)), text: c.text.trim() }))
        .filter((s) => s.text);
      post({ type: "segments", segs, done: i + 1, total });
    }
    post({ type: "done" });
  } catch (err) {
    post({ type: "error", message: String(err && err.message ? err.message : err) });
  }
};
