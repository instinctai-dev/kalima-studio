const D = {
  ar: {
    brand: "كلمة ستوديو", dir: "rtl",
    nav_app: "افتح الاستوديو", nav_features: "المميزات", nav_how: "كيف يعمل", nav_privacy: "الخصوصية",
    hero_h: "ترجمة عربية لفيديوهاتك وريلزك في دقائق", hero_p: "ارفع الفيديو، يكتب الذكاء الاصطناعي الكلام العربي تلقائياً، عدّل النص وغيّر الشكل، ثم صدّر الفيديو والترجمة محروقة عليه. كل شيء يشتغل في متصفحك مجاناً.",
    hero_cta: "ابدأ الآن مجاناً", hero_cta2: "شاهد كيف يعمل",
    sub_demo1: "أهلاً بكم في قناتنا", sub_demo2: "النهاردة هنتعلم حاجة جديدة",
    f1_h: "تفريغ عربي تلقائي", f1_p: "نموذج Whisper يفهم الفصحى واللهجات ويعطيك النص مع التوقيت.",
    f2_h: "محرر ترجمة سريع", f2_p: "عدّل النص والتوقيت، قسّم ودمج السطور، وتنقّل على الخط الزمني.",
    f3_h: "حرق الترجمة على الفيديو", f3_p: "تصدير MP4/WebM بالترجمة داخل الصورة، بمقاسات الريلز 9:16 و1:1 و4:5.",
    f4_h: "ستايلات جاهزة", f4_p: "خطوط عربية جميلة، ألوان، حدود، خلفيات وحركة دخول خفيفة.",
    f5_h: "SRT وVTT وTXT", f5_p: "نزّل ملفات الترجمة لاستخدامها في أي برنامج مونتاج أو منصة.",
    f6_h: "خصوصية كاملة", f6_p: "الفيديو والصوت لا يغادران جهازك. لا حساب إجباري ولا خادم وسيط.",
    how_h: "ثلاث خطوات", how1: "ارفع الفيديو", how1p: "اسحب الملف أو اختره من جهازك.", how2: "فرّغ الصوت", how2p: "اضغط توليد الترجمة وانتظر دقائق.", how3: "عدّل وصدّر", how3p: "اختر الستايل ثم نزّل الفيديو أو SRT.",
    priv_h: "مبني على الخصوصية", priv_p: "التفريغ يعمل داخل المتصفح بالـ WebGPU/WASM. اختيارياً يمكنك استخدام Groq Whisper بمفتاحك الخاص للسرعة. المشاريع تُحفظ على جهازك (IndexedDB).",
    cta_h: "جاهز لأول ريل؟", footer: "صُنع بـ ♥ للمبدعين العرب · مفتوح المصدر MIT",
    // app
    home_h: "مشاريعك", drop_h: "اسحب الفيديو هنا", drop_p: "أو اضغط للاختيار · MP4 · MOV · WebM · MP3", drop_btn: "اختر ملف", no_projects: "لا توجد مشاريع بعد. ارفع أول فيديو.",
    back: "رجوع", local_mode: "وضع محلي", sign_in: "دخول", sign_out: "خروج", email: "البريد", password: "كلمة المرور", sign_up: "حساب جديد", cloud_off: "المزامنة السحابية غير مفعّلة في هذه النسخة. كل بياناتك محفوظة على جهازك.",
    tab_subs: "الترجمة", tab_style: "الستايل", tab_export: "التصدير",
    engine: "المحرك", eng_whisper: "Whisper داخل المتصفح (خاص ومجاني)", eng_groq: "Groq Whisper API (سريع، بمفتاحك)",
    model: "حجم النموذج", m_tiny: "صغير جداً (أسرع)", m_base: "أساسي (متوازن)", m_small: "كبير (أدق، أبطأ)",
    language: "اللغة", l_ar: "العربية", l_en: "English", l_auto: "تلقائي",
    groq_key: "مفتاح Groq", groq_hint: "يُحفظ في متصفحك فقط. مجاني من console.groq.com", maxchars: "أقصى حروف في السطر",
    generate: "توليد الترجمة", cancel: "إلغاء", add_cue: "+ سطر", import_srt: "استيراد SRT", clear_all: "مسح الكل",
    st_audio: "جاري قراءة الصوت…", st_loading: "تحميل النموذج…", st_download: "تحميل النموذج", st_transcribing: "تفريغ الجزء {i} من {total}", st_done: "تم! {n} سطر.", st_err: "خطأ: ",
    no_cues: "لا توجد ترجمة بعد. اضغط توليد أو استورد ملف SRT.",
    start: "البداية", end: "النهاية", split: "قسّم", merge: "ادمج", del: "حذف", set_now: "الآن",
    preset: "قوالب", p_clean: "نظيف", p_reels: "ريلز", p_box: "صندوق", p_neon: "نيون",
    font: "الخط", size: "الحجم", color: "اللون", outline: "الحدود", outline_color: "لون الحدود", box: "خلفية", box_color: "لون الخلفية", box_op: "شفافية الخلفية", bottom: "المسافة من الأسفل", animate: "حركة دخول",
    aspect: "المقاس", a_orig: "الأصلي", fit: "الملاءمة", fit_fit: "كامل مع خلفية", fit_crop: "قص للملء",
    ex_files: "ملفات الترجمة", ex_video: "الفيديو بالترجمة", burn: "حرق الترجمة وتصدير", burn_note: "التصدير يعمل بزمن الفيديو الحقيقي. أبقِ هذا التبويب مفتوحاً وظاهراً.", exporting: "جاري التصدير {p}%", export_done: "جاهز للتحميل", download: "تحميل", project_json: "ملف المشروع", import_json: "استيراد مشروع",
    attach_video: "هذا المشروع من السحابة بدون فيديو. اختر ملف الفيديو الأصلي لإكمال العمل.", saved: "تم الحفظ", saving: "جاري الحفظ…", delete_confirm: "حذف المشروع؟", unsupported: "المتصفح لا يدعم التصدير. استخدم Chrome أو Edge.",
    play: "تشغيل", pause: "إيقاف", rtl_hint: "",
  },
  en: {
    brand: "Kalima Studio", dir: "ltr",
    nav_app: "Open studio", nav_features: "Features", nav_how: "How it works", nav_privacy: "Privacy",
    hero_h: "Arabic subtitles for your videos and reels, in minutes", hero_p: "Upload a video, let AI write the Arabic speech for you, edit the text and style, then export the video with subtitles burned in. Everything runs in your browser, free.",
    hero_cta: "Start free", hero_cta2: "See how it works",
    sub_demo1: "Welcome to our channel", sub_demo2: "Today we learn something new",
    f1_h: "Automatic Arabic transcription", f1_p: "Whisper understands Modern Standard Arabic and dialects, with timestamps.",
    f2_h: "Fast subtitle editor", f2_p: "Edit text and timing, split and merge lines, jump around the timeline.",
    f3_h: "Burn subtitles into video", f3_p: "Export MP4/WebM with subtitles in the picture, in reel sizes 9:16, 1:1 and 4:5.",
    f4_h: "Ready-made styles", f4_p: "Beautiful Arabic fonts, colors, outlines, boxes and a soft entrance animation.",
    f5_h: "SRT, VTT and TXT", f5_p: "Download subtitle files for any editor or platform.",
    f6_h: "Private by design", f6_p: "Your video and audio never leave your device. No mandatory account, no middle server.",
    how_h: "Three steps", how1: "Upload", how1p: "Drag a file or pick one from your device.", how2: "Transcribe", how2p: "Press generate and wait a few minutes.", how3: "Edit and export", how3p: "Pick a style, then download the video or SRT.",
    priv_h: "Built for privacy", priv_p: "Transcription runs in the browser with WebGPU/WASM. Optionally use Groq Whisper with your own key for speed. Projects are saved on your device (IndexedDB).",
    cta_h: "Ready for your first reel?", footer: "Made with ♥ for Arabic creators · open source MIT",
    home_h: "Your projects", drop_h: "Drop your video here", drop_p: "or click to browse · MP4 · MOV · WebM · MP3", drop_btn: "Choose file", no_projects: "No projects yet. Upload your first video.",
    back: "Back", local_mode: "Local mode", sign_in: "Sign in", sign_out: "Sign out", email: "Email", password: "Password", sign_up: "Create account", cloud_off: "Cloud sync is not enabled in this build. All your data is stored on this device.",
    tab_subs: "Subtitles", tab_style: "Style", tab_export: "Export",
    engine: "Engine", eng_whisper: "Whisper in browser (private, free)", eng_groq: "Groq Whisper API (fast, your key)",
    model: "Model size", m_tiny: "Tiny (fastest)", m_base: "Base (balanced)", m_small: "Small (most accurate, slower)",
    language: "Language", l_ar: "Arabic", l_en: "English", l_auto: "Auto",
    groq_key: "Groq key", groq_hint: "Stored in your browser only. Free at console.groq.com", maxchars: "Max characters per line",
    generate: "Generate subtitles", cancel: "Cancel", add_cue: "+ Line", import_srt: "Import SRT", clear_all: "Clear all",
    st_audio: "Reading audio…", st_loading: "Loading model…", st_download: "Downloading model", st_transcribing: "Transcribing part {i} of {total}", st_done: "Done! {n} lines.", st_err: "Error: ",
    no_cues: "No subtitles yet. Generate them or import an SRT file.",
    start: "Start", end: "End", split: "Split", merge: "Merge", del: "Delete", set_now: "Now",
    preset: "Presets", p_clean: "Clean", p_reels: "Reels", p_box: "Box", p_neon: "Neon",
    font: "Font", size: "Size", color: "Color", outline: "Outline", outline_color: "Outline color", box: "Background", box_color: "Background color", box_op: "Background opacity", bottom: "Distance from bottom", animate: "Entrance animation",
    aspect: "Aspect", a_orig: "Original", fit: "Fit", fit_fit: "Fit with blur", fit_crop: "Crop to fill",
    ex_files: "Subtitle files", ex_video: "Video with subtitles", burn: "Burn subtitles and export", burn_note: "Export runs in real time. Keep this tab open and visible.", exporting: "Exporting {p}%", export_done: "Ready to download", download: "Download", project_json: "Project file", import_json: "Import project",
    attach_video: "This project came from the cloud without its video. Pick the original video file to continue.", saved: "Saved", saving: "Saving…", delete_confirm: "Delete project?", unsupported: "This browser cannot export. Use Chrome or Edge.",
    play: "Play", pause: "Pause", rtl_hint: "",
  },
};
let lang = localStorage.getItem("ks.lang") || "ar";
export const getLang = () => lang;
export const t = (k, v = {}) => (D[lang][k] ?? D.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");
export function applyI18n(root = document) {
  document.documentElement.lang = lang; document.documentElement.dir = D[lang].dir;
  root.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  document.querySelectorAll("[data-lang-label]").forEach((el) => (el.textContent = lang === "ar" ? "EN" : "عربي"));
}
export function toggleLang(after) { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("ks.lang", lang); applyI18n(); after?.(); }
export function initTheme() {
  const s = localStorage.getItem("ks.theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  document.documentElement.dataset.theme = s;
}
export function toggleTheme() {
  const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = n; localStorage.setItem("ks.theme", n);
}
