/**
 * Beheer (admin.html) — draait volledig in de browser.
 * Opslaan bewaart wijzigingen in deze browser (localStorage); overrides.js past ze toe in de webshop.
 * "Zet in webshopbestanden" schrijft ze naar config.js/products.js via de File System Access API
 * (Edge/Chrome), nodig om de shop online te zetten. Andere browsers krijgen een download.
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const money = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
  const fmt = (n) => money.format(Number(n) || 0);
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const SESSION_KEY = 'sq-admin-session';
  const SESSION_MS = 2 * 60 * 60 * 1000;
  const ITERATIONS = 210000;
  const LOW_STOCK = 10;
  const hasFS = typeof window.showDirectoryPicker === 'function';
  const DATA_KEY = 'sq-store-data-v1';
  const AUTH_KEY = 'sq-admin-auth';
  const IMG_PREFIX = 'sq-img:';
  const localAuth = () => { try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) { return null; } };
  function saveAuthLocal() {
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(state.auth)); return true; } catch (e) { toast('Je browser blokkeert opslaan. Zet cookies/sitegegevens aan.', 'error'); return false; }
  }
  const root = $('#admin');

  const state = {
    config: clone(window.STORE_CONFIG || {}),
    categories: clone(window.CATEGORIES || []),
    products: clone(window.PRODUCTS || []),
    testimonials: clone(window.TESTIMONIALS || []),
    reviews: clone(window.PRODUCT_REVIEWS || []),
    auth: localAuth() || window.ADMIN_AUTH || null,
    dirty: { config: false, products: false, auth: false },
    images: new Map(Object.entries(window.SQ_IMAGES || {}).map(([n, f]) => [n, { full: f.full, sm: f.sm, url: f.sm, stored: true }])),
    dir: null,
    pendingDir: null,
    leaving: false,
    saving: false
  };

  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    grid: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    box: I('<path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
    tag: I('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
    store: I('<path d="M3 9 4.5 4h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9z"/><path d="M5 13v8h14v-8"/>'),
    truck: I('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    lock: I('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    edit: I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    copy: I('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
    trash: I('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>'),
    ext: I('<path d="M14 3h7v7M10 14 21 3M21 14v7H3V3h7"/>'),
    out: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    folder: I('<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    left: I('<path d="m15 18-6-6 6-6"/>'),
    right: I('<path d="m9 18 6-6-6-6"/>'),
    x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
    check: I('<path d="m5 12 5 5L20 7"/>'),
    upload: I('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>')
  };

  /* ---------- Feedback ---------- */
  function toast(msg, type = 'ok') {
    const t = document.createElement('div');
    t.className = `toast toast--${type}`;
    t.setAttribute('role', type === 'error' ? 'alert' : 'status');
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('is-out'); setTimeout(() => t.remove(), 300); }, type === 'error' ? 7000 : 3800);
  }
  function confirmDialog(text, okLabel = 'Verwijderen') {
    return new Promise((res) => {
      const d = document.createElement('dialog');
      d.className = 'dialog';
      d.innerHTML = `<p>${esc(text)}</p><div class="dialog__actions"><button class="btn btn--ghost" type="button" value="no">Annuleren</button><button class="btn btn--danger" type="button" value="yes">${esc(okLabel)}</button></div>`;
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); });
      d.addEventListener('close', () => { res(d.returnValue === 'yes'); d.remove(); });
      d.showModal();
      $('[value="no"]', d).focus();
    });
  }

  /* ---------- Wachtwoord (PBKDF2-hash, het wachtwoord zelf wordt nooit opgeslagen) ---------- */
  const enc = new TextEncoder();
  const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)));
  const cryptoOk = () => !!(window.crypto && crypto.subtle);
  async function hashPassword(pw, saltHex, iterations = ITERATIONS) {
    const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations }, key, 256);
    return toHex(bits);
  }
  async function makeAuth(pw) {
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    return { salt, iterations: ITERATIONS, hash: await hashPassword(pw, salt) };
  }
  async function checkPassword(pw) {
    const a = state.auth;
    if (!a || !a.salt || !a.hash) return false;
    return (await hashPassword(pw, a.salt, a.iterations || ITERATIONS)) === a.hash;
  }
  const session = {
    tag: () => (state.auth ? state.auth.hash.slice(0, 16) : ''),
    valid() { try { return Number(sessionStorage.getItem(SESSION_KEY)) > Date.now() && sessionStorage.getItem(SESSION_KEY + '-t') === this.tag(); } catch (e) { return false; } },
    start() { try { sessionStorage.setItem(SESSION_KEY, String(Date.now() + SESSION_MS)); sessionStorage.setItem(SESSION_KEY + '-t', this.tag()); } catch (e) { /* privémodus */ } },
    end() { try { sessionStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY + '-t'); } catch (e) { /* privémodus */ } }
  };

  /* ---------- Map koppelen & bestanden schrijven ---------- */
  const idb = {
    open() { return new Promise((res, rej) => { const r = indexedDB.open('sq-admin', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async get(k) { try { const db = await this.open(); return await new Promise((res) => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null); }); } catch (e) { return null; } },
    async set(k, v) { try { const db = await this.open(); await new Promise((res) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); } catch (e) { /* niet kritiek */ } }
  };
  async function verifyDir(dir) {
    try {
      await dir.getFileHandle('index.html');
      const js = await (await dir.getDirectoryHandle('assets')).getDirectoryHandle('js');
      await js.getFileHandle('products.js');
      return true;
    } catch (e) { return false; }
  }
  async function permission(dir, ask) {
    if (!dir.queryPermission) return 'granted';
    let p = await dir.queryPermission({ mode: 'readwrite' });
    if (p !== 'granted' && ask) p = await dir.requestPermission({ mode: 'readwrite' });
    return p;
  }
  async function connectFolder() {
    if (!hasFS) { toast('Deze browser kan niet direct opslaan. Gebruik Edge of Chrome.', 'error'); return false; }
    try {
      const dir = await window.showDirectoryPicker({ id: 'sidequest-shop', mode: 'readwrite' });
      if (!(await verifyDir(dir))) { toast('Dit is niet de webshopmap. Kies de map waar index.html in staat.', 'error'); return false; }
      if ((await permission(dir, true)) !== 'granted') { toast('Zonder toestemming kan het beheer niet opslaan.', 'error'); return false; }
      state.dir = dir; state.pendingDir = null;
      await idb.set('dir', dir);
      renderFolder();
      toast(`Map "${dir.name}" gekoppeld`);
      return true;
    } catch (e) {
      if (e.name !== 'AbortError') toast('Koppelen is niet gelukt: ' + e.message, 'error');
      return false;
    }
  }
  async function restoreFolder(ask) {
    const dir = state.pendingDir || (await idb.get('dir'));
    if (!dir) return false;
    try {
      if ((await permission(dir, ask)) === 'granted' && (await verifyDir(dir))) { state.dir = dir; state.pendingDir = null; return true; }
    } catch (e) { /* toestemming geweigerd of map verplaatst */ }
    state.pendingDir = dir;
    return false;
  }
  async function writeFile(path, content) {
    const parts = path.split('/');
    const name = parts.pop();
    let d = state.dir;
    for (const p of parts) d = await d.getDirectoryHandle(p, { create: true });
    const w = await (await d.getFileHandle(name, { create: true })).createWritable();
    await w.write(content);
    await w.close();
  }

  /* ---------- Bestanden genereren ---------- */
  const J = (v) => JSON.stringify(v, null, 2);
  const productsFile = () => `/**
 * Productcatalogus — wordt bijgewerkt via admin.html (beheer). Handmatig aanpassen mag ook.
 * images: bestandsnamen in assets/img/products/ (elk ook als "-sm.jpg" variant).
 */
window.CATEGORIES = ${J(state.categories)};

window.PRODUCTS = ${J(state.products)};

/* Demo-reviews: vervang door echte klantbeoordelingen voordat je live gaat. */
window.TESTIMONIALS = ${J(state.testimonials)};

window.PRODUCT_REVIEWS = ${J(state.reviews)};
`;
  const configFile = () => `/**
 * Winkelinstellingen — wordt bijgewerkt via admin.html (beheer). Handmatig aanpassen mag ook.
 *
 * Betalingen (payment): koppel later Stripe of Mollie via je eigen server-endpoint
 * (createPaymentUrl) dat met je geheime API-sleutel een betaling aanmaakt en
 * { checkoutUrl } teruggeeft. Zet NOOIT een geheime API-sleutel in deze browsercode.
 *
 * Formulieren (forms): vul een endpoint in (bijv. Formspree) om berichten echt te versturen.
 */
window.STORE_CONFIG = ${J(state.config)};
`;
  const authFile = () => `/* Beheerwachtwoord: alleen een versleutelde hash, nooit het wachtwoord zelf.
   Wachtwoord vergeten? Zet hieronder null in plaats van de gegevens, dan kun je een nieuw wachtwoord kiezen. */
window.ADMIN_AUTH = ${J(state.auth)};
`;

  const isDirty = () => Object.values(state.dirty).some(Boolean);
  function markDirty(kind) { state.dirty[kind] = true; renderSaveBar(); }

  const toBlob = (v) => {
    if (!(typeof v === 'string' && v.startsWith('data:'))) return v;
    const [head, b64] = v.split(',');
    const bin = atob(b64); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: head.slice(5).split(';')[0] });
  };
  const blobToDataURL = (b) => (typeof b === 'string' ? Promise.resolve(b) : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); }));
  const usedImageEntries = () => { const used = new Set(state.products.flatMap((p) => p.images)); return [...state.images].filter(([name]) => used.has(name)); };

  function download(name, content) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type: 'text/javascript' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function downloadAll() {
    download('products.js', productsFile());
    download('config.js', configFile());
    if (state.auth) download('admin-auth.js', authFile());
    usedImageEntries().forEach(([name, f]) => { download(`${name}.jpg`, toBlob(f.full)); download(`${name}-sm.jpg`, toBlob(f.sm)); });
    toast('Bestanden gedownload. Zet de .js-bestanden in assets/js en de foto’s in assets/img/products.');
  }

  async function save() {
    if (state.saving || !isDirty()) return true;
    state.saving = true; renderSaveBar();
    try {
      const used = new Set(state.products.flatMap((p) => p.images));
      for (const [name, f] of state.images) {
        if (!used.has(name)) {
          if (f.stored) { localStorage.removeItem(IMG_PREFIX + name); f.stored = false; }
          continue;
        }
        if (!f.stored) {
          f.full = await blobToDataURL(f.full); f.sm = await blobToDataURL(f.sm);
          localStorage.setItem(IMG_PREFIX + name, JSON.stringify({ full: f.full, sm: f.sm }));
          f.stored = true;
        }
      }
      localStorage.setItem(DATA_KEY, JSON.stringify({ savedAt: new Date().toISOString(), config: state.config, categories: state.categories, products: state.products }));
      state.dirty = { config: false, products: false, auth: false };
      toast('Opgeslagen! Ververs de webshop om je wijzigingen te zien.');
      return true;
    } catch (e) {
      console.error(e);
      toast(e.name === 'QuotaExceededError' || /quota/i.test(e.message)
        ? 'Opslaan is niet gelukt: de browseropslag is vol. Gebruik minder foto’s, of zet je wijzigingen in de webshopbestanden (Dashboard).'
        : 'Opslaan is niet gelukt: ' + e.message, 'error');
      return false;
    } finally {
      state.saving = false; renderSaveBar();
    }
  }

  async function exportFiles() {
    if (isDirty() && !(await save())) return;
    if (!hasFS) { downloadAll(); return; }
    if (!state.dir && !(await restoreFolder(true)) && !(await connectFolder())) return;
    renderFolder();
    const btn = $('#export'); if (btn) btn.disabled = true;
    try {
      for (const [name, f] of usedImageEntries()) {
        await writeFile(`assets/img/products/${name}.jpg`, toBlob(f.full));
        await writeFile(`assets/img/products/${name}-sm.jpg`, toBlob(f.sm));
      }
      await writeFile('assets/js/products.js', productsFile());
      await writeFile('assets/js/config.js', configFile());
      if (state.auth) await writeFile('assets/js/admin-auth.js', authFile());
      toast('Webshopbestanden bijgewerkt. Deze map kun je nu online zetten.');
    } catch (e) {
      console.error(e);
      if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') { state.pendingDir = state.dir; state.dir = null; renderFolder(); }
      toast('Bijwerken is niet gelukt: ' + e.message, 'error');
    } finally { if (btn) btn.disabled = false; }
  }

  /* ---------- Afbeeldingen ---------- */
  async function processImage(file) {
    if (!file.type.startsWith('image/')) throw new Error(`${file.name} is geen afbeelding`);
    if (file.size > 20 * 1024 * 1024) throw new Error(`${file.name} is groter dan 20 MB`);
    const bmp = await createImageBitmap(file);
    const make = (w, h, q) => new Promise((res, rej) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      const s = Math.max(w / bmp.width, h / bmp.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, (w - bmp.width * s) / 2, (h - bmp.height * s) / 2, bmp.width * s, bmp.height * s);
      c.toBlob((b) => (b ? res(b) : rej(new Error('Afbeelding verwerken is mislukt'))), 'image/jpeg', q);
    });
    const full = await make(900, 1125, 0.86);
    const sm = await make(480, 600, 0.82);
    if (bmp.close) bmp.close();
    return { full, sm, url: URL.createObjectURL(sm), stored: false };
  }
  const imgSrc = (name) => (state.images.get(name) || {}).url || `assets/img/products/${name}-sm.jpg`;

  /* ---------- Helpers ---------- */
  const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  function setPath(obj, path, val) {
    const ks = path.split('.'); const last = ks.pop();
    const target = ks.reduce((o, k) => (o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}), obj);
    target[last] = val;
  }
  const status = (p) => (!(p.stock > 0) ? ['out', 'Uitverkocht'] : p.stock < LOW_STOCK ? ['low', 'Bijna op'] : ['ok', 'Op voorraad']);
  const pill = (p) => { const [k, t] = status(p); return `<span class="pill pill--${k}">${t}</span>`; };
  const catName = (id) => (state.categories.find((c) => c.id === id) || {}).name || id;
  const getProduct = (id) => state.products.find((p) => p.id === id);
  const parseMoney = (v) => { const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN; };

  function bindInline(scope, onChange) {
    $$('[data-stock]', scope).forEach((inp) => inp.addEventListener('change', () => {
      const p = getProduct(inp.dataset.stock); const n = Number(inp.value);
      if (!Number.isInteger(n) || n < 0) { inp.value = p.stock; return toast('Voorraad moet een heel getal van 0 of hoger zijn.', 'error'); }
      p.stock = n; markDirty('products'); onChange && onChange(p, inp);
    }));
    $$('[data-price]', scope).forEach((inp) => inp.addEventListener('change', () => {
      const p = getProduct(inp.dataset.price); const n = parseMoney(inp.value);
      if (!(n > 0)) { inp.value = p.price; return toast('Vul een geldige prijs in.', 'error'); }
      if (p.compareAt && p.compareAt <= n) delete p.compareAt;
      p.price = n; inp.value = n.toFixed(2); markDirty('products'); onChange && onChange(p, inp);
    }));
  }
  const stockInput = (p) => `<input class="input input--sm" type="number" min="0" step="1" inputmode="numeric" data-stock="${esc(p.id)}" value="${Number(p.stock) || 0}" aria-label="Voorraad van ${esc(p.name)}">`;
  const thumb = (p) => `<img src="${esc(imgSrc(p.images[0]))}" alt="" width="40" height="50" loading="lazy">`;

  /* ---------- Inloggen ---------- */
  function authScreen() {
    const setup = !state.auth;
    root.innerHTML = `
      <main class="auth">
        <form class="auth__card" id="auth-form" novalidate>
          <div class="brand">${esc(state.config.name || 'Webshop')}<span class="brand__dot"></span></div>
          <span class="tag">Beheer</span>
          <h1>${setup ? 'Maak je wachtwoord' : 'Inloggen'}</h1>
          <p class="muted">${setup ? 'Kies een sterk wachtwoord van minimaal 8 tekens. Alleen met dit wachtwoord kom je in het beheer.' : 'Log in om je producten, prijzen, voorraad en winkelgegevens te beheren.'}</p>
          <label class="field"><span>Wachtwoord</span><input class="input" type="password" id="pw" autocomplete="${setup ? 'new-password' : 'current-password'}" required></label>
          ${setup ? '<label class="field"><span>Herhaal wachtwoord</span><input class="input" type="password" id="pw2" autocomplete="new-password" required></label>' : ''}
          <p class="form-error" id="auth-error" role="alert">${cryptoOk() ? '' : 'Deze browser ondersteunt geen veilige login. Open admin.html in Edge of Chrome.'}</p>
          <button class="btn btn--accent btn--block" type="submit">${setup ? 'Wachtwoord instellen' : 'Inloggen'}</button>
          <a class="auth__back" href="index.html">${ICON.left} Terug naar de webshop</a>
        </form>
      </main>`;
    $('#pw').focus();
    let fails = 0;
    $('#auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#auth-error'); const btn = $('#auth-form [type="submit"]'); const pw = $('#pw').value;
      err.textContent = '';
      if (!cryptoOk()) { err.textContent = 'Deze browser ondersteunt geen veilige login. Open admin.html in Edge of Chrome.'; return; }
      if (setup) {
        if (pw.length < 8) { err.textContent = 'Gebruik minimaal 8 tekens.'; return; }
        if (pw !== $('#pw2').value) { err.textContent = 'De wachtwoorden zijn niet hetzelfde.'; return; }
        btn.disabled = true;
        state.auth = await makeAuth(pw);
        if (!saveAuthLocal()) { btn.disabled = false; return; }
        session.start();
        enterApp(true);
        return;
      }
      if (!pw) { err.textContent = 'Vul je wachtwoord in.'; return; }
      btn.disabled = true;
      if (await checkPassword(pw)) { session.start(); enterApp(false); return; }
      fails += 1;
      await new Promise((r) => setTimeout(r, Math.min(8000, 300 * 2 ** fails)));
      btn.disabled = false;
      err.textContent = 'Onjuist wachtwoord. Probeer het opnieuw.';
      $('#pw').select();
    });
  }

  /* ---------- App ---------- */
  const NAV = [['dashboard', 'Dashboard', 'grid'], ['products', 'Producten', 'box'], ['categories', 'Categorieën', 'tag'], ['store', 'Winkelgegevens', 'store'], ['shipping', 'Verzending', 'truck'], ['account', 'Account', 'lock']];

  async function enterApp(fresh) {
    await restoreFolder(false);
    renderShell();
    if (fresh) toast('Wachtwoord ingesteld. Welkom in je beheer!');
  }

  function renderShell() {
    root.innerHTML = `
      <div class="shell">
        <aside class="side" id="side" aria-label="Beheermenu">
          <div class="side__brand"><span class="brand">${esc(state.config.name || 'Webshop')}<span class="brand__dot"></span></span><span class="tag">Beheer</span></div>
          <nav class="side__nav">${NAV.map(([id, label, ic]) => `<a href="#${id}" data-nav="${id}">${ICON[ic]}<span>${label}</span></a>`).join('')}</nav>
          <div class="side__foot">
            <a href="index.html" target="_blank" rel="noopener">${ICON.ext}<span>Bekijk webshop</span></a>
            <button type="button" id="logout">${ICON.out}<span>Uitloggen</span></button>
          </div>
        </aside>
        <div class="side-overlay" id="side-overlay"></div>
        <div class="main">
          <header class="topbar">
            <button class="icon-btn menu-btn" type="button" id="menu-btn" aria-label="Menu openen" aria-expanded="false" aria-controls="side">${ICON.menu}</button>
            <div class="savebar" id="savebar" aria-live="polite"></div>
          </header>
          <main class="content" id="view" tabindex="-1"></main>
        </div>
      </div>`;
    const side = $('#side');
    const toggleMenu = (open) => { side.classList.toggle('is-open', open); $('#side-overlay').classList.toggle('is-open', open); $('#menu-btn').setAttribute('aria-expanded', String(open)); };
    $('#menu-btn').addEventListener('click', () => toggleMenu(!side.classList.contains('is-open')));
    $('#side-overlay').addEventListener('click', () => toggleMenu(false));
    side.addEventListener('click', (e) => { if (e.target.closest('a[data-nav]')) toggleMenu(false); });
    $('#logout').addEventListener('click', async () => {
      if (isDirty() && !(await confirmDialog('Je hebt niet-opgeslagen wijzigingen. Toch uitloggen?', 'Uitloggen'))) return;
      session.end(); state.leaving = true; location.hash = ''; location.reload();
    });
    renderFolder(); renderSaveBar();
    window.addEventListener('hashchange', route);
    route();
  }

  function renderFolder() {
    const el = $('#folder'); if (!el) return;
    el.innerHTML = state.dir ? `<span class="folder__ok">${ICON.folder}<span>Gekoppeld: <strong>${esc(state.dir.name)}</strong></span></span>` : '';
  }

  function renderSaveBar() {
    const el = $('#savebar'); if (!el) return;
    if (state.saving) { el.innerHTML = '<span class="savebar__msg">Opslaan…</span>'; return; }
    if (!isDirty()) { el.innerHTML = `<span class="savebar__ok">${ICON.check} Alles opgeslagen</span>`; return; }
    el.innerHTML = `<span class="savebar__msg"><span class="dot"></span>Niet-opgeslagen wijzigingen</span><button class="btn btn--ghost btn--sm" type="button" id="discard">Verwerpen</button><button class="btn btn--accent btn--sm" type="button" id="save">Opslaan</button>`;
    $('#save').addEventListener('click', save);
    $('#discard').addEventListener('click', async () => {
      if (await confirmDialog('Alle wijzigingen sinds de laatste keer opslaan ongedaan maken?', 'Verwerpen')) { state.leaving = true; location.reload(); }
    });
  }

  function route() {
    if (!session.valid()) { authScreen(); return; }
    const [view, arg] = (location.hash.slice(1) || 'dashboard').split('/');
    const v = $('#view');
    if (!v) return;
    $$('[data-nav]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.nav === view || (view === 'product' && a.dataset.nav === 'products')));
    const views = { dashboard: viewDashboard, products: viewProducts, product: viewEditor, categories: viewCategories, store: viewStore, shipping: viewShipping, account: viewAccount };
    (views[view] || viewDashboard)(v, arg ? decodeURIComponent(arg) : arg);
    window.scrollTo(0, 0);
    v.focus({ preventScroll: true });
  }

  /* ---------- Dashboard ---------- */
  function viewDashboard(v) {
    const P = state.products;
    const units = P.reduce((s, p) => s + (Number(p.stock) || 0), 0);
    const value = P.reduce((s, p) => s + (Number(p.stock) || 0) * p.price, 0);
    const attention = P.filter((p) => !(p.stock > 0)).concat(P.filter((p) => p.stock > 0 && p.stock < LOW_STOCK));
    const stat = (label, val, mod = '') => `<div class="stat ${mod}"><span>${label}</span><strong>${val}</strong></div>`;
    v.innerHTML = `
      <div class="page-head"><div><h1>Dashboard</h1><p class="muted">Zo staat je shop ervoor.</p></div><a class="btn btn--accent" href="#product/new">${ICON.plus} Nieuw product</a></div>
      <div class="stats">${stat('Producten', P.length)}${stat('Stuks op voorraad', units)}${stat('Voorraadwaarde', fmt(value))}${stat('Uitverkocht', P.filter((p) => !(p.stock > 0)).length, P.some((p) => !(p.stock > 0)) ? 'stat--warn' : '')}</div>
      <div class="grid2">
        <section class="panel"><h2>Voorraad bijvullen</h2>
          ${attention.length ? `<ul class="list">${attention.map((p) => `<li><a class="prod" href="#product/${encodeURIComponent(p.id)}">${thumb(p)}<span><strong>${esc(p.name)}</strong>${pill(p)}</span></a>${stockInput(p)}</li>`).join('')}</ul>` : '<p class="muted">Alles is goed op voorraad.</p>'}
        </section>
        <section class="panel"><h2>Zo werkt opslaan</h2>
          <ol class="steps">
            <li>Pas producten, prijzen, voorraad of winkelgegevens aan.</li>
            <li>Klik rechtsboven op <strong>Opslaan</strong>.</li>
            <li>Ververs de webshop (F5). Je wijzigingen staan er direct op.</li>
          </ol>
          <p class="muted small">Je wijzigingen worden in deze browser bewaard. Open de webshop dus in dezelfde browser als het beheer.</p>
        </section>
        <section class="panel"><h2>Shop online zetten</h2>
          <p class="muted small">Alleen nodig als je de shop online wilt zetten of naar een andere computer wilt kopiëren. Dit zet al je wijzigingen in de bestanden van de webshop. De eerste keer kies je de map van je webshop (waar <code>index.html</code> in staat).</p>
          <div class="folder" id="folder"></div>
          <button class="btn btn--ghost" type="button" id="export">${ICON.folder} ${hasFS ? 'Zet in webshopbestanden' : 'Download webshopbestanden'}</button>
        </section>
      </div>`;
    bindInline(v, (p, inp) => { const s = inp.closest('li').querySelector('.pill'); s.outerHTML = pill(p); });
    renderFolder();
    $('#export').addEventListener('click', exportFiles);
  }

  /* ---------- Producten ---------- */
  function viewProducts(v) {
    v.innerHTML = `
      <div class="page-head"><div><h1>Producten</h1><p class="muted" id="p-count"></p></div><a class="btn btn--accent" href="#product/new">${ICON.plus} Nieuw product</a></div>
      <section class="panel panel--flush">
        <div class="toolbar">
          <label class="sr-only" for="p-search">Zoeken</label><input class="input" id="p-search" type="search" placeholder="Zoek op naam…">
          <label class="sr-only" for="p-cat">Categorie</label><select class="input" id="p-cat"><option value="">Alle categorieën</option>${state.categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select>
          <label class="sr-only" for="p-stock">Voorraad</label><select class="input" id="p-stock"><option value="">Alle voorraad</option><option value="low">Bijna op</option><option value="out">Uitverkocht</option></select>
        </div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Product</th><th>Categorie</th><th>Prijs</th><th>Voorraad</th><th>Status</th><th><span class="sr-only">Acties</span></th></tr></thead>
          <tbody id="p-body"></tbody>
        </table></div>
      </section>`;
    const draw = () => {
      const q = $('#p-search').value.trim().toLowerCase(); const c = $('#p-cat').value; const s = $('#p-stock').value;
      const list = state.products.filter((p) => (!q || p.name.toLowerCase().includes(q) || p.id.includes(q)) && (!c || p.category === c) && (!s || status(p)[0] === s));
      $('#p-count').textContent = `${state.products.length} producten${list.length !== state.products.length ? ` · ${list.length} getoond` : ''}`;
      $('#p-body').innerHTML = list.length ? list.map((p) => `
        <tr>
          <td><a class="prod" href="#product/${encodeURIComponent(p.id)}">${thumb(p)}<span><strong>${esc(p.name)}</strong><small>${esc(p.id)}</small></span></a></td>
          <td>${esc(catName(p.category))}</td>
          <td>${p.priceByOption ? `<span class="nowrap">vanaf ${fmt(p.price)}</span><small class="muted block">prijs per optie</small>` : `<div class="money"><span>€</span><input class="input input--sm" type="number" min="0.01" step="0.01" inputmode="decimal" data-price="${esc(p.id)}" value="${p.price.toFixed(2)}" aria-label="Prijs van ${esc(p.name)}"></div>`}</td>
          <td>${stockInput(p)}</td>
          <td data-pill>${pill(p)}</td>
          <td class="actions">
            <a class="icon-btn" href="#product/${encodeURIComponent(p.id)}" aria-label="${esc(p.name)} bewerken" title="Bewerken">${ICON.edit}</a>
            <button class="icon-btn" type="button" data-dup="${esc(p.id)}" aria-label="${esc(p.name)} dupliceren" title="Dupliceren">${ICON.copy}</button>
            <button class="icon-btn icon-btn--danger" type="button" data-del="${esc(p.id)}" aria-label="${esc(p.name)} verwijderen" title="Verwijderen">${ICON.trash}</button>
          </td>
        </tr>`).join('') : '<tr><td colspan="6" class="empty">Geen producten gevonden.</td></tr>';
      bindInline($('#p-body'), (p, inp) => { inp.closest('tr').querySelector('[data-pill]').innerHTML = pill(p); });
    };
    ['input', 'change'].forEach((ev) => ['#p-search', '#p-cat', '#p-stock'].forEach((s) => $(s).addEventListener(ev, draw)));
    $('#p-body').addEventListener('click', async (e) => {
      const del = e.target.closest('[data-del]'); const dup = e.target.closest('[data-dup]');
      if (del) {
        const p = getProduct(del.dataset.del);
        if (!(await confirmDialog(`"${p.name}" verwijderen? Dit kun je niet ongedaan maken na het opslaan.`))) return;
        state.products = state.products.filter((x) => x !== p);
        markDirty('products'); draw(); toast(`${p.name} verwijderd`);
      }
      if (dup) {
        const p = getProduct(dup.dataset.dup); const copy = clone(p);
        let id = `${p.id}-kopie`, n = 2;
        while (getProduct(id)) id = `${p.id}-kopie-${n++}`;
        Object.assign(copy, { id, name: `${p.name} (kopie)`, featured: false, bestseller: false });
        state.products.splice(state.products.indexOf(p) + 1, 0, copy);
        markDirty('products');
        location.hash = `product/${encodeURIComponent(id)}`;
        toast('Kopie gemaakt. Pas de gegevens aan en sla op.');
      }
    });
    draw();
  }

  /* ---------- Product bewerken ---------- */
  function viewEditor(v, id) {
    const isNew = id === 'new';
    const src = isNew
      ? { id: '', name: '', category: (state.categories[0] || {}).id, price: '', stock: 0, rating: 5, reviews: 0, featured: false, bestseller: false, images: [], short: '', description: '', details: [] }
      : getProduct(id);
    if (!src) { v.innerHTML = `<div class="panel"><h1>Product niet gevonden</h1><p class="muted">Dit product bestaat niet (meer).</p><a class="btn btn--ghost" href="#products">Terug naar producten</a></div>`; return; }
    const p = clone(src);
    const opts = p.options || { label: '', values: [] };
    const field = (fid, label, input, hint = '') => `<div class="field" data-field="${fid}"><label for="${fid}">${label}</label>${input}${hint ? `<small class="hint">${hint}</small>` : ''}<small class="field__error" id="${fid}-err"></small></div>`;
    v.innerHTML = `
      <div class="page-head"><div><a class="back" href="#products">${ICON.left} Producten</a><h1>${isNew ? 'Nieuw product' : esc(p.name)}</h1></div>
        ${isNew ? '' : `<a class="btn btn--ghost" href="product.html?id=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">${ICON.ext} Bekijk in shop</a>`}</div>
      <form id="pf" class="editor" novalidate>
        <div class="editor__main">
          <section class="panel"><h2>Basis</h2>
            ${field('f-name', 'Productnaam', `<input class="input" id="f-name" maxlength="120" value="${esc(p.name)}" required>`)}
            ${field('f-short', 'Korte omschrijving', `<textarea class="input" id="f-short" rows="2" maxlength="240">${esc(p.short)}</textarea>`, 'Staat bovenaan de productpagina en in Google.')}
            ${field('f-desc', 'Beschrijving', `<textarea class="input" id="f-desc" rows="5">${esc(p.description)}</textarea>`)}
            ${field('f-details', 'Details & materialen', `<textarea class="input" id="f-details" rows="4">${esc((p.details || []).join('\n'))}</textarea>`, 'Eén punt per regel.')}
          </section>
          <section class="panel"><h2>Foto’s</h2>
            <div class="imgs" id="imgs"></div>
            <label class="upload"><input type="file" id="f-upload" accept="image/*" multiple><span>${ICON.upload} Foto’s toevoegen</span></label>
            <small class="hint">De eerste foto is de hoofdfoto. Foto’s worden automatisch bijgesneden naar staand formaat (4:5).</small>
            <small class="field__error" id="f-images-err"></small>
          </section>
          <section class="panel"><h2>Opties <span class="muted small">(optioneel)</span></h2>
            <div class="row2">
              ${field('f-opt-label', 'Naam van de optie', `<input class="input" id="f-opt-label" value="${esc(opts.label)}" placeholder="Bijv. Maat of Kleur" list="opt-labels"><datalist id="opt-labels"><option value="Maat"><option value="Kleur"><option value="Lengte"><option value="Switches"></datalist>`)}
              ${field('f-opt-values', 'Keuzes', `<input class="input" id="f-opt-values" value="${esc(opts.values.join(', '))}" placeholder="Bijv. S, M, L, XL">`, 'Scheid keuzes met een komma.')}
            </div>
            <div id="opt-prices"></div>
          </section>
        </div>
        <div class="editor__side">
          <section class="panel"><h2>Prijs & voorraad</h2>
            ${field('f-price', 'Prijs', `<div class="money"><span>€</span><input class="input" id="f-price" type="number" min="0.01" step="0.01" inputmode="decimal" value="${p.price === '' ? '' : Number(p.price).toFixed(2)}"></div>`)}
            ${field('f-compare', 'Oude prijs <span class="muted small">(optioneel)</span>', `<div class="money"><span>€</span><input class="input" id="f-compare" type="number" min="0" step="0.01" inputmode="decimal" value="${p.compareAt ? Number(p.compareAt).toFixed(2) : ''}"></div>`, 'Toont een doorgestreepte prijs en kortingslabel.')}
            ${field('f-stock', 'Voorraad', `<input class="input" id="f-stock" type="number" min="0" step="1" inputmode="numeric" value="${Number(p.stock) || 0}">`, 'Bij 0 toont de shop “Uitverkocht”.')}
          </section>
          <section class="panel"><h2>Indeling</h2>
            ${field('f-category', 'Categorie', `<select class="input" id="f-category">${state.categories.map((c) => `<option value="${esc(c.id)}"${c.id === p.category ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`)}
            ${field('f-badge', 'Label <span class="muted small">(optioneel)</span>', `<input class="input" id="f-badge" maxlength="20" value="${esc(p.badge || '')}" list="badges" placeholder="Bijv. Nieuw"><datalist id="badges"><option value="Nieuw"><option value="Bestseller"><option value="Limited"><option value="Sale"></datalist>`, '“Nieuw” komt ook in het filter Nieuw binnen.')}
            <label class="check"><input type="checkbox" id="f-featured"${p.featured ? ' checked' : ''}> Uitgelicht op de homepage</label>
            <label class="check"><input type="checkbox" id="f-bestseller"${p.bestseller ? ' checked' : ''}> Tonen bij Bestsellers</label>
            ${field('f-id', 'Link-naam (URL)', `<input class="input" id="f-id" value="${esc(p.id)}" ${isNew ? '' : 'readonly'} spellcheck="false">`, isNew ? 'Wordt automatisch gemaakt van de naam.' : 'Kan niet meer worden aangepast.')}
          </section>
          <section class="panel"><h2>Reviews</h2>
            <div class="row2">
              ${field('f-rating', 'Sterren', `<input class="input" id="f-rating" type="number" min="1" max="5" step="0.1" value="${p.rating ?? 5}">`)}
              ${field('f-reviews', 'Aantal', `<input class="input" id="f-reviews" type="number" min="0" step="1" value="${p.reviews ?? 0}">`)}
            </div>
          </section>
        </div>
        <div class="editor__bar">
          ${isNew ? '' : `<button class="btn btn--danger-ghost" type="button" id="f-delete">${ICON.trash} Verwijderen</button>`}
          <span class="spacer"></span>
          <a class="btn btn--ghost" href="#products">Annuleren</a>
          <button class="btn btn--accent" type="submit">${isNew ? 'Product toevoegen' : 'Product opslaan'}</button>
        </div>
      </form>`;

    let idTouched = !isNew;
    $('#f-id').addEventListener('input', () => { idTouched = true; });
    $('#f-name').addEventListener('input', () => { if (!idTouched) $('#f-id').value = slug($('#f-name').value); });

    const renderImgs = () => {
      $('#imgs').innerHTML = p.images.length ? p.images.map((n, i) => `
        <figure class="img">
          <img src="${esc(imgSrc(n))}" alt="Foto ${i + 1}" width="120" height="150">
          ${i === 0 ? '<figcaption>Hoofdfoto</figcaption>' : ''}
          <div class="img__tools">
            <button type="button" data-move="-1" data-i="${i}" aria-label="Foto ${i + 1} naar links"${i === 0 ? ' disabled' : ''}>${ICON.left}</button>
            <button type="button" data-move="1" data-i="${i}" aria-label="Foto ${i + 1} naar rechts"${i === p.images.length - 1 ? ' disabled' : ''}>${ICON.right}</button>
            <button type="button" data-rm="${i}" aria-label="Foto ${i + 1} verwijderen">${ICON.x}</button>
          </div>
        </figure>`).join('') : '<p class="muted small">Nog geen foto’s.</p>';
    };
    $('#imgs').addEventListener('click', (e) => {
      const m = e.target.closest('[data-move]'); const r = e.target.closest('[data-rm]');
      if (m) { const i = Number(m.dataset.i), j = i + Number(m.dataset.move); [p.images[i], p.images[j]] = [p.images[j], p.images[i]]; renderImgs(); }
      if (r) { p.images.splice(Number(r.dataset.rm), 1); renderImgs(); }
    });
    $('#f-upload').addEventListener('change', async (e) => {
      const files = [...e.target.files]; e.target.value = '';
      const base = slug($('#f-id').value || $('#f-name').value) || 'product';
      for (const f of files) {
        try {
          const data = await processImage(f);
          const name = `${base}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
          state.images.set(name, data); p.images.push(name); renderImgs();
        } catch (err) { toast(err.message, 'error'); }
      }
    });
    renderImgs();

    const renderOptPrices = () => {
      const vals = $('#f-opt-values').value.split(',').map((s) => s.trim()).filter(Boolean);
      const pbo = p.priceByOption || {};
      $('#opt-prices').innerHTML = vals.length > 1 ? `<p class="label">Andere prijs per keuze? <span class="muted small">Leeg = standaardprijs</span></p><div class="opt-prices">${vals.map((val, i) => `<label class="opt-price"><span>${esc(val)}</span><div class="money"><span>€</span><input class="input input--sm" type="number" min="0.01" step="0.01" data-opt-price="${i}" value="${pbo[val] && pbo[val] !== p.price ? Number(pbo[val]).toFixed(2) : ''}" aria-label="Prijs voor ${esc(val)}"></div></label>`).join('')}</div>` : '';
    };
    $('#f-opt-values').addEventListener('input', renderOptPrices);
    renderOptPrices();

    if (!isNew) $('#f-delete').addEventListener('click', async () => {
      if (!(await confirmDialog(`"${src.name}" verwijderen?`))) return;
      state.products = state.products.filter((x) => x !== src);
      markDirty('products'); location.hash = 'products'; toast(`${src.name} verwijderd`);
    });

    $('#pf').addEventListener('submit', async (e) => {
      e.preventDefault();
      $$('.field__error', v).forEach((el) => (el.textContent = ''));
      $$('.is-invalid', v).forEach((el) => el.classList.remove('is-invalid'));
      const errors = [];
      const fail = (fid, msg) => { errors.push(fid); $(`#${fid}-err`).textContent = msg; const inp = $(`#${fid}`); inp && inp.classList.add('is-invalid'); };
      const val = (fid) => $(`#${fid}`).value.trim();
      const name = val('f-name'); const pid = val('f-id'); const price = parseMoney(val('f-price'));
      const compare = val('f-compare') ? parseMoney(val('f-compare')) : null; const stock = Number(val('f-stock'));
      const rating = Number(val('f-rating')); const reviews = Number(val('f-reviews'));
      const optLabel = val('f-opt-label'); const optValues = val('f-opt-values').split(',').map((s) => s.trim()).filter(Boolean);
      if (!name) fail('f-name', 'Vul een productnaam in.');
      if (!val('f-short')) fail('f-short', 'Vul een korte omschrijving in.');
      if (!(price > 0)) fail('f-price', 'Vul een geldige prijs in.');
      if (compare !== null && !(compare > price)) fail('f-compare', 'De oude prijs moet hoger zijn dan de prijs.');
      if (!Number.isInteger(stock) || stock < 0) fail('f-stock', 'Gebruik een heel getal van 0 of hoger.');
      if (!(rating >= 1 && rating <= 5)) fail('f-rating', 'Tussen 1 en 5.');
      if (!Number.isInteger(reviews) || reviews < 0) fail('f-reviews', 'Heel getal van 0 of hoger.');
      if (isNew && !SLUG_RE.test(pid)) fail('f-id', 'Alleen kleine letters, cijfers en streepjes.');
      else if (isNew && getProduct(pid)) fail('f-id', 'Er bestaat al een product met deze link-naam.');
      if (!p.images.length) { errors.push('f-upload'); $('#f-images-err').textContent = 'Voeg minimaal één foto toe.'; }
      if (optLabel && !optValues.length) fail('f-opt-values', 'Vul minimaal één keuze in.');
      if (!optLabel && optValues.length) fail('f-opt-label', 'Geef de optie een naam, bijv. Maat.');
      if (new Set(optValues).size !== optValues.length) fail('f-opt-values', 'Elke keuze mag maar één keer voorkomen.');
      const pbo = {};
      $$('[data-opt-price]', v).forEach((inp) => {
        if (!inp.value.trim()) return;
        const n = parseMoney(inp.value);
        if (!(n > 0)) { errors.push('opt'); inp.classList.add('is-invalid'); } else pbo[optValues[Number(inp.dataset.optPrice)]] = n;
      });
      if (errors.length) {
        const first = $(`#${errors[0]}`) || $('.is-invalid', v);
        first && first.focus();
        toast('Controleer de rood gemarkeerde velden.', 'error');
        return;
      }
      const out = Object.assign(isNew ? {} : clone(src), {
        id: isNew ? pid : src.id, name, category: val('f-category'), price, rating, reviews,
        featured: $('#f-featured').checked, bestseller: $('#f-bestseller').checked, stock, images: p.images.slice(),
        short: val('f-short'), description: val('f-desc') || val('f-short'),
        details: val('f-details').split('\n').map((s) => s.trim()).filter(Boolean)
      });
      ['compareAt', 'badge', 'options', 'priceByOption'].forEach((k) => delete out[k]);
      if (compare) out.compareAt = compare;
      if (val('f-badge')) out.badge = val('f-badge');
      if (optLabel && optValues.length) {
        out.options = { label: optLabel, values: optValues };
        if (Object.keys(pbo).length) {
          optValues.forEach((o) => { if (!pbo[o]) pbo[o] = price; });
          out.priceByOption = pbo;
          out.price = Math.min(...Object.values(pbo));
          if (out.compareAt && out.compareAt <= out.price) delete out.compareAt;
        }
      }
      const keyOrder = ['id', 'name', 'category', 'price', 'compareAt', 'rating', 'reviews', 'badge', 'featured', 'bestseller', 'stock', 'images', 'short', 'description', 'details', 'options', 'priceByOption'];
      const ordered = {};
      keyOrder.concat(Object.keys(out)).forEach((k) => { if (k in out && !(k in ordered)) ordered[k] = out[k]; });
      if (isNew) state.products.unshift(ordered);
      else state.products[state.products.indexOf(src)] = ordered;
      markDirty('products');
      const saved = await save();
      if (saved) { location.hash = 'products'; if (!state.dirty.products) toast(isNew ? `${name} toegevoegd` : `${name} opgeslagen`); }

    });
  }

  /* ---------- Categorieën ---------- */
  function viewCategories(v) {
    v.innerHTML = `
      <div class="page-head"><div><h1>Categorieën</h1><p class="muted">Pas de naam en omschrijving aan zoals ze in de shop staan.</p></div></div>
      <div class="cat-list">${state.categories.map((c, i) => `
        <section class="panel cat">
          <img src="assets/img/site/${esc(c.image)}.jpg" alt="" width="96" height="120" loading="lazy">
          <div class="cat__fields">
            <div class="field"><label for="c-name-${i}">Naam</label><input class="input" id="c-name-${i}" data-cat="${i}" data-key="name" maxlength="40" value="${esc(c.name)}"></div>
            <div class="field"><label for="c-desc-${i}">Omschrijving</label><textarea class="input" id="c-desc-${i}" data-cat="${i}" data-key="description" rows="2" maxlength="200">${esc(c.description)}</textarea></div>
            <small class="muted">${state.products.filter((p) => p.category === c.id).length} producten</small>
          </div>
        </section>`).join('')}</div>`;
    $$('[data-cat]', v).forEach((inp) => inp.addEventListener('input', () => {
      const c = state.categories[Number(inp.dataset.cat)]; const value = inp.value.trim();
      if (!value && inp.dataset.key === 'name') return;
      c[inp.dataset.key] = value; markDirty('products');
    }));
  }

  /* ---------- Formulieren voor instellingen ---------- */
  function settingsForm(v, title, intro, groups) {
    v.innerHTML = `
      <div class="page-head"><div><h1>${title}</h1><p class="muted">${intro}</p></div></div>
      <div class="settings">${groups.map((g) => `
        <section class="panel"><h2>${g.title}</h2>${g.note ? `<p class="muted small">${g.note}</p>` : ''}
          <div class="row2">${g.fields.map((f) => {
            const value = getPath(state.config, f.path) ?? '';
            const id = 's-' + f.path.replace(/\./g, '-');
            const input = f.type === 'textarea'
              ? `<textarea class="input" id="${id}" data-path="${f.path}" rows="3">${esc(value)}</textarea>`
              : `<input class="input" id="${id}" data-path="${f.path}" data-type="${f.type || 'text'}" type="${f.type === 'money' ? 'number' : f.type || 'text'}"${f.type === 'money' ? ' min="0" step="0.01" inputmode="decimal"' : ''} value="${esc(f.type === 'money' ? Number(value).toFixed(2) : value)}"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ''}>`;
            return `<div class="field${f.wide ? ' field--wide' : ''}"><label for="${id}">${f.label}</label>${input}${f.hint ? `<small class="hint">${f.hint}</small>` : ''}<small class="field__error" id="${id}-err"></small></div>`;
          }).join('')}</div>
        </section>`).join('')}</div>`;
    $$('[data-path]', v).forEach((inp) => {
      const validate = () => {
        const t = inp.dataset.type; const raw = inp.value.trim(); let msg = '';
        if (t === 'email' && !EMAIL_RE.test(raw)) msg = 'Vul een geldig e-mailadres in.';
        if (t === 'url' && raw && !/^https?:\/\/\S+\.\S+/.test(raw)) msg = 'Begin met https://';
        if (t === 'tel' && !/^\+?[\d\s()-]{6,}$/.test(raw)) msg = 'Vul een geldig telefoonnummer in.';
        if (t === 'money' && !(parseMoney(raw) >= 0)) msg = 'Vul een geldig bedrag in.';
        if (inp.dataset.required !== undefined && !raw) msg = 'Dit veld is verplicht.';
        $(`#${inp.id}-err`).textContent = msg; inp.classList.toggle('is-invalid', !!msg);
        return !msg;
      };
      inp.addEventListener('input', () => {
        if (!validate()) return;
        const t = inp.dataset.type; const raw = inp.value.trim();
        setPath(state.config, inp.dataset.path, t === 'money' ? parseMoney(raw) : raw);
        if (inp.dataset.path === 'phone') state.config.phoneHref = raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
        markDirty('config');
      });
      inp.addEventListener('blur', validate);
    });
  }

  function viewStore(v) {
    settingsForm(v, 'Winkelgegevens', 'Deze gegevens staan in de header, footer, contactpagina en checkout.', [
      { title: 'Algemeen', fields: [
        { path: 'name', label: 'Winkelnaam' }, { path: 'tagline', label: 'Slogan (onder het logo)' },
        { path: 'description', label: 'Omschrijving (footer en Google)', type: 'textarea', wide: true },
        { path: 'url', label: 'Website-adres', type: 'url', placeholder: 'https://www.jouwshop.nl' } ] },
      { title: 'Contact', fields: [
        { path: 'email', label: 'E-mailadres', type: 'email' }, { path: 'phone', label: 'Telefoonnummer', type: 'tel' },
        { path: 'hours', label: 'Openingstijden klantenservice', hint: 'Bijv. Ma–vr 9:00–17:30' } ] },
      { title: 'Adres', fields: [
        { path: 'address.street', label: 'Straat en huisnummer' }, { path: 'address.postal', label: 'Postcode' },
        { path: 'address.city', label: 'Plaats' }, { path: 'address.country', label: 'Land' } ] },
      { title: 'Bedrijfsgegevens', fields: [{ path: 'kvk', label: 'KvK-nummer' }, { path: 'vat', label: 'Btw-nummer' }] },
      { title: 'Social media', note: 'De links achter de icoontjes in de footer.', fields: [
        { path: 'social.instagram', label: 'Instagram', type: 'url' }, { path: 'social.tiktok', label: 'TikTok', type: 'url' },
        { path: 'social.youtube', label: 'YouTube', type: 'url' }, { path: 'social.facebook', label: 'Facebook', type: 'url' } ] },
      { title: 'Formulieren', note: 'Optioneel: een adres van bijv. Formspree om contactberichten en nieuwsbrief-aanmeldingen echt te ontvangen. Leeg = het contactformulier opent het e-mailprogramma van de bezoeker.', fields: [
        { path: 'forms.contactEndpoint', label: 'Contactformulier-endpoint', type: 'url' }, { path: 'forms.newsletterEndpoint', label: 'Nieuwsbrief-endpoint', type: 'url' } ] }
    ]);
    $$('[data-path="name"],[data-path="email"],[data-path="phone"]', v).forEach((el) => el.setAttribute('data-required', ''));
  }

  function viewShipping(v) {
    const methods = (state.config.shipping && state.config.shipping.methods) || [];
    settingsForm(v, 'Verzending', 'Verzendkosten worden automatisch berekend in de winkelwagen en checkout.', [
      { title: 'Gratis verzending', fields: [{ path: 'shipping.freeFrom', label: 'Gratis verzending vanaf', type: 'money', hint: 'Geldt voor standaard verzending.' }] },
      ...methods.map((m, i) => ({ title: m.label || `Methode ${i + 1}`, fields: [
        { path: `shipping.methods.${i}.label`, label: 'Naam' }, { path: `shipping.methods.${i}.price`, label: 'Prijs', type: 'money' },
        { path: `shipping.methods.${i}.description`, label: 'Omschrijving', wide: true } ] }))
    ]);
  }

  /* ---------- Account ---------- */
  function viewAccount(v) {
    v.innerHTML = `
      <div class="page-head"><div><h1>Account</h1><p class="muted">Wijzig het wachtwoord van het beheer.</p></div></div>
      <div class="grid2">
        <form class="panel" id="pw-form" novalidate><h2>Wachtwoord wijzigen</h2>
          <div class="field"><label for="pw-old">Huidig wachtwoord</label><input class="input" type="password" id="pw-old" autocomplete="current-password"></div>
          <div class="field"><label for="pw-new">Nieuw wachtwoord</label><input class="input" type="password" id="pw-new" autocomplete="new-password"><small class="hint">Minimaal 8 tekens.</small></div>
          <div class="field"><label for="pw-new2">Herhaal nieuw wachtwoord</label><input class="input" type="password" id="pw-new2" autocomplete="new-password"></div>
          <p class="form-error" id="pw-err" role="alert"></p>
          <button class="btn btn--accent" type="submit">Wachtwoord wijzigen</button>
        </form>
        <section class="panel"><h2>Goed om te weten</h2>
          <ul class="bullets">
            <li>Je wachtwoord wordt nooit zelf opgeslagen, alleen een versleutelde code.</li>
            <li>Wachtwoord vergeten? Open <code>admin.html</code>, druk op F12, kies <strong>Console</strong>, typ <code>localStorage.removeItem('sq-admin-auth')</code> en druk op Enter. Heb je de shop al in de webshopbestanden gezet? Zet dan ook in <code>assets/js/admin-auth.js</code> <code>window.ADMIN_AUTH = null;</code>. Daarna kies je een nieuw wachtwoord.</li>
            <li>Na 2 uur of als je de browser sluit, word je automatisch uitgelogd.</li>
          </ul>
        </section>
      </div>`;
    $('#pw-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#pw-err'); err.textContent = '';
      const nw = $('#pw-new').value;
      if (!(await checkPassword($('#pw-old').value))) { err.textContent = 'Je huidige wachtwoord klopt niet.'; return; }
      if (nw.length < 8) { err.textContent = 'Gebruik minimaal 8 tekens.'; return; }
      if (nw !== $('#pw-new2').value) { err.textContent = 'De nieuwe wachtwoorden zijn niet hetzelfde.'; return; }
      state.auth = await makeAuth(nw);
      if (!saveAuthLocal()) return;
      session.start();
      e.target.reset();
      toast('Wachtwoord gewijzigd');
    });
  }

  window.addEventListener('beforeunload', (e) => { if (isDirty() && !state.leaving) { e.preventDefault(); e.returnValue = ''; } });
  if (session.valid()) enterApp(false); else authScreen();
})();
