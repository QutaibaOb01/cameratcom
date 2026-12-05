// CAMERATCOM storefront + admin panel. Hash routes: #shop, #c-<id>, #p-<id>, #deals, #cart, #checkout,
// #done, #login, #account, #wishlist, #admin-<tab>.
import { firebaseConfig, enableGoogleSignIn, useEmulators } from '../firebase-config.js';
import { DICT, DEFAULT_SETTINGS, DEFAULT_ZONES, STARTER_CATS } from './i18n.js';
import { ic, art, ICON_NAMES } from './icons.js';
import { MARK_D, WORD_D, WORD_VB } from './brand.js';

{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
    raw(k) { try { return localStorage.getItem(k); } catch { return null; } },
    setRaw(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  const S = {
    lang: LS.raw('ct_lang') === 'en' ? 'en' : 'ar',
    store: null, mode: 'demo', settings: { ...DEFAULT_SETTINGS }, cats: [], prods: [], loaded: false, loadErr: null,
    user: null, authReady: false, myOrders: null,
    cart: (LS.get('ct_cart', []) || []).filter((x) => x && x.id && x.qty > 0), wish: LS.get('ct_wish', []) || [],
    q: '', sort: 'new', brand: '', stockOnly: false,
    co: { guest: false, method: 'delivery', form: { ...LS.get('ct_guest', {}), notes: '' }, errs: {}, busy: false },
    lastOrder: LS.get('ct_last', null),
    auth: { tab: 'login', form: {}, errs: {}, err: '', next: '', busy: false },
    pd: { id: null, img: 0, tab: 'desc', qty: 1 },
    adm: { prods: null, orders: null, customers: null, q: '', cat: '', ostatus: '', setupDone: null, loading: {} },
    edit: null, setForm: null,
  };

  // ---------- helpers ----------
  const t = (k, vars) => {
    let s = DICT[S.lang][k] ?? DICT.ar[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(String(b));
    return s;
  };
  const L = (o, f) => (o && (o[f + '_' + S.lang] || o[f + '_' + (S.lang === 'ar' ? 'en' : 'ar')])) || '';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => { const r = Math.round((Number(n) || 0) * 100) / 100; return r.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(r) ? 0 : 2, maximumFractionDigits: 2 }); };
  const cur = () => (S.lang === 'ar' ? S.settings.currency_ar || '₪' : S.settings.currency_en || '₪');
  const money = (n) => `${num(n)} ${cur()}`;
  const priceHTML = (n) => `<span class="price">${esc(num(n))}<small>${esc(cur())}</small></span>`;
  const digits = (s) => String(s ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const cleanPhone = (s) => digits(s).replace(/[^\d+]/g, '');
  const validPhone = (s) => /^\d{8,15}$/.test(cleanPhone(s).replace(/^\+/, ''));
  const waNumber = (s) => {
    let p = cleanPhone(s).replace(/^\+/, '').replace(/^00/, '');
    if (/^05[69]\d{7}$/.test(p)) p = '970' + p.slice(1); // Jawwal / Ooredoo (Palestine)
    else if (/^05\d{8}$/.test(p)) p = '972' + p.slice(1); // Israeli mobile numbers
    else if (/^07\d{8}$/.test(p)) p = '962' + p.slice(1); // Jordan
    return p;
  };
  const waLink = (text, to = S.settings.whatsapp) => `https://wa.me/${waNumber(to || DEFAULT_SETTINGS.whatsapp)}?text=${encodeURIComponent(text)}`;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const isDark = () => { const d = document.documentElement.dataset.theme; return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleDateString(S.lang === 'ar' ? 'ar-PS-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
  const fmtTime = (ms) => (ms ? new Date(ms).toLocaleTimeString(S.lang === 'ar' ? 'ar-PS-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) : '');
  const zones = () => (Array.isArray(S.settings.zones) && S.settings.zones.length ? S.settings.zones : DEFAULT_ZONES);
  const zoneOf = (id) => zones().find((z) => z.id === id);
  const zoneName = (id) => { const z = zoneOf(id); return z ? L(z, 'name') : id || ''; };
  const firstName = (u) => String(u.name || u.email || '').split(/[\s@]/)[0];
  const logo = () => `<svg class="mk" viewBox="0 0 100 100" aria-hidden="true"><path fill="#F2130B" d="${MARK_D}"/></svg><svg class="wm" viewBox="${WORD_VB}" role="img" aria-label="CAMERATCOM"><path fill="currentColor" d="${WORD_D}"/></svg>`;

  const allProds = () => (S.user?.isAdmin && S.adm.prods ? S.adm.prods : S.prods);
  const prod = (id) => S.prods.find((p) => p.id === id) || (S.user?.isAdmin && S.adm.prods ? S.adm.prods.find((p) => p.id === id) : null);
  const catOf = (id) => S.cats.find((c) => c.id === id);
  const sortedCats = () => [...S.cats].sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
  const disc = (p) => (p.oldPrice > p.price && p.price > 0 ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
  const pname = (p) => L(p, 'name') || '—';
  const countIn = (cid) => S.prods.filter((p) => p.catId === cid).length;
  const productUrl = (p) => location.href.split('#')[0] + '#p-' + p.id;

  // ---------- images ----------
  function srcSync(ref, size) {
    if (!ref) return '';
    ref = String(ref);
    if (ref.startsWith('svg:')) return art(ref.slice(4));
    if (/^(https:\/\/|data:image\/)/.test(ref)) return ref;
    return (S.store && S.store.imageSync(ref, size)) || '';
  }
  function img(ref, size = 'thumb', alt = '') {
    if (!ref) return `<span class="noimg">${ic('camera')}</span>`;
    const s = srcSync(ref, size);
    if (s) return `<img src="${esc(s)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    return `<img class="pending" data-ref="${esc(ref)}" data-size="${size}" alt="${esc(alt)}">`;
  }
  let io = null;
  function hydrate(root = document) {
    const pend = $$('img[data-ref]', root);
    if (!pend.length) return;
    if (!io) {
      io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); loadImg(e.target); } }), { rootMargin: '400px' });
    }
    pend.forEach((el) => io.observe(el));
  }
  async function loadImg(el) {
    const ref = el.dataset.ref, size = el.dataset.size || 'thumb';
    if (!ref) return;
    el.removeAttribute('data-ref');
    try {
      const s = await S.store.image(ref, size);
      if (s) { el.onload = () => el.classList.remove('pending'); el.src = s; }
    } catch { /* leave empty */ }
  }
  async function compress(file, [maxSide, maxLen]) {
    const url = URL.createObjectURL(file);
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const w = im.naturalWidth, h = im.naturalHeight;
      if (!w || !h) throw new Error('img');
      let scale = Math.min(1, maxSide / Math.max(w, h));
      for (let attempt = 0; attempt < 6; attempt++) {
        const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, cw, ch);
        for (const q of [0.86, 0.76, 0.66]) {
          let d = c.toDataURL('image/webp', q);
          if (!d.startsWith('data:image/webp')) {
            x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); x.globalCompositeOperation = 'source-over';
            d = c.toDataURL('image/jpeg', q);
          }
          if (d.length <= maxLen) return d;
        }
        scale *= 0.75;
      }
      throw Object.assign(new Error('too-big'), { code: 'img/big' });
    } finally { URL.revokeObjectURL(url); }
  }
  async function uploadFile(file) {
    const lim = S.store.limits;
    const [full, thumb] = await Promise.all([compress(file, lim.full), compress(file, lim.thumb)]);
    return S.store.uploadImage({ full, thumb });
  }

  // ---------- UI primitives ----------
  function toast(msg, action, kind) {
    let box = $('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
    const el = document.createElement('div');
    el.className = 'toast' + (kind === 'err' ? ' err' : '');
    el.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<a class="btn btn-sm" href="${esc(action.href)}">${esc(action.label)}</a>` : '');
    box.replaceChildren(el);
    clearTimeout(toast.tm); toast.tm = setTimeout(() => el.remove(), kind === 'err' ? 5000 : 3200);
  }
  let modalEl = null, modalOnClose = null;
  function openModal({ title, body, foot = '', cls = '', onClose = null }) {
    closeModal(true);
    modalEl = document.createElement('div');
    modalEl.className = 'modal';
    modalEl.innerHTML = `<div class="dlg ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><button class="ibtn" data-close aria-label="${esc(t('close'))}">${ic('close')}</button></header><div class="body">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
    modalOnClose = onClose;
    document.body.append(modalEl);
    document.body.style.overflow = 'hidden';
    hydrate(modalEl);
    setTimeout(() => { const f = $('input:not([type=hidden]):not([type=file]),select,textarea', modalEl); if (f && matchMedia('(min-width:700px)').matches) f.focus(); }, 30);
    return modalEl;
  }
  function closeModal(silent) {
    if (!modalEl) return;
    const cb = modalOnClose; modalOnClose = null;
    modalEl.remove(); modalEl = null; document.body.style.overflow = '';
    if (cb && !silent) cb();
  }
  function confirmBox(msg, sub = '', ok = t('delete')) {
    return new Promise((res) => {
      const m = openModal({
        title: msg, cls: 'sm', body: `<p class="muted">${esc(sub || t('cant_undo'))}</p>`,
        foot: `<button class="btn btn-ghost" data-close>${esc(t('cancel'))}</button><button class="btn btn-red" data-ok>${esc(ok)}</button>`,
        onClose: () => res(false),
      });
      $('[data-ok]', m).onclick = () => { closeModal(true); res(true); };
    });
  }
  const busy = (btn, on) => { if (btn) { btn.classList.toggle('busy', on); btn.disabled = on; } };
  function errMsg(e) {
    const c = (e && e.code) || '';
    const map = {
      'auth/invalid-credential': 'err_login', 'auth/wrong-password': 'err_login', 'auth/user-not-found': 'err_login', 'auth/invalid-login-credentials': 'err_login',
      'auth/invalid-email': 'err_email', 'auth/missing-email': 'err_email', 'auth/email-already-in-use': 'err_exists', 'auth/weak-password': 'err_weak', 'auth/too-many-requests': 'err_many',
      'auth/network-request-failed': 'err_network', 'auth/popup-closed-by-user': 'err_popup', 'auth/cancelled-popup-request': 'err_popup', 'auth/popup-blocked': 'err_popup',
      'auth/operation-not-allowed': 'err_method_off', 'auth/unauthorized-domain': 'err_domain', 'permission-denied': 'err_perm', unavailable: 'err_network',
      'admin/exists': 'setup_done_err', 'demo/reset': 'forgot_demo', 'demo/quota': 'err_quota', 'img/big': 'err_img_big',
    };
    if (e && !map[c]) console.error(e);
    return t(map[c] || 'err_generic');
  }
  function field(name, label, val, o = {}) {
    const err = (o.errs || {})[name];
    const id = (o.pre || 'f') + '-' + name;
    const attrs = `id="${id}" name="${name}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.auto ? `autocomplete="${o.auto}"` : ''} ${o.dir ? `dir="${o.dir}"` : ''} ${o.extra || ''}`;
    const input = o.area ? `<textarea class="in" ${attrs} rows="${o.rows || 3}">${esc(val)}</textarea>`
      : o.options ? `<select class="in" ${attrs}>${o.options}</select>`
        : `<input class="in" type="${o.type || 'text'}" value="${esc(val)}" ${attrs}>`;
    return `<div class="field ${err ? 'bad' : ''}"><label for="${id}">${esc(label)}</label>${input}${o.hint ? `<span class="hint">${esc(o.hint)}</span>` : ''}${err ? `<span class="err">${esc(err)}</span>` : ''}</div>`;
  }
  const zoneOptions = (sel) => `<option value="">${esc(t('choose'))}</option>` + zones().map((z) => `<option value="${esc(z.id)}" ${sel === z.id ? 'selected' : ''}>${esc(L(z, 'name'))}${Number(z.fee) > 0 ? ' — ' + esc(money(z.fee)) : ''}</option>`).join('');
  const qtyCtl = (v, k, id = '', cls = '') => `<div class="qty ${cls}"><button type="button" data-act="q-" data-k="${k}" data-id="${esc(id)}" aria-label="−">${ic('minus')}</button><input inputmode="numeric" value="${v}" data-qty="${k}" data-id="${esc(id)}" aria-label="${esc(t('qty'))}"><button type="button" data-act="q+" data-k="${k}" data-id="${esc(id)}" aria-label="+">${ic('plus')}</button></div>`;
  const statusChip = (s) => `<span class="st ${esc(s)}">${esc(t('status_' + s))}</span>`;
  const empty = (icon, title, sub = '', action = '') => `<div class="empty">${ic(icon)}<h3>${esc(title)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}${action}</div>`;
  const skelGrid = (n = 4) => `<div class="grid">${'<div class="sk skc"></div>'.repeat(n)}</div>`;

  // ---------- cart & wishlist ----------
  const saveCart = () => LS.set('ct_cart', S.cart);
  const cartLines = () => S.cart.map((it) => ({ ...it, p: prod(it.id) })).filter((x) => x.p);
  const okLines = () => cartLines().filter((x) => x.p.status !== 'out');
  const cartCount = () => okLines().reduce((a, x) => a + x.qty, 0);
  const cartTotal = () => okLines().reduce((a, x) => a + x.qty * x.p.price, 0);
  function addToCart(id, qty = 1, quiet) {
    const p = prod(id);
    if (!p || p.status === 'out') return;
    const it = S.cart.find((x) => x.id === id);
    if (it) it.qty = Math.min(99, it.qty + qty); else S.cart.push({ id, qty: Math.min(99, Math.max(1, qty)) });
    saveCart(); updateBadges();
    if (!quiet) toast(t('added'), { label: t('view_cart'), href: '#cart' });
  }
  function setQty(id, q) {
    const it = S.cart.find((x) => x.id === id);
    if (!it) return;
    it.qty = Math.max(1, Math.min(99, q || 1));
    saveCart();
  }
  function toggleWish(id) {
    S.wish = S.wish.includes(id) ? S.wish.filter((x) => x !== id) : [...S.wish, id];
    LS.set('ct_wish', S.wish);
  }
  const cartBtnInner = () => { const n = cartCount(); return `${ic('bag')}<span class="tot">${esc(n ? money(cartTotal()) : t('cart'))}</span>${n ? `<span class="cnt">${n}</span>` : ''}`; };
  function updateBadges() {
    const cb = $('.cartbtn'); if (cb) cb.innerHTML = cartBtnInner();
    const wc = $('[data-wc]'); if (wc) { wc.textContent = S.wish.length; wc.hidden = !S.wish.length; }
  }

  // ---------- router ----------
  function route() {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch { /* keep */ }
    if (!h || h === 'home') return { name: 'home' };
    const i = h.indexOf('-');
    const head = i < 0 ? h : h.slice(0, i), id = i < 0 ? '' : h.slice(i + 1);
    if (head === 'admin') return { name: 'admin', id: id || 'overview' };
    return VIEWS[head] ? { name: head, id } : { name: 'home' };
  }
  function render(keepScroll) {
    const r = route();
    if (r.name === 'login' && S.user && S.authReady) { location.replace('#' + (S.auth.next || 'account')); return; }
    if (r.name === 'account' && !S.user && S.authReady) { location.replace('#login'); return; }
    const adm = r.name === 'admin';
    $('#top').innerHTML = adm ? '' : chromeTop(r);
    $('#foot').innerHTML = adm ? '' : footer();
    if (io) io.disconnect();
    const v = $('#view');
    v.innerHTML = S.loadErr && !S.loaded && !adm ? loadError() : VIEWS[r.name](r);
    hydrate(document);
    document.title = (titleFor(r) ? titleFor(r) + ' | ' : '') + 'CAMERATCOM';
    if (!keepScroll) window.scrollTo(0, 0);
    afterRender(r);
  }
  const renderView = () => render(true);
  function titleFor(r) {
    if (r.name === 'p') { const p = prod(r.id); return p ? pname(p) : ''; }
    if (r.name === 'c') { const c = catOf(r.id); return c ? L(c, 'name') : ''; }
    const m = { shop: 'nav_all', deals: 'nav_deals', cart: 'cart', checkout: 'checkout', login: 'login', account: 'my_account', wishlist: 'wishlist', admin: 'admin', done: 'order_ready' };
    return m[r.name] ? t(m[r.name]) : (S.lang === 'ar' ? 'متجر معدات التصوير' : 'Camera gear store');
  }
  function loadError() {
    return `<div class="wrap">${empty('info', t('load_failed'), S.loadErr && S.loadErr.message ? '' : '', `<button class="btn btn-red" data-act="retry">${esc(t('retry'))}</button>`)}</div>`;
  }

  // ---------- chrome ----------
  function chromeTop(r) {
    const st = S.settings, u = S.user, ann = L(st, 'announce');
    const demo = S.mode === 'demo' && S.store ? `<div class="demo">${esc(t('demo_bar'))} <a href="#admin">${esc(t('demo_admin'))}</a></div>` : '';
    return `${demo}<div class="top"><div class="wrap">
      <div class="ann">${ann ? `${ic('chat')}<span>${esc(ann)}</span>` : ''}</div>
      ${st.phone ? `<a class="hide-s" href="${esc(waLink(t('wa_hello')))}" target="_blank" rel="noopener">${ic('chat')}<span class="ltr">${esc(st.phone)}</span></a>` : ''}
      <button data-act="lang" lang="${S.lang === 'ar' ? 'en' : 'ar'}" aria-label="${esc(t('lang_label'))}">${ic('globe')}<span>${esc(t('lang_name'))}</span></button>
      <button data-act="theme" aria-label="${esc(isDark() ? t('theme_light') : t('theme_dark'))}" title="${esc(isDark() ? t('theme_light') : t('theme_dark'))}">${ic(isDark() ? 'sun' : 'moon')}</button>
    </div></div>
    <header class="hdr"><div class="wrap">
      <a class="logo" href="#" aria-label="CAMERATCOM">${logo()}</a>
      <form class="sbox" role="search" data-form="search">${ic('search')}<input type="search" name="q" value="${esc(S.q)}" placeholder="${esc(t('search_ph'))}" aria-label="${esc(t('search'))}" enterkeyhint="search" autocomplete="off"><button type="submit">${esc(t('search'))}</button></form>
      <div class="acts">
        <a class="acct" href="${u ? '#account' : '#login'}" aria-label="${esc(u ? t('my_account') : t('login'))}">${ic('user')}<span>${esc(u ? t('hello', { name: firstName(u) }) : t('guest') + ' · ' + t('login'))}</span></a>
        <a class="ibtn" href="#wishlist" aria-label="${esc(t('wishlist'))}">${ic('heart')}<span class="cnt" data-wc ${S.wish.length ? '' : 'hidden'}>${S.wish.length}</span></a>
        <a class="cartbtn" href="#cart" aria-label="${esc(t('cart'))}">${cartBtnInner()}</a>
      </div>
    </div></header>
    <nav class="nav" aria-label="${esc(t('nav_categories'))}"><div class="wrap">
      <a href="#shop" class="${r.name === 'shop' ? 'on' : ''}">${ic('grid')}${esc(t('nav_all'))}</a>
      ${sortedCats().map((c) => `<a href="#c-${esc(c.id)}" class="${r.name === 'c' && r.id === c.id ? 'on' : ''}">${ic(c.icon)}${esc(L(c, 'name'))}</a>`).join('')}
      <a href="#deals" class="deal ${r.name === 'deals' ? 'on' : ''}">${ic('tag')}${esc(t('nav_deals'))}</a>
    </div></nav>`;
  }
  function footer() {
    const st = S.settings;
    const social = ['instagram', 'facebook', 'tiktok'].filter((k) => /^https:\/\//.test(st[k] || ''));
    return `<section class="band alt"><div class="wrap trust">${[['truck', 'trust1'], ['shield', 'trust2'], ['headset', 'trust3'], ['chat', 'trust4']].map(([i, k]) => `<div>${ic(i)}<span>${esc(t(k))}</span></div>`).join('')}</div></section>
    <footer class="ftr"><div class="wrap cols">
      <div><a class="logo" href="#" aria-label="CAMERATCOM">${logo()}</a><p class="about">${esc(t('footer_about'))}</p>
        ${social.length ? `<div class="soc">${social.map((k) => `<a href="${esc(st[k])}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join('')}</div>` : ''}</div>
      <div><h4>${esc(t('nav_categories'))}</h4><ul>${sortedCats().slice(0, 8).map((c) => `<li><a href="#c-${esc(c.id)}">${esc(L(c, 'name'))}</a></li>`).join('')}</ul></div>
      <div><h4>${esc(t('footer_links'))}</h4><ul>
        <li><a href="#shop">${esc(t('nav_all'))}</a></li><li><a href="#deals">${esc(t('nav_deals'))}</a></li>
        <li><a href="#cart">${esc(t('cart'))}</a></li><li><a href="#wishlist">${esc(t('wishlist'))}</a></li>
        <li><a href="${S.user ? '#account' : '#login'}">${esc(t('my_account'))}</a></li></ul></div>
      <div><h4>${esc(t('footer_contact'))}</h4><ul>
        <li><a href="${esc(waLink(t('wa_hello')))}" target="_blank" rel="noopener">${ic('chat')}<span>WhatsApp</span></a></li>
        ${st.phone ? `<li><a href="tel:${esc(cleanPhone(st.phone))}">${ic('phone')}<span class="ltr">${esc(st.phone)}</span></a></li>` : ''}
        ${st.email ? `<li><a href="mailto:${esc(st.email)}">${ic('mail')}<span>${esc(st.email)}</span></a></li>` : ''}
        ${L(st, 'address') ? `<li><span>${ic('pin')}<span>${esc(L(st, 'address'))}</span></span></li>` : ''}
        ${L(st, 'hours') ? `<li><span>${ic('clock')}<span>${esc(L(st, 'hours'))}</span></span></li>` : ''}
      </ul></div>
    </div><div class="bot"><div class="wrap"><span>© ${new Date().getFullYear()} CAMERATCOM — ${esc(t('rights'))}</span></div></div></footer>`;
  }

  // ---------- store views ----------
  function card(p) {
    const d = disc(p), w = S.wish.includes(p.id), name = pname(p), out = p.status === 'out';
    return `<article class="pc">
      <a class="ph" href="#p-${esc(p.id)}" aria-label="${esc(name)}">${img(p.images[0], 'thumb', name)}<span class="fb"></span></a>
      <div class="bdg">${d ? `<span class="badge">-${d}%</span>` : ''}${out ? `<span class="badge gray">${esc(t('out'))}</span>` : p.status === 'order' ? `<span class="badge amber">${esc(t('order'))}</span>` : ''}${p.visible === false ? `<span class="badge ink">${esc(t('hidden'))}</span>` : ''}</div>
      <button class="wish ${w ? 'on' : ''}" data-act="wish" data-id="${esc(p.id)}" aria-pressed="${w}" aria-label="${esc(w ? t('wish_remove') : t('wish_add'))}">${ic('heart')}</button>
      <div class="bd">
        ${p.brand ? `<span class="br">${esc(p.brand)}</span>` : ''}
        <a class="nm" href="#p-${esc(p.id)}">${esc(name)}</a>
        <div class="pr">${priceHTML(p.price)}${d ? `<span class="old">${esc(num(p.oldPrice))}</span>` : ''}</div>
        <button class="btn btn-dark btn-sm add" data-act="add" data-id="${esc(p.id)}" ${out ? 'disabled' : ''}>${ic('bag')}<span>${esc(t('add_to_cart'))}</span></button>
      </div></article>`;
  }
  function viewfinder(st) {
    let inner;
    if (st.heroImage) {
      const s = srcSync(st.heroImage, 'full');
      inner = s ? `<img src="${esc(s)}" alt="">` : `<img class="pending" data-ref="${esc(st.heroImage)}" data-size="full" alt="">`;
    } else {
      inner = `<div class="fbox"></div><div class="ap"><svg viewBox="0 0 100 100"><path fill="#E3120B" d="${MARK_D}"/></svg></div>`;
    }
    return `<div class="vf" aria-hidden="true">${inner}<span class="cn c1"></span><span class="cn c2"></span><span class="cn c3"></span><span class="cn c4"></span>
      <div class="hud t"><span class="rec"><i></i>REC</span><span>4K · 60P</span><span class="bat"></span></div>
      <div class="hud b"><span>F2.8</span><span>1/125</span><span>ISO 400</span><span>+0.0</span></div></div>`;
  }
  function vHome() {
    const st = S.settings, P = S.prods;
    const featured = P.filter((p) => p.featured).slice(0, 8);
    const deals = P.filter((p) => disc(p) > 0).slice(0, 8);
    const newest = [...P].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8);
    let alt = false;
    const band = (title, href, list) => { alt = !alt; return `<section class="band ${alt ? 'alt' : ''}"><div class="wrap"><div class="sh"><h2>${esc(title)}</h2><a href="${href}">${esc(t('view_all'))}${ic('chev', 'flip')}</a></div><div class="grid">${list.map(card).join('')}</div></div></section>`; };
    let body = '';
    if (!S.loaded) body = `<section class="band alt"><div class="wrap">${skelGrid(4)}</div></section>`;
    else if (!P.length) body = `<section class="band alt"><div class="wrap">${empty('box', t('no_products'), '', S.user?.isAdmin ? `<a class="btn btn-red" href="#admin-products">${esc(t('add_product'))}</a>` : '')}</div></section>`;
    else {
      if (featured.length) body += band(t('featured'), '#shop', featured);
      if (deals.length) body += band(t('deals'), '#deals', deals);
      body += band(t('new_arrivals'), '#shop', newest);
    }
    const steps = [['bag', 'step1'], ['chat', 'step2'], ['truck', 'step3']];
    return `<section class="hero"><div class="wrap">
        <div><h1>${esc(L(st, 'heroTitle'))}</h1><p>${esc(L(st, 'heroText'))}</p>
          <div class="ctas"><a class="btn btn-red" href="#shop">${esc(t('shop_now'))}${ic('chev', 'flip')}</a><a class="btn btn-line" href="${esc(waLink(t('wa_hello')))}" target="_blank" rel="noopener">${ic('chat')}${esc(t('chat_whatsapp'))}</a></div>
          <div class="usp"><span>${ic('truck')}${esc(t('trust1'))}</span><span>${ic('shield')}${esc(t('trust2'))}</span><span>${ic('chat')}${esc(t('trust4'))}</span></div>
        </div>${viewfinder(st)}</div></section>
      ${marquee()}
      ${body}
      <section class="band"><div class="wrap"><div class="sh"><h2>${esc(t('steps_title'))}</h2></div>
        <div class="steps">${steps.map(([i, k]) => `<div class="step">${ic(i)}<div><b>${esc(t(k + '_t'))}</b><p>${esc(t(k))}</p></div></div>`).join('')}</div></div></section>`;
  }
  // Moving strip of the store's brands (taken from the products), under the hero
  function marquee() {
    const count = {};
    S.prods.forEach((p) => { const b = String(p.brand || '').trim(); if (b) count[b] = (count[b] || 0) + 1; });
    const brands = Object.keys(count).sort((x, y) => count[y] - count[x]);
    if (!brands.length) return '';
    let list = brands;
    while (list.length < 14) list = list.concat(brands);
    const row = (hidden) => list.map((b) => `<button class="mq-i" data-act="brand" data-b="${esc(b)}" ${hidden ? 'tabindex="-1"' : ''}>${esc(b)}</button><svg class="mq-s" viewBox="0 0 100 100" aria-hidden="true"><path d="${MARK_D}"/></svg>`).join('');
    return `<section class="mq" aria-label="${esc(t('brands'))}"><div class="mq-t"><div class="mq-g">${row(false)}</div><div class="mq-g" aria-hidden="true">${row(true)}</div></div></section>`;
  }
  function search(list, q) {
    const toks = norm(q).split(' ').filter(Boolean);
    if (!toks.length) return list;
    return list.filter((p) => {
      const c = catOf(p.catId);
      const hay = norm([p.name_ar, p.name_en, p.brand, c && c.name_ar, c && c.name_en].join(' '));
      return toks.every((tk) => hay.includes(tk));
    });
  }
  function vList(r) {
    let list = S.prods, title = t('nav_all');
    if (r.name === 'c') { const c = catOf(r.id); title = c ? L(c, 'name') : t('nav_all'); list = list.filter((p) => p.catId === r.id); }
    if (r.name === 'deals') { title = t('deals'); list = list.filter((p) => disc(p) > 0); }
    const q = S.q.trim();
    if (q) { list = search(list, q); if (r.name === 'shop') title = t('search_for', { q }); }
    const brands = [...new Set(list.map((p) => p.brand).filter(Boolean))].sort();
    if (S.brand && brands.includes(S.brand)) list = list.filter((p) => p.brand === S.brand);
    if (S.stockOnly) list = list.filter((p) => p.status !== 'out');
    list = [...list].sort(S.sort === 'low' ? (a, b) => a.price - b.price : S.sort === 'high' ? (a, b) => b.price - a.price : (a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const chips = `<div class="chips"><a class="chip ${r.name === 'shop' ? 'on' : ''}" href="#shop">${esc(t('all'))}</a>${sortedCats().map((c) => `<a class="chip ${r.name === 'c' && r.id === c.id ? 'on' : ''}" href="#c-${esc(c.id)}">${ic(c.icon)}${esc(L(c, 'name'))}</a>`).join('')}<a class="chip ${r.name === 'deals' ? 'on' : ''}" href="#deals">${ic('tag')}${esc(t('nav_deals'))}</a></div>`;
    return `<div class="wrap band">
      <div class="lhead"><div><h1>${esc(title)}</h1><div class="cnt2">${S.loaded ? esc(t('results', { n: list.length })) : ''}${q ? ` · <button class="linkbtn" data-act="clearq">${esc(t('clear_search'))}</button>` : ''}</div></div>
        <div class="filters">
          ${brands.length > 1 ? `<select class="in" data-filter="brand" aria-label="${esc(t('brand'))}"><option value="">${esc(t('all_brands'))}</option>${brands.map((b) => `<option ${S.brand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}
          <select class="in" data-filter="sort" aria-label="${esc(t('sort'))}">${['new', 'low', 'high'].map((s) => `<option value="${s}" ${S.sort === s ? 'selected' : ''}>${esc(t('sort_' + s))}</option>`).join('')}</select>
          <label class="check"><input type="checkbox" data-filter="stock" ${S.stockOnly ? 'checked' : ''}>${esc(t('in_stock_only'))}</label>
        </div></div>
      ${chips}
      ${!S.loaded ? skelGrid(8) : list.length ? `<div class="grid">${list.map(card).join('')}</div>`
        : empty('search', q ? t('no_results', { q }) : t('no_products'), '', q ? `<button class="btn btn-line" data-act="clearq">${esc(t('clear_search'))}</button>` : `<a class="btn btn-line" href="#shop">${esc(t('nav_all'))}</a>`)}
    </div>`;
  }
  function parseSpecs(txt) {
    return String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
      const i = l.search(/[:：]/);
      return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ['', l];
    });
  }
  function vProduct(r) {
    if (!S.loaded) return `<div class="wrap band"><div class="pp"><div class="sk" style="aspect-ratio:1"></div><div><div class="sk" style="height:42px;margin-bottom:16px"></div><div class="sk" style="height:120px"></div></div></div></div>`;
    const p = prod(r.id);
    if (!p) return `<div class="wrap">${empty('search', t('not_found'), t('not_found_sub'), `<a class="btn btn-red" href="#shop">${esc(t('back_shop'))}</a>`)}</div>`;
    if (S.pd.id !== p.id) S.pd = { id: p.id, img: 0, tab: 'desc', qty: 1 };
    const c = catOf(p.catId), d = disc(p), name = pname(p), out = p.status === 'out', w = S.wish.includes(p.id);
    const imgs = p.images.length ? p.images : [''];
    const desc = L(p, 'desc'), specs = parseSpecs(L(p, 'specs'));
    let rel = S.prods.filter((x) => x.id !== p.id && x.catId === p.catId);
    if (rel.length < 4) rel = rel.concat(S.prods.filter((x) => x.id !== p.id && x.catId !== p.catId)).slice(0, 4); else rel = rel.slice(0, 4);
    const specT = specs.length ? `<table class="spec"><tbody>${specs.map(([k, v]) => (k ? `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>` : `<tr><td colspan="2">${esc(v)}</td></tr>`)).join('')}</tbody></table>` : `<p class="muted">—</p>`;
    return `<div class="wrap band">
      <nav class="crumbs" aria-label="breadcrumb"><a href="#">${esc(t('nav_home'))}</a>${ic('chev', 'flip')}<a href="#shop">${esc(t('nav_all'))}</a>${c ? `${ic('chev', 'flip')}<a href="#c-${esc(c.id)}">${esc(L(c, 'name'))}</a>` : ''}</nav>
      <div class="pp">
        <div class="gal">
          <div class="main"><div class="slides" data-slides>${imgs.map((ref) => `<div>${img(ref, 'full', name)}</div>`).join('')}</div>
            <div class="bdg">${d ? `<span class="badge">-${d}%</span>` : ''}${p.visible === false ? `<span class="badge ink">${esc(t('hidden'))}</span>` : ''}</div>
            ${imgs.length > 1 ? `<button class="arr p" data-act="slide" data-d="-1" aria-label="‹">${ic('chevl', 'flip')}</button><button class="arr n" data-act="slide" data-d="1" aria-label="›">${ic('chev', 'flip')}</button>` : ''}
          </div>
          ${imgs.length > 1 ? `<div class="thumbs">${imgs.map((ref, i) => `<button data-act="thumb" data-i="${i}" class="${i === S.pd.img ? 'on' : ''}" aria-label="${i + 1}">${img(ref, 'thumb', '')}</button>`).join('')}</div>` : ''}
        </div>
        <div class="info">
          ${p.brand ? `<div class="brand">${esc(p.brand)}</div>` : ''}
          <h1>${esc(name)}</h1>
          <div class="pr">${priceHTML(p.price)}${d ? `<span class="old">${esc(money(p.oldPrice))}</span><span class="badge">${esc(t('off', { n: d }))}</span>` : ''}</div>
          <div class="stock s-${esc(p.status)}">${esc(t(p.status))}</div>
          ${desc ? `<p class="lead">${esc(desc)}</p>` : ''}
          <div class="qrow"><span class="lbl">${esc(t('qty'))}</span>${qtyCtl(S.pd.qty, 'pd')}</div>
          <div class="buy">
            <button class="btn btn-red" data-act="add" data-id="${esc(p.id)}" data-pd="1" ${out ? 'disabled' : ''}>${ic('bag')}${esc(t('add_to_cart'))}</button>
            <button class="btn btn-dark" data-act="buynow" data-id="${esc(p.id)}" ${out ? 'disabled' : ''}>${esc(t('buy_now'))}</button>
          </div>
          <div class="minis">
            <a class="btn btn-ghost btn-sm" href="${esc(waLink(t('wa_ask_msg', { name, url: productUrl(p) })))}" target="_blank" rel="noopener">${ic('chat')}${esc(t('ask_whatsapp'))}</a>
            <button class="btn btn-ghost btn-sm" data-act="wish" data-id="${esc(p.id)}" aria-pressed="${w}">${ic('heart')}${esc(w ? t('wish_remove') : t('wish_add'))}</button>
            <button class="btn btn-ghost btn-sm" data-act="copylink" data-id="${esc(p.id)}">${ic('link')}${esc(t('share'))}</button>
          </div>
          <div class="perks"><div>${ic('truck')}${esc(t('trust1'))}</div><div>${ic('chat')}${esc(t('trust4'))}</div><div>${ic('shield')}${esc(t('trust2'))}</div></div>
        </div>
      </div>
      <div class="tabs" role="tablist">${['desc', 'specs'].map((k) => `<button role="tab" data-act="ptab" data-t="${k}" class="${S.pd.tab === k ? 'on' : ''}" aria-selected="${S.pd.tab === k}">${esc(t(k === 'desc' ? 'description' : 'specs'))}</button>`).join('')}</div>
      <div role="tabpanel">${S.pd.tab === 'desc' ? `<p class="desc">${esc(desc || t('no_desc'))}</p>` : specT}</div>
      ${rel.length ? `<div style="margin-top:56px"><div class="sh"><h2>${esc(t('related'))}</h2></div><div class="grid">${rel.map(card).join('')}</div></div>` : ''}
    </div>`;
  }
  const deliveryFee = (method, area) => (method === 'pickup' ? 0 : Number(zoneOf(area)?.fee) || 0);
  function summary(lines, method, withBtn, area) {
    const sub = lines.reduce((a, x) => a + x.qty * x.p.price, 0), fee = deliveryFee(method, area), n = lines.reduce((a, x) => a + x.qty, 0);
    const byArea = !area && zones().some((z) => Number(z.fee) > 0);
    const feeTxt = method === 'pickup' ? t('pickup_free') : fee ? money(fee) : byArea ? t('delivery_by_area') : t('delivery_tbd');
    return `<aside class="sum"><h3>${esc(t('order_summary'))}</h3>
      ${withBtn ? '' : lines.map(({ p, qty }) => `<div class="mi"><span class="ph">${img(p.images[0], 'thumb', '')}</span><div>${esc(pname(p))}<div class="q">${qty} × ${esc(money(p.price))}</div></div><b class="nowrap">${esc(money(qty * p.price))}</b></div>`).join('')}
      <div class="ln"><span>${esc(t('subtotal'))} · ${esc(t('items_n', { n }))}</span><b>${esc(money(sub))}</b></div>
      <div class="ln"><span>${esc(t('delivery'))}</span><b>${esc(feeTxt)}</b></div>
      <div class="ln tot"><span>${esc(t('total'))}</span><b>${esc(money(sub + fee))}</b></div>
      ${withBtn ? `<a class="btn btn-red btn-block" href="#checkout">${esc(t('checkout'))}${ic('chev', 'flip')}</a><a class="btn btn-ghost btn-block" href="#shop">${esc(t('continue_shopping'))}</a>` : ''}
    </aside>`;
  }
  function vCart() {
    if (!S.loaded) return `<div class="wrap band">${skelGrid(2)}</div>`;
    const lines = cartLines();
    if (!lines.length) return `<div class="wrap">${empty('bag', t('cart_empty'), t('cart_empty_sub'), `<a class="btn btn-red" href="#shop">${esc(t('continue_shopping'))}</a>`)}</div>`;
    return `<div class="wrap band"><div class="pagehead"><h1>${esc(t('cart_title'))}</h1></div><div class="two">
      <div class="cl">${lines.map(({ id, qty, p }) => `<div class="ci ${p.status === 'out' ? 'gone' : ''}">
        <a class="ph" href="#p-${esc(id)}">${img(p.images[0], 'thumb', pname(p))}</a>
        <div><a class="nm" href="#p-${esc(id)}">${esc(pname(p))}</a><div class="meta">${p.brand ? `<bdi>${esc(p.brand)}</bdi> · ` : ''}<bdi>${esc(money(p.price))}</bdi></div>${p.status === 'out' ? `<div class="err">${esc(t('unavailable_item'))}</div>` : ''}</div>
        <div class="end">${qtyCtl(qty, 'c', id, 'sm')}${priceHTML(p.price * qty)}<button class="btn btn-ghost btn-sm" data-act="rm" data-id="${esc(id)}">${ic('trash')}${esc(t('remove'))}</button></div>
      </div>`).join('')}</div>
      ${summary(okLines(), 'delivery', true)}</div></div>`;
  }
  function vCheckout() {
    if (!S.loaded) return `<div class="wrap band">${skelGrid(2)}</div>`;
    const lines = okLines();
    if (!lines.length) return `<div class="wrap">${empty('bag', t('cart_empty'), t('cart_empty_sub'), `<a class="btn btn-red" href="#shop">${esc(t('continue_shopping'))}</a>`)}</div>`;
    const u = S.user, co = S.co, f = co.form, m = co.method;
    let left;
    if (!u && !co.guest) {
      left = `<div class="panel"><h2>${esc(t('how_continue'))}</h2><p class="sub">${esc(t('login_benefit'))}</p>
        <div class="choice"><button class="btn btn-dark" data-act="loginnext" data-next="checkout">${ic('user')}${esc(t('login'))} / ${esc(t('register'))}</button><button class="btn btn-line" data-act="guest">${esc(t('continue_guest'))}</button></div></div>`;
    } else {
      left = `<form class="panel" data-form="checkout" novalidate>
        ${u ? `<div class="who">${ic('user')}<span>${esc(t('signed_as', { name: u.name || u.email }))}</span></div>` : `<div class="who"><span>${esc(t('guest_note'))}</span><button type="button" class="linkbtn" data-act="loginnext" data-next="checkout">${esc(t('login'))}</button></div>`}
        <h2>${esc(t('your_details'))}</h2>
        <div class="row2">${field('name', t('full_name'), f.name, { errs: co.errs, auto: 'name', pre: 'co' })}${field('phone', t('phone'), f.phone, { errs: co.errs, type: 'tel', auto: 'tel', ph: t('phone_ph'), dir: 'ltr', pre: 'co' })}</div>
        <div class="field"><span class="lbl">${esc(t('method'))}</span><div class="rcs">
          <label class="rc"><input type="radio" name="method" value="delivery" ${m === 'delivery' ? 'checked' : ''}><span>${ic('truck')}${esc(t('m_delivery'))}</span></label>
          <label class="rc"><input type="radio" name="method" value="pickup" ${m === 'pickup' ? 'checked' : ''}><span>${ic('store')}${esc(t('m_pickup'))}</span></label></div></div>
        ${m === 'delivery' ? `<div class="row2">${field('area', t('area'), f.area, { errs: co.errs, options: zoneOptions(f.area), pre: 'co' })}${field('city', t('city'), f.city, { errs: co.errs, ph: t('city_ph'), auto: 'address-level2', pre: 'co' })}</div>${field('address', t('address'), f.address, { errs: co.errs, area: true, rows: 2, ph: t('address_ph'), auto: 'street-address', pre: 'co' })}` : ''}
        ${field('notes', t('notes'), f.notes, { area: true, rows: 2, ph: t('notes_ph'), pre: 'co' })}
        <div class="note">${ic('chat')}<span>${esc(t('wa_note'))}</span></div>
        <button class="btn btn-wa btn-block" type="submit" style="margin-top:16px" ${co.busy ? 'disabled' : ''}>${ic('chat')}${esc(co.busy ? t('sending') : t('send_whatsapp'))}</button>
      </form>`;
    }
    return `<div class="wrap band"><div class="pagehead"><h1>${esc(t('checkout'))}</h1></div><div class="two"><div>${left}</div>${summary(lines, m, false, f.area)}</div></div>`;
  }
  function vDone() {
    const o = S.lastOrder;
    if (!o) return `<div class="wrap">${empty('bag', t('cart_empty'), '', `<a class="btn btn-red" href="#shop">${esc(t('continue_shopping'))}</a>`)}</div>`;
    return `<div class="wrap"><div class="done"><div class="ok">${ic('check')}</div><h1>${esc(t('order_ready'))}</h1>
      <p>${esc(t('order_ready_sub', { code: o.code }))}</p><div class="code">${esc(o.code)}</div>
      <div><a class="btn btn-wa" href="${esc(o.url)}" target="_blank" rel="noopener">${ic('chat')}${esc(t('open_whatsapp'))}</a><a class="btn btn-line" href="#shop">${esc(t('continue_shopping'))}</a></div>
      <p class="small muted" style="margin-top:14px">${esc(t('wa_not_open'))}</p></div></div>`;
  }
  function authForm(kind, ctx = 'store') {
    const A = S.auth, f = A.form, reg = kind === 'register';
    return `<form data-form="${kind}" data-ctx="${ctx}" novalidate>
      ${reg ? field('name', t('full_name'), f.name, { errs: A.errs, auto: 'name', pre: 'au' }) + field('phone', t('phone'), f.phone, { errs: A.errs, type: 'tel', auto: 'tel', ph: t('phone_ph'), dir: 'ltr', pre: 'au' }) : ''}
      ${field('email', t('email'), f.email, { errs: A.errs, type: 'email', auto: 'email', dir: 'ltr', pre: 'au' })}
      ${field('pass', t('password'), f.pass, { errs: A.errs, type: 'password', auto: reg ? 'new-password' : 'current-password', dir: 'ltr', pre: 'au' })}
      ${!reg ? `<button type="button" class="linkbtn" data-act="forgot">${esc(t('forgot'))}</button>` : ''}
      ${A.err ? `<p class="err" role="alert" style="margin:8px 0">${esc(A.err)}</p>` : ''}
      <button class="btn btn-red btn-block" type="submit" style="margin-top:10px" ${A.busy ? 'disabled' : ''}>${esc(reg ? (ctx === 'setup' ? t('admin_setup_title') : t('register')) : t('login'))}</button>
    </form>
    ${enableGoogleSignIn && S.mode === 'firebase' && ctx !== 'setup' ? `<div class="or">${esc(t('or'))}</div><button class="btn btn-line btn-block gbtn" data-act="google"><b>G</b>${esc(t('google'))}</button>` : ''}`;
  }
  function vLogin() {
    const A = S.auth, tab = A.tab;
    return `<div class="wrap band"><div class="auth"><div class="panel">
      <div class="seg2" role="tablist"><button role="tab" data-act="atab" data-t="login" class="${tab === 'login' ? 'on' : ''}" aria-selected="${tab === 'login'}">${esc(t('login'))}</button><button role="tab" data-act="atab" data-t="register" class="${tab === 'register' ? 'on' : ''}" aria-selected="${tab === 'register'}">${esc(t('register'))}</button></div>
      <h2 style="margin-bottom:16px">${esc(tab === 'login' ? t('login_title') : t('register_title'))}</h2>
      ${authForm(tab)}
      <div class="or">${esc(t('or'))}</div>
      <button class="btn btn-ghost btn-block" data-act="guest">${esc(t('continue_guest'))}</button>
    </div></div></div>`;
  }
  function vAccount() {
    const u = S.user;
    if (!u) return `<div class="boot">${loaderSVG()}</div>`;
    const o = S.myOrders;
    return `<div class="wrap band"><div class="ahead"><div><h1>${esc(t('my_account'))}</h1><p class="muted ltr" style="display:inline-block">${esc(u.email)}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${u.isAdmin ? `<a class="btn btn-dark" href="#admin">${ic('grid')}${esc(t('admin'))}</a>` : ''}<button class="btn btn-line" data-act="logout">${ic('logout')}${esc(t('logout'))}</button></div></div>
      <div class="acc">
        <form class="panel" data-form="profile" novalidate><h2 style="margin-bottom:14px">${esc(t('profile'))}</h2>
          ${field('name', t('full_name'), u.name, { auto: 'name', pre: 'pf' })}${field('phone', t('phone'), u.phone, { type: 'tel', dir: 'ltr', ph: t('phone_ph'), pre: 'pf' })}
          <div class="row2">${field('area', t('area'), u.area, { options: zoneOptions(u.area), pre: 'pf' })}${field('city', t('city'), u.city, { ph: t('city_ph'), pre: 'pf' })}</div>${field('address', t('address'), u.address, { area: true, rows: 2, ph: t('address_ph'), pre: 'pf' })}
          <button class="btn btn-red" type="submit">${esc(t('save'))}</button></form>
        <div class="panel"><h2 style="margin-bottom:6px">${esc(t('my_orders'))}</h2>
          ${o === null ? `<div class="sk" style="height:120px;margin-top:10px"></div>` : o.length ? o.map((x) => `<div class="orow"><div><div class="c">${esc(x.code)}</div><div class="d">${esc(fmtDate(x.createdAt))} · ${esc(t('items_n', { n: x.count || x.items?.length || 0 }))}</div></div><div style="text-align:end">${statusChip(x.status || 'new')}<div class="nowrap" style="font-weight:700;margin-top:4px">${esc(money(x.total))}</div></div></div>`).join('') : `<p class="muted">${esc(t('no_orders'))}</p>`}
        </div>
      </div></div>`;
  }
  function vWishlist() {
    const list = S.wish.map(prod).filter(Boolean);
    return `<div class="wrap band"><div class="pagehead"><h1>${esc(t('wishlist'))}</h1></div>
      ${!S.loaded ? skelGrid(4) : list.length ? `<div class="grid">${list.map(card).join('')}</div>` : empty('heart', t('wish_empty'), '', `<a class="btn btn-red" href="#shop">${esc(t('continue_shopping'))}</a>`)}</div>`;
  }
  const loaderSVG = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#E3120B" d="${MARK_D}"/></svg>`;

  // ---------- checkout logic ----------
  function readForm(form, target) { new FormData(form).forEach((v, k) => { if (k !== 'method') target[k] = String(v); }); }
  function waMessage(o) {
    const V = (k, v) => t(k, { v });
    const L2 = [t('w_title', { store: S.settings.storeName || 'CAMERATCOM' }), t('w_code', { code: o.code }), '', t('w_items')];
    o.items.forEach((it, i) => {
      L2.push(`${i + 1}) ${it.name}`);
      L2.push(`   ${it.qty} × ${money(it.price)} = ${money(it.qty * it.price)}`);
    });
    const feeTxt = o.method === 'pickup' ? t('m_pickup') : o.deliveryFee ? money(o.deliveryFee) : t('delivery_tbd');
    L2.push('', V('w_subtotal', money(o.subtotal)), V('w_delivery', feeTxt), V('w_total', money(o.total)), '', t('w_customer'),
      V('w_name', o.customer.name), V('w_phone', o.customer.phone), V('w_method', o.method === 'pickup' ? t('m_pickup') : t('m_delivery')));
    if (o.customer.area) L2.push(V('w_area', o.customer.area));
    if (o.customer.city) L2.push(V('w_city', o.customer.city));
    if (o.customer.address) L2.push(V('w_address', o.customer.address));
    if (o.customer.notes) L2.push(V('w_notes', o.customer.notes));
    L2.push('', t('w_end'));
    return L2.join('\n');
  }
  async function submitCheckout(form) {
    const co = S.co, f = co.form;
    readForm(form, f);
    const errs = {};
    if (!f.name || f.name.trim().length < 2) errs.name = t('err_required');
    if (!validPhone(f.phone)) errs.phone = f.phone ? t('err_phone') : t('err_required');
    if (co.method === 'delivery') {
      if (!f.area) errs.area = t('err_required');
      if (!f.city || f.city.trim().length < 2) errs.city = t('err_required');
      if (!f.address || f.address.trim().length < 3) errs.address = t('err_required');
    }
    co.errs = errs;
    if (Object.keys(errs).length) { renderView(); const bad = $('.field.bad .in'); if (bad) bad.focus(); return; }
    const lines = okLines();
    if (!lines.length) return;
    const items = lines.map(({ p, qty }) => ({ id: p.id, name: pname(p).slice(0, 160), brand: String(p.brand || '').slice(0, 40), price: p.price, qty }));
    const subtotal = Math.round(items.reduce((a, x) => a + x.price * x.qty, 0) * 100) / 100;
    const fee = deliveryFee(co.method, f.area);
    const order = {
      items, count: items.reduce((a, x) => a + x.qty, 0), subtotal, deliveryFee: fee, total: Math.round((subtotal + fee) * 100) / 100,
      customer: {
        name: f.name.trim().slice(0, 80), phone: cleanPhone(f.phone).slice(0, 25),
        area: co.method === 'delivery' ? zoneName(f.area).slice(0, 60) : '', city: co.method === 'delivery' ? f.city.trim().slice(0, 60) : '',
        address: co.method === 'delivery' ? f.address.trim().slice(0, 300) : '',
        notes: (f.notes || '').trim().slice(0, 500),
      },
      method: co.method, lang: S.lang,
    };
    co.busy = true; renderView();
    let code;
    try { ({ code } = await S.store.createOrder(order)); } catch (e) {
      console.warn('Order not saved, continuing on WhatsApp', e);
      code = 'CT-' + Date.now().toString(36).slice(-5).toUpperCase();
    }
    const url = waLink(waMessage({ ...order, code }));
    S.lastOrder = { code, url }; LS.set('ct_last', S.lastOrder);
    if (!S.user) LS.set('ct_guest', { name: f.name, phone: cleanPhone(f.phone), area: f.area || '', city: f.city || '', address: f.address || '' });
    if (S.user && ['name', 'phone', 'area', 'city', 'address'].some((k) => !S.user[k])) {
      S.store.saveProfile({ name: S.user.name || f.name, phone: S.user.phone || cleanPhone(f.phone), area: S.user.area || f.area || '', city: S.user.city || f.city || '', address: S.user.address || f.address || '' }).catch(() => {});
    }
    S.cart = S.cart.filter((it) => !items.some((x) => x.id === it.id)); saveCart();
    co.busy = false; co.errs = {}; f.notes = ''; S.myOrders = null;
    try { window.open(url, '_blank', 'noopener'); } catch { /* the button on the next page opens it */ }
    location.hash = '#done';
  }

  // ---------- auth logic ----------
  async function submitAuth(form) {
    const kind = form.dataset.form, ctx = form.dataset.ctx, A = S.auth, f = A.form;
    readForm(form, f);
    const errs = {};
    if (kind === 'register') {
      if (!f.name || f.name.trim().length < 2) errs.name = t('err_required');
      if (ctx !== 'setup' && !validPhone(f.phone)) errs.phone = f.phone ? t('err_phone') : t('err_required');
    }
    if (!EMAIL.test((f.email || '').trim())) errs.email = t('err_email');
    if (!f.pass || f.pass.length < 6) errs.pass = t('err_pass');
    A.errs = errs; A.err = '';
    if (Object.keys(errs).length) { renderView(); return; }
    A.busy = true; renderView();
    try {
      if (kind === 'login') await S.store.signIn(f.email, f.pass);
      else await S.store.signUp({ name: f.name.trim(), phone: cleanPhone(f.phone || ''), email: f.email.trim(), pass: f.pass });
      if (ctx === 'setup') { await S.store.claimAdmin(); S.adm.setupDone = true; toast(t('admin_claimed')); }
      A.form = {}; A.busy = false; A.errs = {};
      afterLogin(ctx);
    } catch (e) { A.busy = false; A.err = errMsg(e); renderView(); }
  }
  function afterLogin(ctx) {
    S.auth.tab = 'login';
    if (ctx === 'admin' || ctx === 'setup') { renderView(); return; }
    const n = S.auth.next; S.auth.next = '';
    location.hash = '#' + (n || 'account');
    if (n === 'checkout') S.co.guest = false;
    renderView();
  }

  // ---------- admin ----------
  const ADMIN_TABS = [['overview', 'grid'], ['products', 'box'], ['categories', 'folder'], ['orders', 'receipt'], ['customers', 'users'], ['settings', 'sliders']];
  function vAdmin(r) {
    if (!S.store || !S.authReady) return `<div class="boot">${loaderSVG()}</div>`;
    const u = S.user;
    if (S.adm.setupDone === null) { loadAdminState(); return `<div class="boot">${loaderSVG()}</div>`; }
    const head = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px"><a class="logo" href="#">${logo()}</a><button class="btn btn-ghost btn-sm" data-act="lang">${ic('globe')}${esc(t('lang_name'))}</button></div>`;
    if (!u) {
      const setup = !S.adm.setupDone;
      const demoHint = S.mode === 'demo' ? `<div class="note" style="margin-bottom:16px">${ic('info')}<span><b class="ltr">admin@cameratcom.com</b> / <b class="ltr">admin123</b> <button class="linkbtn" data-act="demofill">${esc(S.lang === 'ar' ? 'تعبئة' : 'Fill in')}</button></span></div>` : '';
      return `<div class="wrap band"><div class="auth">${head}<div class="panel">
        <h2>${esc(setup ? t('admin_setup_title') : t('admin_login'))}</h2><p class="sub">${esc(setup ? t('admin_setup_sub') : t('admin_login_sub'))}</p>
        ${demoHint}${authForm(setup ? 'register' : 'login', setup ? 'setup' : 'admin')}
        </div><p style="text-align:center;margin-top:14px"><a class="linkbtn" href="#">${ic('store')}&nbsp;${esc(t('view_store'))}</a></p></div></div>`;
    }
    if (!u.isAdmin) {
      return `<div class="wrap band"><div class="auth">${head}<div class="panel">
        ${S.adm.setupDone ? `<h2>${esc(t('admin'))}</h2><p class="sub">${esc(t('not_admin'))}</p><p class="muted ltr" style="margin-bottom:16px">${esc(u.email)}</p><button class="btn btn-dark btn-block" data-act="logout">${esc(t('switch_account'))}</button>`
          : `<h2>${esc(t('admin_setup_title'))}</h2><p class="sub">${esc(t('admin_setup_sub'))}</p><p class="muted ltr" style="margin-bottom:16px">${esc(u.email)}</p><button class="btn btn-red btn-block" data-act="claim">${esc(t('admin_claim'))}</button><button class="btn btn-ghost btn-block" data-act="logout" style="margin-top:8px">${esc(t('switch_account'))}</button>`}
        </div></div></div>`;
    }
    const tab = ADMIN_TABS.some(([k]) => k === r.id) ? r.id : 'overview';
    ensureAdminData(tab);
    const newCount = (S.adm.orders || []).filter((o) => o.status === 'new').length;
    const body = { overview: aOverview, products: aProducts, categories: aCategories, orders: aOrders, customers: aCustomers, settings: aSettings }[tab]();
    return `<div class="adm"><aside class="side">
      <a class="logo" href="#">${logo()}</a>
      ${ADMIN_TABS.map(([k, i]) => `<a href="#admin-${k}" class="${tab === k ? 'on' : ''}">${ic(i)}<span>${esc(t(k))}</span>${k === 'orders' && newCount ? `<span class="badge" style="margin-inline-start:auto">${newCount}</span>` : ''}</a>`).join('')}
      <span class="sp"></span>
      <a href="#">${ic('store')}<span>${esc(t('view_store'))}</span></a>
      <button data-act="lang">${ic('globe')}<span>${esc(t('lang_name'))}</span></button>
      <button data-act="theme">${ic(isDark() ? 'sun' : 'moon')}<span>${esc(isDark() ? t('theme_light') : t('theme_dark'))}</span></button>
      <button data-act="logout">${ic('logout')}<span>${esc(t('logout'))}</span></button>
      <div class="who2 ltr">${esc(u.email)}</div>
    </aside><section class="amain">
      <div class="note" style="margin-bottom:18px">${ic('info')}<span>${esc(S.mode === 'demo' ? t('demo_admin_note') : t('fb_note'))}</span></div>
      ${body}</section></div>`;
  }
  async function loadAdminState() {
    if (S.adm.loading.state) return;
    S.adm.loading.state = true;
    try { S.adm.setupDone = (await S.store.adminState()).setupDone; } catch { S.adm.setupDone = true; }
    S.adm.loading.state = false;
    if (route().name === 'admin') renderView();
  }
  function ensureAdminData(tab) {
    const need = { prods: ['overview', 'products', 'categories'], orders: ['overview', 'orders'], customers: ['overview', 'customers'] };
    Object.entries(need).forEach(([k, tabs]) => {
      if (!tabs.includes(tab) || S.adm[k] !== null || S.adm.loading[k]) return;
      S.adm.loading[k] = true;
      const job = k === 'prods' ? S.store.loadCatalog({ admin: true }).then((c) => { S.cats = c.categories; S.settings = c.settings; return c.products; })
        : k === 'orders' ? S.store.listOrders() : S.store.listCustomers();
      job.then((v) => { S.adm[k] = v; }).catch((e) => { toast(errMsg(e), null, 'err'); S.adm[k] = []; })
        .finally(() => { S.adm.loading[k] = false; if (route().name === 'admin') renderView(); });
    });
  }
  const aHead = (title, extra = '') => `<div class="ahead"><h1>${esc(title)}</h1><div style="display:flex;gap:8px;flex-wrap:wrap">${extra}</div></div>`;
  const loadingBox = () => `<div class="sk" style="height:220px"></div>`;
  function aOverview() {
    const P = S.adm.prods, O = S.adm.orders, C = S.adm.customers;
    const stat = (v, label, hot) => `<div class="card stat ${hot ? 'hot' : ''}"><b>${v === null ? '…' : esc(v)}</b><span>${esc(label)}</span></div>`;
    const doneVal = O ? O.filter((o) => o.status === 'done').reduce((a, o) => a + (Number(o.total) || 0), 0) : null;
    return `${aHead(t('overview'), `<button class="btn btn-red" data-act="pnew">${ic('plus')}${esc(t('add_product'))}</button>`)}
      <div class="stats">
        ${stat(O ? O.filter((o) => o.status === 'new').length : null, t('new_orders'), true)}
        ${stat(P ? P.filter((p) => p.visible !== false).length : null, t('products_live'))}
        ${stat(S.cats.length, t('categories'))}
        ${stat(C ? C.length : null, t('customers'))}
        ${stat(doneVal === null ? null : money(doneVal), t('orders_value'))}
      </div>
      <div class="ahead" style="margin-top:8px"><h2 style="font-size:26px">${esc(t('recent_orders'))}</h2><a class="linkbtn" href="#admin-orders">${esc(t('view_all'))}</a></div>
      ${O === null ? loadingBox() : O.length ? `<div class="card">${O.slice(0, 5).map(orderRow).join('')}</div>` : `<div class="card">${empty('receipt', t('orders_empty'))}</div>`}`;
  }
  function aProducts() {
    const P = S.adm.prods;
    let list = P || [];
    if (S.adm.cat) list = list.filter((p) => (S.adm.cat === '_none' ? !catOf(p.catId) : p.catId === S.adm.cat));
    if (S.adm.q.trim()) list = search(list, S.adm.q);
    list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return `${aHead(t('products'), `<button class="btn btn-red" data-act="pnew">${ic('plus')}${esc(t('add_product'))}</button>`)}
      <div class="tools"><input class="in" type="search" data-adm="q" value="${esc(S.adm.q)}" placeholder="${esc(t('search_products'))}" aria-label="${esc(t('search_products'))}">
        <select class="in" data-adm="cat" aria-label="${esc(t('category'))}"><option value="">${esc(t('all_categories'))}</option>${sortedCats().map((c) => `<option value="${esc(c.id)}" ${S.adm.cat === c.id ? 'selected' : ''}>${esc(L(c, 'name'))}</option>`).join('')}<option value="_none" ${S.adm.cat === '_none' ? 'selected' : ''}>${esc(t('uncategorized'))}</option></select></div>
      <div data-ptable>${P === null ? loadingBox() : productTable(list)}</div>`;
  }
  function productTable(list) {
    if (!list.length) return `<div class="card">${empty('box', S.adm.prods.length ? t('no_results', { q: S.adm.q }) : t('no_products_admin'), '', S.adm.prods.length ? '' : `<button class="btn btn-red" data-act="pnew">${ic('plus')}${esc(t('add_product'))}</button>`)}</div>`;
    return `<div class="card"><table class="tbl stack"><thead><tr><th></th><th>${esc(t('products'))}</th><th>${esc(t('category'))}</th><th class="num">${esc(t('price'))}</th><th>${esc(t('status'))}</th><th></th></tr></thead><tbody>
      ${list.map((p) => { const c = catOf(p.catId); return `<tr>
        <td class="tdimg"><div class="tn">${img(p.images[0], 'thumb', '')}</div></td>
        <td><div class="nmc">${esc(pname(p))}</div><div class="sub2">${esc(p.brand || '')}${p.visible === false ? ` · ${esc(t('hidden'))}` : ''}</div></td>
        <td>${esc(c ? L(c, 'name') : t('uncategorized'))}</td>
        <td class="num"><b>${esc(money(p.price))}</b>${disc(p) ? `<div class="sub2 old">${esc(money(p.oldPrice))}</div>` : ''}</td>
        <td><span class="stock s-${esc(p.status)}" style="margin:0">${esc(t(p.status))}</span></td>
        <td><div class="rowacts">
          <button class="ibtn ${p.featured ? 'on' : ''}" data-act="pfeat" data-id="${esc(p.id)}" aria-pressed="${!!p.featured}" title="${esc(t('featured_label'))}" aria-label="${esc(t('featured_label'))}">${ic('star')}</button>
          <button class="ibtn" data-act="pvis" data-id="${esc(p.id)}" title="${esc(t('visible_label'))}" aria-label="${esc(t('visible_label'))}">${ic(p.visible === false ? 'eyeoff' : 'eye')}</button>
          <button class="ibtn" data-act="pedit" data-id="${esc(p.id)}" title="${esc(t('edit'))}" aria-label="${esc(t('edit'))}">${ic('edit')}</button>
          <button class="ibtn" data-act="pdel" data-id="${esc(p.id)}" title="${esc(t('delete'))}" aria-label="${esc(t('delete'))}">${ic('trash')}</button>
        </div></td></tr>`; }).join('')}
    </tbody></table></div>`;
  }
  function aCategories() {
    const cats = sortedCats(), P = S.adm.prods || [];
    return `${aHead(t('categories'), `${!cats.length ? `<button class="btn btn-line" data-act="starter">${esc(t('starter_cats'))}</button>` : ''}<button class="btn btn-red" data-act="cnew">${ic('plus')}${esc(t('add_category'))}</button>`)}
      ${!cats.length ? `<div class="card">${empty('folder', t('no_cats_admin'), '', `<button class="btn btn-red" data-act="starter">${esc(t('starter_cats'))}</button>`)}</div>`
        : `<div class="card"><table class="tbl stack"><thead><tr><th></th><th>${esc(t('name_ar'))}</th><th>${esc(t('name_en'))}</th><th class="num">${esc(t('products'))}</th><th></th></tr></thead><tbody>
        ${cats.map((c, i) => `<tr><td class="tdimg"><div class="tn" style="display:grid;place-items:center;color:var(--red-t)">${ic(c.icon)}</div></td>
          <td class="nmc">${esc(c.name_ar || '—')}</td><td class="nmc">${esc(c.name_en || '—')}</td>
          <td class="num">${P.filter((p) => p.catId === c.id).length}</td>
          <td><div class="rowacts">
            <button class="ibtn" data-act="cmove" data-id="${esc(c.id)}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="${esc(t('move_up'))}" title="${esc(t('move_up'))}">${ic('up')}</button>
            <button class="ibtn" data-act="cmove" data-id="${esc(c.id)}" data-d="1" ${i === cats.length - 1 ? 'disabled' : ''} aria-label="${esc(t('move_down'))}" title="${esc(t('move_down'))}">${ic('down')}</button>
            <button class="ibtn" data-act="cedit" data-id="${esc(c.id)}" aria-label="${esc(t('edit'))}" title="${esc(t('edit'))}">${ic('edit')}</button>
            <button class="ibtn" data-act="cdel" data-id="${esc(c.id)}" aria-label="${esc(t('delete'))}" title="${esc(t('delete'))}">${ic('trash')}</button>
          </div></td></tr>`).join('')}</tbody></table></div>`}`;
  }
  function orderRow(o) {
    const c = o.customer || {};
    return `<div class="ord"><div class="top2">
        <span class="c ltr">${esc(o.code)}</span>${statusChip(o.status || 'new')}<span class="muted small">${esc(fmtDate(o.createdAt))} ${esc(fmtTime(o.createdAt))}</span>
        <span class="sp"></span><b class="nowrap">${esc(money(o.total))}</b></div>
      <div class="top2" style="margin-top:6px"><span><b>${esc(c.name)}</b> · <span class="ltr">${esc(c.phone)}</span></span>
        <span class="muted small">${esc(o.method === 'pickup' ? t('m_pickup') : t('m_delivery'))}${c.area ? ' · ' + esc(c.area) : ''}${c.city ? ' · ' + esc(c.city) : ''} · ${esc(o.uid ? t('member_order') : t('guest_order'))}</span></div>
      <details><summary>${esc(t('order_items'))} (${esc(t('items_n', { n: o.count || 0 }))})</summary><div class="lines">
        ${(o.items || []).map((it) => `<div><span>${esc(it.qty)} × ${esc(it.name)}</span><span class="nowrap">${esc(money(it.qty * it.price))}</span></div>`).join('')}
        ${c.address ? `<div><span class="muted">${esc(t('address'))}: ${esc(c.address)}</span></div>` : ''}${c.notes ? `<div><span class="muted">${esc(t('notes'))}: ${esc(c.notes)}</span></div>` : ''}
      </div></details>
      <div class="top2" style="margin-top:8px">
        <select class="in" data-ostatus="${esc(o.id)}" aria-label="${esc(t('status'))}">${['new', 'confirmed', 'done', 'cancelled'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${esc(t('status_' + s))}</option>`).join('')}</select>
        <a class="btn btn-wa btn-sm" href="${esc(waLink((S.lang === 'ar' ? 'مرحباً ' : 'Hello ') + (c.name || '') + ' — ' + o.code, c.phone))}" target="_blank" rel="noopener">${ic('chat')}${esc(t('whatsapp_customer'))}</a>
        <span class="sp"></span><button class="ibtn" data-act="odel" data-id="${esc(o.id)}" aria-label="${esc(t('delete'))}" title="${esc(t('delete'))}">${ic('trash')}</button>
      </div></div>`;
  }
  function aOrders() {
    const O = S.adm.orders, f = S.adm.ostatus;
    const list = (O || []).filter((o) => !f || o.status === f);
    return `${aHead(t('orders'))}
      <div class="chips">${['', 'new', 'confirmed', 'done', 'cancelled'].map((s) => `<button class="chip ${f === s ? 'on' : ''}" data-act="ofilter" data-s="${s}">${esc(s ? t('status_' + s) : t('all'))}${O ? ` · ${(s ? O.filter((o) => o.status === s) : O).length}` : ''}</button>`).join('')}</div>
      ${O === null ? loadingBox() : list.length ? `<div class="card">${list.map(orderRow).join('')}</div>` : `<div class="card">${empty('receipt', t('orders_empty'))}</div>`}`;
  }
  function aCustomers() {
    const C = S.adm.customers;
    return `${aHead(t('customers'))}${C === null ? loadingBox() : !C.length ? `<div class="card">${empty('users', t('customers_empty'))}</div>`
      : `<div class="card"><table class="tbl stack"><thead><tr><th>${esc(t('full_name'))}</th><th>${esc(t('phone'))}</th><th>${esc(t('email'))}</th><th>${esc(t('area'))}</th><th>${esc(t('date'))}</th></tr></thead><tbody>
        ${C.map((c) => `<tr><td class="nmc">${esc(c.name || '—')}</td><td>${c.phone ? `<a class="linkbtn ltr" href="${esc(waLink(S.lang === 'ar' ? 'مرحباً ' + (c.name || '') : 'Hello ' + (c.name || ''), c.phone))}" target="_blank" rel="noopener">${esc(c.phone)}</a>` : '—'}</td><td class="ltr">${esc(c.email || '—')}</td><td>${esc([zoneName(c.area), c.city].filter(Boolean).join(' · ') || '—')}</td><td class="nowrap">${esc(fmtDate(c.createdAt))}</td></tr>`).join('')}
      </tbody></table></div>`}`;
  }
  function aSettings() {
    if (!S.setForm) S.setForm = { ...S.settings, zones: zones().map((z) => ({ ...z })) };
    const s = S.setForm, F = (k, label, o = {}) => field(k, label, s[k] ?? '', { pre: 'st', ...o });
    return `${aHead(t('settings'))}<form class="setg" data-form="settings" novalidate>
      <div class="card"><h3>${esc(t('store_info'))}</h3>
        <div class="row2">${F('whatsapp', t('whatsapp_number'), { dir: 'ltr', type: 'tel', hint: t('whatsapp_hint') })}${F('phone', t('store_phone'), { dir: 'ltr', type: 'tel' })}</div>
        <div class="row2">${F('email', t('email'), { dir: 'ltr', type: 'email' })}<div class="row2">${F('currency_ar', t('currency_ar'))}${F('currency_en', t('currency_en'), { dir: 'ltr' })}</div></div>
        <div class="row2">${F('address_ar', t('address_ar'))}${F('address_en', t('address_en'), { dir: 'ltr' })}</div>
        <div class="row2">${F('hours_ar', t('hours_ar'))}${F('hours_en', t('hours_en'), { dir: 'ltr' })}</div>
        <div class="row2">${F('announce_ar', t('announce_ar'))}${F('announce_en', t('announce_en'), { dir: 'ltr' })}</div></div>
      <div class="card"><h3>${esc(t('zones'))}</h3><p class="hint" style="margin:-6px 0 14px">${esc(t('zones_hint'))}</p><div data-zones>${zonesEditor()}</div></div>
      <div class="card"><h3>${esc(t('hero'))}</h3>
        <div class="row2">${F('heroTitle_ar', t('hero_title_ar'))}${F('heroTitle_en', t('hero_title_en'), { dir: 'ltr' })}</div>
        <div class="row2">${F('heroText_ar', t('hero_text_ar'), { area: true })}${F('heroText_en', t('hero_text_en'), { area: true, dir: 'ltr' })}</div>
        <div class="field"><span class="lbl">${esc(t('hero_image'))}</span><div class="herop" data-hero>${heroPick()}</div><span class="hint">${esc(t('hero_image_hint'))}</span></div></div>
      <div class="card"><h3>${esc(t('social'))}</h3>
        <div class="row2">${F('instagram', 'Instagram', { dir: 'ltr', type: 'url', ph: 'https://instagram.com/…' })}${F('facebook', 'Facebook', { dir: 'ltr', type: 'url', ph: 'https://facebook.com/…' })}</div>
        <div class="row2">${F('tiktok', 'TikTok', { dir: 'ltr', type: 'url', ph: 'https://tiktok.com/@…' })}</div></div>
      <div><button class="btn btn-red" type="submit">${esc(t('save_settings'))}</button></div></form>`;
  }
  function zonesEditor() {
    return S.setForm.zones.map((z, i) => `<div class="zrow">
        <input class="in" data-zi="${i}" data-zk="name_ar" value="${esc(z.name_ar)}" placeholder="${esc(t('zone_ar'))}" aria-label="${esc(t('zone_ar'))}">
        <input class="in" data-zi="${i}" data-zk="name_en" value="${esc(z.name_en)}" placeholder="${esc(t('zone_en'))}" aria-label="${esc(t('zone_en'))}" dir="ltr">
        <label class="fee"><input class="in" data-zi="${i}" data-zk="fee" value="${esc(z.fee ?? 0)}" type="number" min="0" step="1" inputmode="decimal" dir="ltr" aria-label="${esc(t('fee'))}"><span>${esc(cur())}</span></label>
        <button type="button" class="ibtn" data-act="zdel" data-i="${i}" aria-label="${esc(t('remove_zone'))}" title="${esc(t('remove_zone'))}">${ic('trash')}</button>
      </div>`).join('') + `<button type="button" class="btn btn-line btn-sm" data-act="zadd">${ic('plus')}${esc(t('add_zone'))}</button>`;
  }
  function heroPick() {
    const ref = S.setForm.heroImage;
    return `${ref ? `<div class="it">${img(ref, 'thumb', '')}<div class="ops"><button type="button" data-act="herodel" aria-label="${esc(t('remove_image'))}">${ic('trash')}</button></div></div>` : ''}
      <label class="drop" style="width:150px;aspect-ratio:4/3">${ic('upload')}<span>${esc(ref ? t('change_image') : t('upload_images'))}</span><input type="file" accept="image/*" data-heroup></label>`;
  }

  // product editor
  function productFormHTML(v) {
    const catOpts = `<option value="">${esc(t('uncategorized'))}</option>` + sortedCats().map((c) => `<option value="${esc(c.id)}" ${v.catId === c.id ? 'selected' : ''}>${esc(L(c, 'name'))}</option>`).join('');
    const E = S.edit, errs = E.errs || {};
    const F = (k, label, o = {}) => field(k, label, v[k] ?? '', { pre: 'pe', errs, ...o });
    return `<form data-form="product" novalidate>
      <div class="row2">${F('name_ar', t('name_ar'))}${F('name_en', t('name_en'), { dir: 'ltr' })}</div>
      <div class="row2">${F('brand', t('brand'), { dir: 'auto' })}${F('catId', t('category'), { options: catOpts })}</div>
      <div class="row2">${F('price', t('price') + ' (' + cur() + ')', { type: 'number', extra: 'min="0" step="0.01" inputmode="decimal" dir="ltr"' })}${F('oldPrice', t('old_price'), { type: 'number', extra: 'min="0" step="0.01" inputmode="decimal" dir="ltr"', hint: t('old_price_hint') })}</div>
      <div class="row2">${F('status', t('status'), { options: ['in', 'order', 'out'].map((s) => `<option value="${s}" ${v.status === s ? 'selected' : ''}>${esc(t(s))}</option>`).join('') })}
        <div class="field"><span class="lbl">&nbsp;</span><label class="check"><input type="checkbox" name="featured" ${v.featured ? 'checked' : ''}>${esc(t('featured_label'))}</label><label class="check"><input type="checkbox" name="visible" ${v.visible !== false ? 'checked' : ''}>${esc(t('visible_label'))}</label></div></div>
      <div class="field"><span class="lbl">${esc(t('images'))}</span><div class="imgs" data-imgs>${imgsHTML()}</div>
        <div class="urlrow"><input class="in" data-imgurl dir="ltr" type="url" placeholder="${esc(t('image_url'))}" aria-label="${esc(t('image_url'))}"><button class="btn btn-line btn-sm" type="button" data-act="iurl">${esc(t('add'))}</button></div></div>
      <div class="row2">${F('desc_ar', t('desc_ar'), { area: true, rows: 4 })}${F('desc_en', t('desc_en'), { area: true, rows: 4, dir: 'ltr' })}</div>
      <div class="row2">${F('specs_ar', t('specs_ar'), { area: true, rows: 4, hint: t('specs_hint') })}${F('specs_en', t('specs_en'), { area: true, rows: 4, dir: 'ltr', hint: 'Sensor: Full Frame' })}</div>
    </form>`;
  }
  function imgsHTML() {
    const E = S.edit;
    return E.images.map((ref, i) => `<div class="it ${i === 0 ? 'main' : ''}">${img(ref, 'thumb', '')}${i === 0 ? `<span class="badge">${esc(t('main_image'))}</span>` : ''}
        <div class="ops">${i > 0 ? `<button type="button" data-act="imain" data-i="${i}" title="${esc(t('set_main'))}" aria-label="${esc(t('set_main'))}">${ic('star')}</button>` : ''}<button type="button" data-act="idel" data-i="${i}" title="${esc(t('remove_image'))}" aria-label="${esc(t('remove_image'))}">${ic('trash')}</button></div></div>`).join('')
      + '<div class="it sk"></div>'.repeat(E.pending || 0)
      + (E.images.length + (E.pending || 0) < 8 ? `<label class="drop" data-drop>${ic('upload')}<span>${esc(t('upload_images'))}</span><input type="file" accept="image/*" multiple data-upload></label>` : '');
  }
  function refreshImgs() { const box = $('[data-imgs]'); if (box) { box.innerHTML = imgsHTML(); hydrate(box); } }
  function openProductEditor(p) {
    const v = p ? { ...p, price: p.price, oldPrice: p.oldPrice || '' } : { name_ar: '', name_en: '', brand: '', catId: S.adm.cat && S.adm.cat !== '_none' ? S.adm.cat : '', price: '', oldPrice: '', status: 'in', featured: false, visible: true, desc_ar: '', desc_en: '', specs_ar: '', specs_en: '' };
    S.edit = { orig: p || null, images: p ? [...p.images] : [], uploaded: [], removed: [], pending: 0, errs: {} };
    openModal({
      title: p ? t('edit_product') : t('add_product'), body: productFormHTML(v),
      foot: `<button class="btn btn-ghost" data-close>${esc(t('cancel'))}</button><button class="btn btn-red" data-act="psave">${esc(t('save'))}</button>`,
      onClose: () => { const E = S.edit; if (E) E.uploaded.filter((r) => !(E.orig?.images || []).includes(r)).forEach((r) => S.store.deleteImage(r).catch(() => {})); S.edit = null; },
    });
  }
  async function addImages(files) {
    const E = S.edit; if (!E) return;
    const room = 8 - E.images.length - E.pending;
    const list = [...files].filter((f) => /^image\//.test(f.type)).slice(0, Math.max(0, room));
    if (files.length > room) toast(t('max_images'));
    E.pending += list.length; refreshImgs();
    for (const f of list) {
      try { const ref = await uploadFile(f); if (S.edit !== E) { S.store.deleteImage(ref).catch(() => {}); continue; } E.images.push(ref); E.uploaded.push(ref); } catch (e) { toast(e.code ? errMsg(e) : t('img_failed'), null, 'err'); }
      E.pending--; refreshImgs();
    }
  }
  async function saveProduct(btn) {
    const E = S.edit, form = $('form[data-form=product]');
    if (!E || !form) return;
    const fd = new FormData(form), g = (k) => String(fd.get(k) || '').trim();
    const rec = {
      name_ar: g('name_ar'), name_en: g('name_en'), brand: g('brand'), catId: g('catId'),
      price: Math.round((Number(digits(g('price'))) || 0) * 100) / 100, oldPrice: Number(digits(g('oldPrice'))) || null,
      status: ['in', 'order', 'out'].includes(g('status')) ? g('status') : 'in', featured: fd.get('featured') === 'on', visible: fd.get('visible') === 'on',
      desc_ar: g('desc_ar'), desc_en: g('desc_en'), specs_ar: g('specs_ar'), specs_en: g('specs_en'), images: E.images.slice(0, 8),
    };
    if (rec.oldPrice && rec.oldPrice <= rec.price) rec.oldPrice = null;
    const errs = {};
    if (!rec.name_ar && !rec.name_en) { errs.name_ar = t('err_required'); errs.name_en = t('err_required'); }
    if (!(rec.price > 0)) errs.price = t('err_required');
    if (Object.keys(errs).length) {
      E.errs = errs;
      const vals = { ...rec, oldPrice: rec.oldPrice || '', price: g('price') };
      $('.dlg .body').innerHTML = productFormHTML(vals); hydrate($('.dlg'));
      const bad = $('.dlg .field.bad .in'); if (bad) bad.focus();
      return;
    }
    if (E.orig) { rec.id = E.orig.id; rec.createdAt = E.orig.createdAt || Date.now(); }
    busy(btn, true);
    try {
      const saved = await S.store.saveProduct(rec);
      E.removed.filter((r) => !saved.images.includes(r)).forEach((r) => S.store.deleteImage(r).catch(() => {}));
      E.uploaded = [];
      upsert(S.adm.prods, saved);
      S.prods = S.prods.filter((p) => p.id !== saved.id); if (saved.visible !== false) S.prods.push(saved);
      closeModal(true); S.edit = null; toast(t('saved')); renderView();
    } catch (e) { busy(btn, false); toast(errMsg(e), null, 'err'); }
  }
  function upsert(arr, rec) { if (!arr) return; const i = arr.findIndex((x) => x.id === rec.id); if (i >= 0) arr[i] = rec; else arr.push(rec); }
  async function quickUpdate(p, patch) {
    const rec = { ...p, ...patch };
    try {
      const saved = await S.store.saveProduct(rec);
      upsert(S.adm.prods, saved);
      S.prods = S.prods.filter((x) => x.id !== saved.id); if (saved.visible !== false) S.prods.push(saved);
      renderView();
    } catch (e) { toast(errMsg(e), null, 'err'); }
  }
  function openCategoryEditor(c) {
    const v = c || { name_ar: '', name_en: '', icon: 'camera' };
    S.edit = { cat: c || null, icon: v.icon || 'camera' };
    openModal({
      title: c ? t('edit_category') : t('add_category'), cls: 'sm',
      body: `<form data-form="category" novalidate>${field('name_ar', t('name_ar'), v.name_ar, { pre: 'ce' })}${field('name_en', t('name_en'), v.name_en, { pre: 'ce', dir: 'ltr' })}
        <div class="field"><span class="lbl">${esc(t('icon'))}</span><div class="iconpick" data-iconpick>${iconPick()}</div></div></form>`,
      foot: `<button class="btn btn-ghost" data-close>${esc(t('cancel'))}</button><button class="btn btn-red" data-act="csave">${esc(t('save'))}</button>`,
      onClose: () => { S.edit = null; },
    });
  }
  const iconPick = () => ICON_NAMES.map((n) => `<button type="button" data-act="cicon" data-n="${n}" class="${S.edit.icon === n ? 'on' : ''}" aria-label="${n}" aria-pressed="${S.edit.icon === n}">${ic(n)}</button>`).join('');
  async function saveCategory(btn) {
    const E = S.edit, form = $('form[data-form=category]');
    if (!E || !form) return;
    const fd = new FormData(form), name_ar = String(fd.get('name_ar') || '').trim(), name_en = String(fd.get('name_en') || '').trim();
    if (!name_ar && !name_en) { const fi = $('#ce-name_ar'); fi.closest('.field').classList.add('bad'); fi.focus(); return; }
    const order = E.cat ? E.cat.order : Math.max(0, ...S.cats.map((c) => Number(c.order) || 0)) + 1;
    busy(btn, true);
    try {
      const saved = await S.store.saveCategory({ ...(E.cat ? { id: E.cat.id } : {}), name_ar, name_en, icon: E.icon, order });
      upsert(S.cats, saved); closeModal(true); S.edit = null; toast(t('saved')); renderView();
    } catch (e) { busy(btn, false); toast(errMsg(e), null, 'err'); }
  }
  async function saveSettings(form, btn) {
    readForm(form, S.setForm);
    const s = { ...S.setForm };
    const data = {};
    Object.keys(DEFAULT_SETTINGS).forEach((k) => { if (k !== 'zones' && k in s) data[k] = typeof DEFAULT_SETTINGS[k] === 'number' ? Math.max(0, Number(digits(s[k])) || 0) : String(s[k] ?? '').trim(); });
    data.zones = (s.zones || []).map((z) => ({
      id: z.id || 'z' + Math.random().toString(36).slice(2, 8), name_ar: String(z.name_ar || '').trim().slice(0, 60), name_en: String(z.name_en || '').trim().slice(0, 60),
      fee: Math.max(0, Math.round((Number(digits(z.fee)) || 0) * 100) / 100),
    })).filter((z) => z.name_ar || z.name_en);
    data.whatsapp = waNumber(data.whatsapp) || DEFAULT_SETTINGS.whatsapp;
    ['instagram', 'facebook', 'tiktok'].forEach((k) => { if (data[k] && !/^https:\/\//.test(data[k])) data[k] = 'https://' + data[k].replace(/^http:\/\//, ''); });
    busy(btn, true);
    try { await S.store.saveSettings(data); S.settings = { ...S.settings, ...data }; S.setForm = null; toast(t('saved')); renderView(); } catch (e) { busy(btn, false); toast(errMsg(e), null, 'err'); }
  }

  // ---------- events ----------
  document.addEventListener('click', async (e) => {
    const closer = e.target.closest('[data-close]');
    if (closer || (e.target === modalEl && $('.dlg.sm', modalEl))) { closeModal(); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act, id = a.dataset.id;
    switch (act) {
      case 'lang':
        S.lang = S.lang === 'ar' ? 'en' : 'ar'; LS.setRaw('ct_lang', S.lang);
        document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
        S.store?.setLang?.(S.lang); renderView(); break;
      case 'theme': {
        const next = isDark() ? 'light' : 'dark';
        document.documentElement.dataset.theme = next; LS.setRaw('ct_theme', next); renderView(); break;
      }
      case 'retry': S.loadErr = null; render(); boot(); break;
      case 'add': {
        const q = a.dataset.pd ? S.pd.qty : 1;
        addToCart(id, q); break;
      }
      case 'buynow': addToCart(id, S.pd.qty, true); location.hash = '#checkout'; break;
      case 'wish': toggleWish(id); if (a.classList.contains('wish')) { const on = S.wish.includes(id); a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); a.setAttribute('aria-label', on ? t('wish_remove') : t('wish_add')); updateBadges(); if (route().name === 'wishlist') renderView(); } else renderView(); break;
      case 'q+': case 'q-': {
        const d = act === 'q+' ? 1 : -1;
        if (a.dataset.k === 'pd') { S.pd.qty = Math.max(1, Math.min(99, S.pd.qty + d)); const inp = a.parentElement.querySelector('input'); if (inp) inp.value = S.pd.qty; }
        else { const it = S.cart.find((x) => x.id === id); if (it) { setQty(id, it.qty + d); renderView(); } }
        break;
      }
      case 'rm': S.cart = S.cart.filter((x) => x.id !== id); saveCart(); renderView(); break;
      case 'ptab': S.pd.tab = a.dataset.t; renderView(); break;
      case 'thumb': goSlide(Number(a.dataset.i)); break;
      case 'slide': goSlide(S.pd.img + Number(a.dataset.d)); break;
      case 'copylink': {
        const p = prod(id); if (!p) break;
        try { await navigator.clipboard.writeText(productUrl(p)); toast(t('link_copied')); } catch { toast(t('copy_failed'), null, 'err'); }
        break;
      }
      case 'clearq': S.q = ''; renderView(); break;
      case 'brand': S.brand = a.dataset.b || ''; S.q = ''; if (route().name === 'shop') renderView(); else location.hash = '#shop'; break;
      case 'guest': S.co.guest = true; S.auth.next = ''; if (route().name === 'checkout') renderView(); else location.hash = S.cart.length ? '#checkout' : '#shop'; break;
      case 'loginnext': S.auth.next = a.dataset.next || ''; S.auth.tab = 'login'; location.hash = '#login'; break;
      case 'atab': S.auth.tab = a.dataset.t; S.auth.errs = {}; S.auth.err = ''; renderView(); break;
      case 'forgot': {
        const em = ($('#au-email') || {}).value || '';
        if (!EMAIL.test(em.trim())) { S.auth.form.email = em; S.auth.errs = { email: t('forgot_hint') }; renderView(); break; }
        try { await S.store.resetPassword(em); toast(t('reset_sent')); } catch (err) { toast(errMsg(err), null, 'err'); }
        break;
      }
      case 'google': {
        const ctx = a.closest('.panel')?.querySelector('form')?.dataset.ctx || 'store';
        try { await S.store.signInGoogle(); afterLogin(ctx); } catch (err) { S.auth.err = errMsg(err); renderView(); }
        break;
      }
      case 'logout':
        await S.store.signOut(); S.myOrders = null; S.adm = { ...S.adm, prods: null, orders: null, customers: null };
        if (route().name === 'account') location.hash = '#'; else renderView();
        break;
      case 'demofill': {
        const em = $('#au-email'), pw = $('#au-pass');
        if (em && pw) { em.value = 'admin@cameratcom.com'; pw.value = 'admin123'; }
        break;
      }
      case 'claim':
        try { await S.store.claimAdmin(); S.adm.setupDone = true; toast(t('admin_claimed')); renderView(); }
        catch (err) { S.adm.setupDone = true; toast(errMsg(err), null, 'err'); renderView(); }
        break;
      // admin: products
      case 'pnew': openProductEditor(null); break;
      case 'pedit': openProductEditor((S.adm.prods || []).find((p) => p.id === id)); break;
      case 'pfeat': { const p = (S.adm.prods || []).find((x) => x.id === id); if (p) quickUpdate(p, { featured: !p.featured }); break; }
      case 'pvis': { const p = (S.adm.prods || []).find((x) => x.id === id); if (p) quickUpdate(p, { visible: p.visible === false }); break; }
      case 'pdel': {
        const p = (S.adm.prods || []).find((x) => x.id === id); if (!p) break;
        if (!(await confirmBox(t('confirm_delete', { name: pname(p) })))) break;
        try {
          await S.store.deleteProduct(p.id, p.images);
          S.adm.prods = S.adm.prods.filter((x) => x.id !== p.id); S.prods = S.prods.filter((x) => x.id !== p.id);
          toast(t('deleted')); renderView();
        } catch (err) { toast(errMsg(err), null, 'err'); }
        break;
      }
      case 'psave': saveProduct(a); break;
      case 'imain': { const E = S.edit, i = Number(a.dataset.i); if (E) { const [x] = E.images.splice(i, 1); E.images.unshift(x); refreshImgs(); } break; }
      case 'idel': { const E = S.edit, i = Number(a.dataset.i); if (E) { const [x] = E.images.splice(i, 1); E.removed.push(x); refreshImgs(); } break; }
      case 'iurl': {
        const inp = $('[data-imgurl]'), v = (inp?.value || '').trim(), E = S.edit;
        if (!E || !v) break;
        if (!/^https:\/\/\S+$/.test(v)) { toast(t('img_bad_url'), null, 'err'); break; }
        if (E.images.length >= 8) { toast(t('max_images')); break; }
        E.images.push(v); inp.value = ''; refreshImgs(); break;
      }
      // admin: categories
      case 'cnew': openCategoryEditor(null); break;
      case 'cedit': openCategoryEditor(S.cats.find((c) => c.id === id)); break;
      case 'cicon': S.edit.icon = a.dataset.n; $('[data-iconpick]').innerHTML = iconPick(); break;
      case 'csave': saveCategory(a); break;
      case 'cdel': {
        const c = S.cats.find((x) => x.id === id); if (!c) break;
        if (!(await confirmBox(t('confirm_delete', { name: L(c, 'name') }), t('confirm_delete_cat')))) break;
        try {
          await S.store.deleteCategory(id);
          S.cats = S.cats.filter((x) => x.id !== id);
          [S.adm.prods, S.prods].forEach((arr) => (arr || []).forEach((p) => { if (p.catId === id) p.catId = ''; }));
          toast(t('deleted')); renderView();
        } catch (err) { toast(errMsg(err), null, 'err'); }
        break;
      }
      case 'cmove': {
        const cats = sortedCats(), i = cats.findIndex((c) => c.id === id), j = i + Number(a.dataset.d);
        if (i < 0 || j < 0 || j >= cats.length) break;
        const before = new Map(cats.map((c) => [c.id, c.order]));
        [cats[i], cats[j]] = [cats[j], cats[i]];
        cats.forEach((c, k) => { c.order = k + 1; });
        renderView();
        try { for (const c of cats) if (before.get(c.id) !== c.order) upsert(S.cats, await S.store.saveCategory(c)); } catch (err) { toast(errMsg(err), null, 'err'); }
        renderView(); break;
      }
      case 'starter': {
        busy(a, true);
        try {
          const base = S.cats.length;
          for (const [k, c] of STARTER_CATS.entries()) S.cats.push(await S.store.saveCategory({ ...c, order: base + k + 1 }));
          toast(t('starter_done'));
        } catch (err) { toast(errMsg(err), null, 'err'); }
        renderView(); break;
      }
      // admin: orders
      case 'ofilter': S.adm.ostatus = a.dataset.s; renderView(); break;
      case 'odel': {
        const o = (S.adm.orders || []).find((x) => x.id === id); if (!o) break;
        if (!(await confirmBox(t('confirm_delete', { name: o.code })))) break;
        try { await S.store.deleteOrder(id); S.adm.orders = S.adm.orders.filter((x) => x.id !== id); toast(t('deleted')); renderView(); } catch (err) { toast(errMsg(err), null, 'err'); }
        break;
      }
      case 'herodel': S.setForm.heroImage = ''; $('[data-hero]').innerHTML = heroPick(); break;
      case 'zadd': S.setForm.zones.push({ id: 'z' + Date.now().toString(36), name_ar: '', name_en: '', fee: 0 }); $('[data-zones]').innerHTML = zonesEditor(); $$('[data-zk=name_ar]').pop()?.focus(); break;
      case 'zdel': S.setForm.zones.splice(Number(a.dataset.i), 1); $('[data-zones]').innerHTML = zonesEditor(); break;
      default: break;
    }
  });

  function goSlide(i) {
    const box = $('[data-slides]'); if (!box) return;
    const n = box.children.length; i = (i + n) % n;
    box.children[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    setSlide(i);
  }
  function setSlide(i) {
    S.pd.img = i;
    $$('.thumbs button').forEach((b, k) => b.classList.toggle('on', k === i));
  }
  function afterRender(r) {
    const nw = $('.nav .wrap');
    if (nw) nw.classList.toggle('ovf', nw.scrollWidth > nw.clientWidth + 4);
    if (r.name === 'p') {
      const box = $('[data-slides]');
      if (box && box.children.length > 1) {
        const ob = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting && en.intersectionRatio > 0.6) setSlide([...box.children].indexOf(en.target)); }), { root: box, threshold: [0.6] });
        [...box.children].forEach((c) => ob.observe(c));
      }
    }
    if (r.name === 'account' && S.user && S.myOrders === null && !S._loadingOrders) {
      S._loadingOrders = true;
      S.store.myOrders().then((o) => { S.myOrders = o; }).catch(() => { S.myOrders = []; }).finally(() => { S._loadingOrders = false; if (route().name === 'account') renderView(); });
    }
  }

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === 'search') {
      S.q = String(new FormData(form).get('q') || '').trim();
      if (route().name !== 'shop') location.hash = '#shop'; else renderView();
      form.querySelector('input')?.blur();
    } else if (kind === 'checkout') submitCheckout(form);
    else if (kind === 'login' || kind === 'register') submitAuth(form);
    else if (kind === 'profile') {
      const d = {}; readForm(form, d);
      const btn = form.querySelector('[type=submit]'); busy(btn, true);
      try { await S.store.saveProfile({ name: d.name, phone: cleanPhone(d.phone), area: d.area, city: d.city, address: d.address }); toast(t('saved')); } catch (err) { toast(errMsg(err), null, 'err'); }
      busy(btn, false);
    } else if (kind === 'settings') saveSettings(form, form.querySelector('[type=submit]'));
  });

  let searchTm;
  function clearErr(el) {
    const fld = el.closest('.field.bad');
    if (!fld || !el.name) return;
    fld.classList.remove('bad'); fld.querySelector('.err')?.remove();
    delete S.co.errs[el.name]; delete S.auth.errs[el.name];
  }
  document.addEventListener('input', (e) => {
    const el = e.target;
    clearErr(el);
    if (el.name === 'q' && el.closest('form[data-form=search]')) {
      clearTimeout(searchTm);
      searchTm = setTimeout(() => { S.q = el.value.trim(); if (route().name === 'shop') { const v = $('#view'); v.innerHTML = vList(route()); hydrate(v); } }, 250);
    }
    if (el.dataset.adm === 'q') {
      S.adm.q = el.value;
      const box = $('[data-ptable]');
      if (box && S.adm.prods) {
        let list = S.adm.prods; if (S.adm.cat) list = list.filter((p) => (S.adm.cat === '_none' ? !catOf(p.catId) : p.catId === S.adm.cat));
        if (S.adm.q.trim()) list = search(list, S.adm.q);
        box.innerHTML = productTable([...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))); hydrate(box);
      }
    }
    const f = el.closest('form[data-form]');
    if (f && f.dataset.form === 'checkout' && el.name && el.name !== 'method') S.co.form[el.name] = el.value;
    if (f && (f.dataset.form === 'login' || f.dataset.form === 'register') && el.name) S.auth.form[el.name] = el.value;
    if (f && f.dataset.form === 'settings' && el.name && S.setForm) S.setForm[el.name] = el.value;
    if (el.dataset.zi !== undefined && S.setForm) { const z = S.setForm.zones[Number(el.dataset.zi)]; if (z) z[el.dataset.zk] = el.value; }
  });
  document.addEventListener('change', async (e) => {
    const el = e.target;
    clearErr(el);
    if (el.name === 'area' && el.closest('form[data-form=checkout]')) { S.co.form.area = el.value; renderView(); return; }
    if (el.dataset.filter === 'brand') { S.brand = el.value; renderView(); }
    if (el.dataset.filter === 'sort') { S.sort = el.value; renderView(); }
    if (el.dataset.filter === 'stock') { S.stockOnly = el.checked; renderView(); }
    if (el.name === 'method' && el.closest('form[data-form=checkout]')) { readForm(el.form, S.co.form); S.co.method = el.value; renderView(); }
    if (el.dataset.qty) {
      const q = Math.max(1, Math.min(99, parseInt(digits(el.value), 10) || 1));
      if (el.dataset.qty === 'pd') { S.pd.qty = q; el.value = q; } else { setQty(el.dataset.id, q); renderView(); }
    }
    if (el.dataset.adm === 'cat') { S.adm.cat = el.value; renderView(); }
    if (el.dataset.ostatus) {
      const o = (S.adm.orders || []).find((x) => x.id === el.dataset.ostatus);
      if (!o) return;
      try { await S.store.updateOrder(o.id, { status: el.value }); o.status = el.value; toast(t('saved')); renderView(); } catch (err) { toast(errMsg(err), null, 'err'); el.value = o.status; }
    }
    if (el.matches('[data-upload]')) { await addImages(el.files); el.value = ''; }
    if (el.matches('[data-heroup]') && el.files[0]) {
      const box = $('[data-hero]');
      box.innerHTML = `<div class="it sk"></div>`;
      try { const ref = await uploadFile(el.files[0]); S.setForm.heroImage = ref; } catch (err) { toast(err.code ? errMsg(err) : t('img_failed'), null, 'err'); }
      box.innerHTML = heroPick(); hydrate(box);
    }
  });
  document.addEventListener('dragover', (e) => { const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
  document.addEventListener('dragleave', (e) => { const d = e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
  document.addEventListener('drop', (e) => { const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.remove('over'); addImages(e.dataTransfer.files); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl) closeModal();
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && route().name === 'p' && !e.target.closest('input,textarea,select')) {
      const fwd = (e.key === 'ArrowRight') !== (S.lang === 'ar');
      goSlide(S.pd.img + (fwd ? 1 : -1));
    }
  });
  window.addEventListener('hashchange', () => { closeModal(); const tb = $('.toasts'); if (tb && !tb.querySelector('.err')) tb.replaceChildren(); render(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (!document.documentElement.dataset.theme) renderView(); });

  const VIEWS = { home: vHome, shop: vList, c: vList, deals: vList, p: vProduct, cart: vCart, checkout: vCheckout, done: vDone, login: vLogin, account: vAccount, wishlist: vWishlist, admin: vAdmin };

  // ---------- boot ----------
  function applyCatalog(c) {
    S.settings = { ...DEFAULT_SETTINGS, ...c.settings };
    S.cats = c.categories || [];
    S.prods = (c.products || []).filter((p) => p.visible !== false);
    S.loaded = true;
  }
  async function boot() {
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    if (!S.store) {
      try {
        if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId) {
          const { createFirebaseStore } = await import('./store-firebase.js');
          S.store = await createFirebaseStore(firebaseConfig, { useEmulators });
        } else {
          const { createDemoStore } = await import('./store-demo.js');
          S.store = await createDemoStore();
        }
      } catch (e) { console.error(e); S.loadErr = e; render(true); return; }
      S.mode = S.store.mode;
      S.store.setLang?.(S.lang);
      S.store.onAuth((u) => {
        const changed = (S.user && S.user.uid) !== (u && u.uid);
        S.user = u; S.authReady = true;
        if (changed) { S.myOrders = null; S.adm.prods = null; S.adm.orders = null; S.adm.customers = null; }
        if (u && changed) {
          const f = S.co.form;
          ['name', 'phone', 'area', 'city', 'address'].forEach((k) => { if (u[k]) f[k] = u[k]; });
        }
        if (!u && changed) S.co.form = { ...LS.get('ct_guest', {}), notes: '' };
        renderView();
      });
      const peek = S.store.peekCatalog?.();
      if (peek) applyCatalog(peek);
    }
    render(true);
    try { applyCatalog(await S.store.loadCatalog()); S.loadErr = null; } catch (e) { console.error(e); if (!S.loaded) S.loadErr = e; }
    S.cart = S.cart.filter((it) => !S.loaded || prod(it.id)); saveCart();
    renderView();
  }
  boot();
}
