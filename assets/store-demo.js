// Demo data layer: everything lives in this browser's localStorage.
// Used automatically while firebase-config.js has no apiKey.
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_SETTINGS } from './demo-data.js';
import { DEFAULT_SETTINGS } from './i18n.js';

const KEY = 'ct_demo_v2', SKEY = 'ct_demo_uid';
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const clone = (x) => JSON.parse(JSON.stringify(x));
const err = (code) => Object.assign(new Error(code), { code });
export const makeCode = () => 'CT-' + Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
const PROFILE = ['name', 'phone', 'area', 'city', 'address'];

async function hash(s) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ct-demo:' + s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h;
  }
}

export async function createDemoStore() {
  let db = null;
  try { db = JSON.parse(ls.get(KEY) || 'null'); } catch { db = null; }
  if (!db || !Array.isArray(db.products)) {
    db = {
      settings: { ...DEFAULT_SETTINGS, ...DEMO_SETTINGS }, categories: clone(DEMO_CATEGORIES), products: clone(DEMO_PRODUCTS),
      orders: [], users: [], media: {}, admins: ['admin'],
    };
    db.users.push({ uid: 'admin', name: 'CAMERATCOM', email: 'admin@cameratcom.com', phone: '962798313778', pass: await hash('admin123'), createdAt: Date.now() });
  }
  let quotaHit = false;
  const persist = () => {
    if (!ls.set(KEY, JSON.stringify(db))) { quotaHit = true; throw err('demo/quota'); }
  };
  try { persist(); } catch { /* storage unavailable: keep working in memory */ }

  const listeners = new Set();
  let current = db.users.find((u) => u.uid === ls.get(SKEY)) || null;
  const pub = (u) => (u ? {
    uid: u.uid, name: u.name || '', email: u.email || '', phone: u.phone || '', area: u.area || '', city: u.city || '', address: u.address || '',
    isAdmin: db.admins.includes(u.uid), provider: 'password',
  } : null);
  const emit = () => { const u = pub(current); listeners.forEach((f) => f(u)); };
  const need = () => { if (!current || !db.admins.includes(current.uid)) throw err('permission-denied'); };
  const bump = () => { db.settings.v = Date.now(); };
  const findEmail = (e) => db.users.find((x) => x.email.toLowerCase() === String(e).trim().toLowerCase());

  return {
    mode: 'demo',
    // [max side px, max data-URL length] for compressed uploads (localStorage is small)
    limits: { full: [900, 240000], thumb: [360, 50000] },
    get quotaHit() { return quotaHit; },

    async loadCatalog({ admin } = {}) {
      const products = admin ? db.products : db.products.filter((p) => p.visible !== false);
      return { settings: { ...DEFAULT_SETTINGS, ...db.settings }, categories: clone(db.categories), products: clone(products) };
    },

    onAuth(cb) { listeners.add(cb); cb(pub(current)); return () => listeners.delete(cb); },
    async signIn(email, pass) {
      const u = findEmail(email);
      if (!u || u.pass !== await hash(pass)) throw err('auth/invalid-credential');
      current = u; ls.set(SKEY, u.uid); emit(); return pub(u);
    },
    async signUp({ name, phone, email, pass }) {
      if (findEmail(email)) throw err('auth/email-already-in-use');
      const u = { uid: rid(), name, phone, email: String(email).trim(), pass: await hash(pass), createdAt: Date.now() };
      db.users.push(u); try { persist(); } catch { /* memory only */ }
      current = u; ls.set(SKEY, u.uid); emit(); return pub(u);
    },
    async signInGoogle() { throw err('demo/google'); },
    async signOut() { current = null; ls.del(SKEY); emit(); },
    async resetPassword() { throw err('demo/reset'); },
    async saveProfile(d) {
      if (!current) throw err('permission-denied');
      PROFILE.forEach((k) => { if (k in d) current[k] = String(d[k] || ''); });
      try { persist(); } catch { /* memory only */ }
      emit();
    },
    async myOrders() {
      if (!current) return [];
      return clone(db.orders.filter((o) => o.uid === current.uid)).sort((a, b) => b.createdAt - a.createdAt);
    },
    async createOrder(o) {
      const code = makeCode();
      db.orders.push({ ...clone(o), id: rid(), code, status: 'new', uid: current ? current.uid : null, createdAt: Date.now() });
      try { persist(); } catch { /* memory only */ }
      return { code };
    },

    async adminState() { return { setupDone: db.admins.length > 0 }; },
    async claimAdmin() {
      if (!current) throw err('permission-denied');
      if (db.admins.length) throw err('admin/exists');
      db.admins.push(current.uid); persist(); emit();
    },
    async saveSettings(s) { need(); db.settings = { ...db.settings, ...s }; bump(); persist(); return { ...DEFAULT_SETTINGS, ...db.settings }; },
    async saveCategory(c) {
      need();
      const rec = { ...c, id: c.id || rid() };
      const i = db.categories.findIndex((x) => x.id === rec.id);
      if (i >= 0) db.categories[i] = rec; else db.categories.push(rec);
      bump(); persist(); return clone(rec);
    },
    async deleteCategory(id) {
      need();
      db.categories = db.categories.filter((c) => c.id !== id);
      db.products.forEach((p) => { if (p.catId === id) p.catId = ''; });
      bump(); persist();
    },
    async saveProduct(p) {
      need();
      const rec = { ...p, id: p.id || rid(), createdAt: p.createdAt || Date.now(), updatedAt: Date.now() };
      const i = db.products.findIndex((x) => x.id === rec.id);
      if (i >= 0) db.products[i] = rec; else db.products.push(rec);
      bump(); persist(); return clone(rec);
    },
    async deleteProduct(id) {
      need();
      const p = db.products.find((x) => x.id === id);
      (p?.images || []).forEach((r) => { if (String(r).startsWith('m:')) delete db.media[r.slice(2)]; });
      db.products = db.products.filter((x) => x.id !== id);
      bump(); persist();
    },
    async uploadImage({ full, thumb }) {
      need();
      const id = rid();
      db.media[id] = { f: full, t: thumb };
      try { persist(); } catch (e) { delete db.media[id]; throw e; }
      return 'm:' + id;
    },
    async deleteImage(ref) {
      if (!String(ref).startsWith('m:')) return;
      delete db.media[ref.slice(2)];
      try { persist(); } catch { /* ignore */ }
    },
    imageSync(ref, size) {
      if (!String(ref).startsWith('m:')) return null;
      const m = db.media[ref.slice(2)];
      return m ? (size === 'thumb' ? m.t : m.f) : null;
    },
    async image(ref, size) { return this.imageSync(ref, size); },
    async listOrders() { need(); return clone(db.orders).sort((a, b) => b.createdAt - a.createdAt); },
    async updateOrder(id, patch) { need(); const o = db.orders.find((x) => x.id === id); if (o) Object.assign(o, patch); persist(); },
    async deleteOrder(id) { need(); db.orders = db.orders.filter((x) => x.id !== id); persist(); },
    async listCustomers() {
      need();
      return db.users.filter((u) => !db.admins.includes(u.uid))
        .map((u) => ({ uid: u.uid, name: u.name, email: u.email, phone: u.phone, area: u.area || '', city: u.city || '', address: u.address || '', createdAt: u.createdAt }));
    },
  };
}
