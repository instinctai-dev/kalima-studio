import cfg from "../config.js";
// Optional Supabase auth + cloud sync of project data (cues/styles; videos always stay on-device).
let sb = null, user = null;
export const cloudEnabled = () => !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
export const currentUser = () => user;
export async function initAuth(onChange) {
  if (!cloudEnabled()) return;
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm");
  sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  const { data } = await sb.auth.getSession();
  user = data.session?.user || null;
  sb.auth.onAuthStateChange((_e, s) => { user = s?.user || null; onChange?.(user); });
  onChange?.(user);
}
export async function signIn(email, password, signup) {
  const r = signup ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
  if (r.error) throw r.error;
  return r.data;
}
export const signOut = () => sb.auth.signOut();
export async function pushProject(p) {
  if (!sb || !user) return;
  const { id, name, updatedAt, cues, style, aspect, fit, duration, lang } = p;
  await sb.from("projects").upsert({ id, user_id: user.id, name, data: { cues, style, aspect, fit, duration, lang, updatedAt } });
}
export async function pullProjects() {
  if (!sb || !user) return [];
  const { data, error } = await sb.from("projects").select("id,name,data");
  if (error) throw error;
  return data.map((r) => ({ id: r.id, name: r.name, ...r.data, noVideo: true }));
}
export async function deleteCloud(id) { if (sb && user) await sb.from("projects").delete().eq("id", id); }
