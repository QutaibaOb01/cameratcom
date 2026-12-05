// Firebase data layer (Firestore + Authentication). Works on the free Spark plan:
// product images are compressed in the browser and stored as Firestore documents.
import { DEFAULT_SETTINGS } from './i18n.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';
const err = (code) => Object.assign(new Error(code), { code });
const ms = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : typeof v === 'number' ? v : 0);
const makeCode = () => 'CT-' + Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

// Tiny IndexedDB cache: image documents never change, so each one is downloaded once per browser.
const idb = (() => {
  let p;
  const open = () => (p ||= new Promise((res, rej) => {
    const r = indexedDB.open('cameratcom-img', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('i');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  return {
    async get(k) {
      try {
        const d = await open();
        return await new Promise((res) => { const q = d.transaction('i').objectStore('i').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); });
      } catch { return undefined; }
    },
    async set(k, v) { try { const d = await open(); d.transaction('i', 'readwrite').objectStore('i').put(v, k); } catch { /* ignore */ } },
  };
})();

export async function createFirebaseStore(cfg, { useEmulators = false } = {}) {
  const [{ initializeApp }, F, A] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js'), import(SDK + 'firebase-auth.js'),
  ]);
  const app = initializeApp(cfg);
  const db = F.initializeFirestore(app, { ignoreUndefinedProperties: true });
  const auth = A.getAuth(app);
  if (useEmulators) {
    F.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }
  const d = (...path) => F.doc(db, ...path);
  const col = (n) => F.collection(db, n);
  const CKEY = 'ct_cat_' + cfg.projectId;
  const readCache = () => { try { return JSON.parse(localStorage.getItem(CKEY) || 'null'); } catch { return null; } };
  const writeCache = (c) => { try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch { /* ignore */ } };
  const dropCache = () => { try { localStorage.removeItem(CKEY); } catch { /* ignore */ } };
  const normP = (p) => ({
    ...p, price: Number(p.price) || 0, oldPrice: Number(p.oldPrice) > 0 ? Number(p.oldPrice) : null,
    images: Array.isArray(p.images) ? p.images : [], createdAt: ms(p.createdAt), updatedAt: ms(p.updatedAt),
  });
  const normO = (s) => ({ ...s.data(), id: s.id, createdAt: ms(s.data().createdAt) });
  const bump = (b) => b.set(d('settings', 'store'), { v: Date.now() }, { merge: true });

  // ---- auth ----
  let adminUids = null;
  const loadAdmins = async () => {
    const s = await F.getDoc(d('meta', 'admins'));
    adminUids = s.exists() ? (s.data().uids || []) : null;
    return adminUids;
  };
  const listeners = new Set();
  let current = null, resolved = false, seq = 0;
  async function build(u) {
    if (!u) return null;
    let prof = {};
    try { const s = await F.getDoc(d('users', u.uid)); if (s.exists()) prof = s.data(); } catch { /* ignore */ }
    let isAdmin = false;
    try { isAdmin = ((await loadAdmins()) || []).includes(u.uid); } catch { /* ignore */ }
    return {
      uid: u.uid, name: prof.name || u.displayName || '', email: u.email || prof.email || '', phone: prof.phone || '',
      area: prof.area || '', city: prof.city || '', address: prof.address || '', isAdmin,
      provider: (u.providerData[0] && u.providerData[0].providerId) || 'password',
    };
  }
  async function refresh() {
    const my = ++seq;
    const u = await build(auth.currentUser);
    if (my !== seq) return current;
    current = u; resolved = true;
    listeners.forEach((f) => f(u));
    return u;
  }
  A.onAuthStateChanged(auth, () => { refresh(); });

  // ---- images ----
  const mem = new Map(), inflight = new Map();
  const ikey = (id, size) => (size === 'thumb' ? 't:' : 'f:') + id;
  async function fetchImage(id, size) {
    const key = ikey(id, size);
    let v = await idb.get(key);
    if (!v) {
      const s = await F.getDoc(d(size === 'thumb' ? 'thumbs' : 'media', id));
      v = s.exists() ? s.data().d : null;
      if (v) idb.set(key, v);
    }
    if (v) mem.set(key, v);
    inflight.delete(key);
    return v;
  }

  return {
    mode: 'firebase',
    limits: { full: [1400, 700000], thumb: [480, 110000] },
    setLang(l) { auth.languageCode = l; },

    peekCatalog() { const c = readCache(); return c && c.settings ? { settings: { ...DEFAULT_SETTINGS, ...c.settings }, categories: c.categories, products: c.products } : null; },
    async loadCatalog({ admin } = {}) {
      const ss = await F.getDoc(d('settings', 'store'));
      const raw = ss.exists() ? ss.data() : {};
      const settings = { ...DEFAULT_SETTINGS, ...raw };
      const v = raw.v || 0;
      if (!admin && v) {
        const c = readCache();
        if (c && c.v === v) { writeCache({ ...c, settings: raw }); return { settings, categories: c.categories, products: c.products }; }
      }
      const [cs, ps] = await Promise.all([
        F.getDocs(col('categories')),
        F.getDocs(admin ? col('products') : F.query(col('products'), F.where('visible', '==', true))),
      ]);
      const categories = cs.docs.map((x) => ({ ...x.data(), id: x.id }));
      const products = ps.docs.map((x) => normP({ ...x.data(), id: x.id }));
      if (!admin) writeCache({ v, settings: raw, categories, products });
      return { settings, categories, products };
    },

    onAuth(cb) { listeners.add(cb); if (resolved) cb(current); return () => listeners.delete(cb); },
    async signIn(email, pass) { await A.signInWithEmailAndPassword(auth, String(email).trim(), pass); return refresh(); },
    async signUp({ name, phone, email, pass }) {
      const r = await A.createUserWithEmailAndPassword(auth, String(email).trim(), pass);
      try { await A.updateProfile(r.user, { displayName: name }); } catch { /* ignore */ }
      await F.setDoc(d('users', r.user.uid), { name, phone, email: r.user.email || String(email).trim(), createdAt: F.serverTimestamp() });
      return refresh();
    },
    async signInGoogle() {
      const prov = new A.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: 'select_account' });
      const r = await A.signInWithPopup(auth, prov);
      const s = await F.getDoc(d('users', r.user.uid));
      if (!s.exists()) {
        await F.setDoc(d('users', r.user.uid), { name: r.user.displayName || '', phone: '', email: r.user.email || '', createdAt: F.serverTimestamp() });
      }
      return refresh();
    },
    async signOut() { await A.signOut(auth); },
    async resetPassword(email) { await A.sendPasswordResetEmail(auth, String(email).trim()); },
    async saveProfile(data) {
      const u = auth.currentUser; if (!u) throw err('permission-denied');
      const clean = {};
      ['name', 'phone', 'area', 'city', 'address'].forEach((k) => { if (k in data) clean[k] = String(data[k] || ''); });
      await F.setDoc(d('users', u.uid), { ...clean, updatedAt: F.serverTimestamp() }, { merge: true });
      return refresh();
    },
    async myOrders() {
      const u = auth.currentUser; if (!u) return [];
      const s = await F.getDocs(F.query(col('orders'), F.where('uid', '==', u.uid)));
      return s.docs.map(normO).sort((a, b) => b.createdAt - a.createdAt);
    },
    async createOrder(o) {
      const code = makeCode();
      await F.addDoc(col('orders'), { ...o, code, status: 'new', uid: auth.currentUser ? auth.currentUser.uid : null, createdAt: F.serverTimestamp() });
      return { code };
    },

    // ---- admin ----
    async adminState() { return { setupDone: !!(await loadAdmins()) }; },
    async claimAdmin() {
      const u = auth.currentUser; if (!u) throw err('permission-denied');
      if (await loadAdmins()) throw err('admin/exists');
      await F.setDoc(d('meta', 'admins'), { uids: [u.uid] });
      return refresh();
    },
    async saveSettings(s) { await F.setDoc(d('settings', 'store'), { ...s, v: Date.now() }, { merge: true }); dropCache(); },
    async saveCategory(c) {
      const { id, ...data } = c;
      const ref = id ? d('categories', id) : F.doc(col('categories'));
      const b = F.writeBatch(db); b.set(ref, data); bump(b); await b.commit(); dropCache();
      return { ...data, id: ref.id };
    },
    async deleteCategory(id) {
      const ps = await F.getDocs(F.query(col('products'), F.where('catId', '==', id)));
      const b = F.writeBatch(db);
      ps.docs.slice(0, 450).forEach((x) => b.update(x.ref, { catId: '' }));
      b.delete(d('categories', id)); bump(b); await b.commit(); dropCache();
    },
    async saveProduct(p) {
      const { id, ...data } = p;
      const ref = id ? d('products', id) : F.doc(col('products'));
      const rec = { ...data, createdAt: data.createdAt || Date.now(), updatedAt: Date.now() };
      const b = F.writeBatch(db); b.set(ref, rec); bump(b); await b.commit(); dropCache();
      return normP({ ...rec, id: ref.id });
    },
    async deleteProduct(id, images = []) {
      const b = F.writeBatch(db);
      b.delete(d('products', id));
      images.filter((r) => String(r).startsWith('m:')).forEach((r) => { b.delete(d('media', r.slice(2))); b.delete(d('thumbs', r.slice(2))); });
      bump(b); await b.commit(); dropCache();
    },
    async uploadImage({ full, thumb }) {
      const ref = F.doc(col('media'));
      const b = F.writeBatch(db);
      b.set(ref, { d: full, t: Date.now() });
      b.set(d('thumbs', ref.id), { d: thumb });
      await b.commit();
      mem.set(ikey(ref.id, 'full'), full); mem.set(ikey(ref.id, 'thumb'), thumb);
      idb.set(ikey(ref.id, 'full'), full); idb.set(ikey(ref.id, 'thumb'), thumb);
      return 'm:' + ref.id;
    },
    async deleteImage(ref) {
      if (!String(ref).startsWith('m:')) return;
      const id = ref.slice(2), b = F.writeBatch(db);
      b.delete(d('media', id)); b.delete(d('thumbs', id)); await b.commit();
    },
    imageSync(ref, size) { return String(ref).startsWith('m:') ? mem.get(ikey(ref.slice(2), size)) || null : null; },
    async image(ref, size) {
      if (!String(ref).startsWith('m:')) return null;
      const id = ref.slice(2), key = ikey(id, size);
      if (mem.has(key)) return mem.get(key);
      if (!inflight.has(key)) inflight.set(key, fetchImage(id, size).catch(() => { inflight.delete(key); return null; }));
      return inflight.get(key);
    },
    async listOrders() {
      const s = await F.getDocs(F.query(col('orders'), F.orderBy('createdAt', 'desc'), F.limit(300)));
      return s.docs.map(normO);
    },
    async updateOrder(id, patch) { await F.updateDoc(d('orders', id), patch); },
    async deleteOrder(id) { await F.deleteDoc(d('orders', id)); },
    async listCustomers() {
      const [s, ad] = await Promise.all([F.getDocs(col('users')), loadAdmins()]);
      return s.docs.filter((x) => !(ad || []).includes(x.id))
        .map((x) => ({ ...x.data(), uid: x.id, createdAt: ms(x.data().createdAt) }))
        .sort((a, b) => b.createdAt - a.createdAt);
    },
  };
}
