import { applyI18n, toggleLang, initTheme, toggleTheme } from "./i18n.js";
initTheme(); applyI18n();
document.getElementById("langBtn").onclick = () => toggleLang();
document.getElementById("themeBtn").onclick = toggleTheme;
