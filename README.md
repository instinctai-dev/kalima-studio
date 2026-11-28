# Kalima Studio · كلمة ستوديو

Arabic-first subtitles and reels studio that runs entirely in the browser. Upload a video, auto-transcribe the speech, edit the subtitles, pick a style, and export the video with the subtitles burned in.

**Live:** https://instinctai-dev.github.io/kalima-studio/ · **Studio:** https://instinctai-dev.github.io/kalima-studio/app/

![Studio](screenshots/editor-dark.png)

## Features

- **Auto transcription (Arabic, English, auto-detect)**
  - *Whisper in the browser* (transformers.js + ONNX, WebGPU with WASM fallback). Free, private, no key. Models: tiny / base / small.
  - *Groq Whisper API* (`whisper-large-v3-turbo`, free tier) with **your own key**, stored only in your browser's localStorage.
- **Subtitle editor**: edit text and timing, split / merge / delete / add lines, timeline with playhead, long segments auto-split into reel-friendly lines.
- **Burn-in export** to MP4 (or WebM when MP4 is not supported by the browser) in original, 9:16, 1:1, 4:5 or 16:9. Blurred-background fit or crop-to-fill. Correct Arabic shaping and RTL (canvas text rendering).
- **Styles**: 4 presets (Clean, Reels, Box, Neon), 6 Arabic fonts (Cairo, Tajawal, Noto Kufi Arabic, Almarai, Lalezar, Reem Kufi), color, outline, background box, position, pop-in animation. The preview and the export use the same renderer, so what you see is what you get.
- **Export files**: SRT, VTT, TXT, project JSON (import back too). Import existing SRT/VTT.
- **Projects** saved locally in IndexedDB (video included). Arabic RTL + English UI, dark/light theme, responsive.
- **Optional accounts** (Supabase auth + cloud sync of project data, never the video). Off by default.

## Privacy

With the default engine the video and audio never leave the device. The only network requests are the font CSS, the transformers.js library, and the Whisper model files from the Hugging Face CDN (cached by the browser afterwards). Using the Groq engine sends the extracted audio to Groq with your key.

## Run locally

No build step. Any static server works:

```bash
git clone https://github.com/instinctai-dev/kalima-studio && cd kalima-studio
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy

It is a static site. This repo is served by GitHub Pages from `main` (root). It also works unchanged on Cloudflare Pages, Netlify or any static host.

## Enable cloud accounts (optional)

1. Create a free Supabase project and run `supabase/schema.sql` in the SQL editor (table + row-level security).
2. Fill `supabaseUrl` and `supabaseAnonKey` in `config.js`. The anon key is public by design; never commit a `service_role` key.
3. The account chip in the studio header then offers sign in / sign up, and projects sync (cues and style only).

## Limits (honest notes)

- Export records in real time (an 8 min video takes about 8 min) and the tab must stay open and visible.
- Whisper in the browser: `base` is a good default; `tiny` is fast but less accurate; `small` is best but slower and needs a few hundred MB of download. WebGPU makes it much faster where available.
- Audio is decoded in memory, so very large files (over roughly 1 GB) may fail. Use Groq or trim the video.
- Word-by-word karaoke highlighting is not implemented (Whisper segments only).
- The Groq path and Supabase sync are implemented but not exercised against live accounts in CI.

## Structure

```
index.html            landing page
app/index.html        studio
js/studio.js          UI + state
js/render.js          shared canvas renderer + burn-in recorder
js/whisper.worker.js  in-browser Whisper
js/transcribe.js      engines (Whisper / Groq)
js/srt.js, audio.js, db.js, auth.js, i18n.js
supabase/schema.sql   optional cloud tables
```

MIT licensed.
