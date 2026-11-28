// Local-first storage: projects (incl. the video Blob) live in IndexedDB on this device.
const DB = "kalima-studio", STORE = "projects";
let _db;
function open() {
  if (_db) return _db;
  _db = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return _db;
}
const tx = async (mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode), s = t.objectStore(STORE), r = fn(s);
    t.oncomplete = () => res(r && r.result);
    t.onerror = () => rej(t.error);
  });
};
export const putProject = (p) => tx("readwrite", (s) => s.put(p));
export const getProject = (id) => tx("readonly", (s) => s.get(id));
export const delProject = (id) => tx("readwrite", (s) => s.delete(id));
export const listProjects = async () => ((await tx("readonly", (s) => s.getAll())) || []).sort((a, b) => b.updatedAt - a.updatedAt);
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
