/* SIDEQUEST — gedeelde componenten, winkelwagen en hulpfuncties */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const C = window.STORE_CONFIG;
  const PRODUCTS = window.PRODUCTS || [];
  const CATEGORIES = window.CATEGORIES || [];

  /* ---------- Icons ---------- */
  const p = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${extra}>${d}</svg>`;
  const ICONS = {
    search: p('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    bag: p('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    menu: p('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    close: p('<path d="M6 6l12 12M18 6 6 18"/>'),
    arrow: p('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowLeft: p('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    chevron: p('<path d="m9 6 6 6-6 6"/>'),
    plus: p('<path d="M12 5v14M5 12h14"/>'),
    minus: p('<path d="M5 12h14"/>'),
    truck: p('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    return: p('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>'),
    shield: p('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>'),
    lock: p('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    leaf: p('<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19 13 11"/>'),
    heart: p('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>'),
    chat: p('<path d="M4 5h16v11H8l-4 4V5Z"/><path d="M8 10h8M8 13h5"/>'),
    gift: p('<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8 4 5.5 7 8 8m4 0s1.5-4 4-4 2.5 3 0 4"/>'),
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z"/></svg>',
    starEmpty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z"/></svg>',
    check: p('<path d="m5 12 5 5 9-10"/>'),
    checkCircle: p('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
    info: p('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    mail: p('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    phone: p('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),
    pin: p('<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>'),
    clock: p('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    filter: p('<path d="M4 6h16M7 12h10M10 18h4"/>'),
    trash: p('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    sparkle: p('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
    instagram: p('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>'),
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z"/></svg>',
    pinterest: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.8 0 1.2.6 1.2 1.4 0 .8-.5 2.1-.8 3.2-.2 1 .5 1.8 1.5 1.8 1.8 0 3.1-1.9 3.1-4.6 0-2.4-1.7-4.1-4.2-4.1-2.9 0-4.6 2.2-4.6 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.2c0 .2-.2.2-.4.1-1.3-.6-2.1-2.5-2.1-4 0-3.3 2.4-6.3 6.9-6.3 3.6 0 6.4 2.6 6.4 6 0 3.6-2.3 6.5-5.4 6.5-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3a7 7 0 0 1-3.8-1.2v6.1A5.8 5.8 0 1 1 10.9 9v3.1a2.8 2.8 0 1 0 2.8 2.8V3h2.9Z"/></svg>'
  };

  /* ---------- Utils ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const money = new Intl.NumberFormat(C.locale, { style: 'currency', currency: C.currency });
  const fmt = (n) => money.format(Math.round(n * 100) / 100);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const param = (k) => new URLSearchParams(location.search).get(k);
  const SQ_IMAGES = window.SQ_IMAGES || {};
  const img = (name, size) => (SQ_IMAGES[name] && SQ_IMAGES[name][size === 'sm' ? 'sm' : 'full']) || `assets/img/products/${name}${size === 'sm' ? '-sm' : ''}.jpg`;
  const getProduct = (id) => PRODUCTS.find((x) => x.id === id);
  const getCategory = (id) => CATEGORIES.find((x) => x.id === id);
  const inStock = (prod) => !!prod && !(Number(prod.stock) <= 0);
  const maxQty = (prod) => (prod && Number.isFinite(Number(prod.stock)) ? Math.max(0, Math.min(99, Math.floor(prod.stock))) : 99);
  const priceFor = (prod, option) => (prod.priceByOption && option && prod.priceByOption[option]) || prod.price;
  const stars = (r) => {
    let s = '';
    for (let i = 1; i <= 5; i++) s += r >= i - 0.25 ? ICONS.star : ICONS.starEmpty;
    return `<span class="stars" aria-hidden="true">${s}</span>`;
  };
  const ratingHtml = (prod) => `<span class="rating" aria-label="Beoordeeld met ${String(prod.rating).replace('.', ',')} van 5 sterren">${stars(prod.rating)}<span>${String(prod.rating).replace('.', ',')} (${prod.reviews})</span></span>`;

  /* ---------- Safe storage ---------- */
  const memory = {};
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return memory[k] ?? null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { memory[k] = v; } },
    remove(k) { try { localStorage.removeItem(k); } catch (e) { delete memory[k]; } }
  };

  /* ---------- Cart ---------- */
  const CART_KEY = 'sidequest-cart-v1';
  const Cart = {
    items: [],
    load() {
      try {
        const raw = JSON.parse(storage.get(CART_KEY) || '[]');
        this.items = Array.isArray(raw)
          ? raw.filter((i) => i && inStock(getProduct(i.id)) && Number.isFinite(i.qty) && i.qty > 0).map((i) => ({ id: i.id, option: i.option || null, qty: Math.min(maxQty(getProduct(i.id)), Math.floor(i.qty)) }))
          : [];
      } catch (e) { this.items = []; }
    },
    save() { storage.set(CART_KEY, JSON.stringify(this.items)); document.dispatchEvent(new CustomEvent('cart:change')); },
    key: (id, option) => `${id}::${option || ''}`,
    find(id, option) { return this.items.find((i) => this.key(i.id, i.option) === this.key(id, option)); },
    add(id, qty = 1, option = null) {
      const prod = getProduct(id);
      if (!prod) throw new Error('Product niet gevonden');
      if (!inStock(prod)) throw new Error('Uitverkocht');
      if (!option && prod.options) option = prod.options.values[0];
      const max = maxQty(prod);
      const inCart = this.items.filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0);
      const room = max - inCart;
      if (room <= 0) throw new Error('Maximale voorraad bereikt');
      const add = Math.min(room, qty);
      const existing = this.find(id, option);
      if (existing) existing.qty += add;
      else this.items.push({ id, option, qty: add });
      this.save();
      return add;
    },
    setQty(id, option, qty) {
      const item = this.find(id, option);
      if (!item) return;
      qty = Math.floor(Number(qty));
      if (!Number.isFinite(qty) || qty < 1) return this.remove(id, option);
      const others = this.items.filter((i) => i.id === id && i !== item).reduce((s, i) => s + i.qty, 0);
      item.qty = Math.max(1, Math.min(maxQty(getProduct(id)) - others, qty));
      this.save();
    },
    remove(id, option) { this.items = this.items.filter((i) => this.key(i.id, i.option) !== this.key(id, option)); this.save(); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    lines() {
      return this.items.map((i) => {
        const prod = getProduct(i.id);
        const unit = priceFor(prod, i.option);
        return { ...i, product: prod, unit, total: unit * i.qty };
      });
    },
    subtotal() { return this.lines().reduce((s, l) => s + l.total, 0); },
    shippingFor(methodId = 'standaard', subtotal = this.subtotal()) {
      const m = C.shipping.methods.find((x) => x.id === methodId) || C.shipping.methods[0];
      if (subtotal <= 0) return 0;
      if (m.id === 'standaard' && subtotal >= C.shipping.freeFrom) return 0;
      return m.price;
    }
  };
  Cart.load();
  window.addEventListener('storage', (e) => { if (e.key === CART_KEY) { Cart.load(); document.dispatchEvent(new CustomEvent('cart:change')); } });

  /* ---------- Toast ---------- */
  function toast(html, icon = 'checkCircle', ms = 3600) {
    let wrap = $('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${ICONS[icon] || ''}<span>${html}</span>`;
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 400); }, ms);
  }

  /* ---------- Focus trap / panels ---------- */
  let lastFocus = null;
  const openPanels = new Set();
  function focusables(el) { return $$('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])', el).filter((x) => x.offsetParent !== null || x === document.activeElement); }
  function openPanel(el, { overlay = true } = {}) {
    if (!el) return;
    lastFocus = document.activeElement;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    el.removeAttribute('inert');
    openPanels.add(el);
    if (overlay && $('#overlay')) $('#overlay').classList.add('is-open');
    document.body.classList.add('is-locked');
    setTimeout(() => { const f = el.querySelector('[data-autofocus]') || focusables(el)[0]; f && f.focus(); }, 60);
  }
  function closePanel(el) {
    if (!el || !el.classList.contains('is-open')) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('inert', '');
    openPanels.delete(el);
    if (!openPanels.size) { $('#overlay')?.classList.remove('is-open'); document.body.classList.remove('is-locked'); }
    $$('[aria-expanded="true"][aria-controls="' + el.id + '"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  document.addEventListener('keydown', (e) => {
    const top = Array.from(openPanels).pop();
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); closePanel(top); }
    if (e.key === 'Tab') {
      const f = focusables(top); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Header ---------- */
  const NAV = [
    { href: 'index.html', label: 'Home', key: 'home' },
    { href: 'shop.html', label: 'Shop', key: 'shop' },
    { href: 'about.html', label: 'Over ons', key: 'about' },
    { href: 'contact.html', label: 'Contact', key: 'contact' }
  ];
  const logo = () => `<a class="logo" href="index.html" aria-label="${esc(C.name)} — naar de homepage"><span class="logo__mark">${esc(C.name)}</span><span class="logo__sub">${esc(C.tagline)}</span></a>`;

  function renderHeader() {
    const mount = $('#site-header');
    if (!mount) return;
    const page = document.body.dataset.page;
    const navLinks = NAV.map((n) => `<a href="${n.href}"${n.key === page ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');
    mount.outerHTML = `
      <a class="skip-link" href="#main">Naar de inhoud</a>
      <div class="announcement" aria-label="Voordelen">
        <div class="announcement__track">
          <span class="announcement__item is-active">${ICONS.truck} Gratis verzending vanaf ${fmt(C.shipping.freeFrom)}</span>
          <span class="announcement__item">${ICONS.return} 30 dagen bedenktijd</span>
          <span class="announcement__item">${ICONS.lock} Veilig betalen met iDEAL &amp; creditcard</span>
        </div>
      </div>
      <header class="site-header" id="header">
        <div class="container header__inner">
          <div style="display:flex;align-items:center;gap:4px">
            <button class="icon-btn menu-toggle" type="button" aria-label="Menu openen" aria-controls="mobile-menu" aria-expanded="false" data-open="mobile-menu">${ICONS.menu}</button>
            <nav class="nav nav--desktop" aria-label="Hoofdnavigatie">${navLinks}</nav>
          </div>
          ${logo()}
          <div class="header__actions">
            <button class="icon-btn" type="button" aria-label="Zoeken" aria-controls="search-panel" aria-expanded="false" data-open="search-panel">${ICONS.search}</button>
            <button class="icon-btn" type="button" aria-label="Winkelwagen openen" aria-controls="cart-drawer" aria-expanded="false" data-open="cart-drawer">${ICONS.bag}<span class="cart-count" aria-hidden="true">0</span><span class="sr-only cart-count-sr">0 artikelen</span></button>
          </div>
        </div>
      </header>
      <div class="overlay" id="overlay"></div>
      <aside class="drawer drawer--left" id="mobile-menu" aria-label="Menu" aria-hidden="true" inert>
        <div class="drawer__head">${logo()}<button class="icon-btn" type="button" data-close aria-label="Menu sluiten">${ICONS.close}</button></div>
        <div class="drawer__body">
          <nav class="mobile-nav" aria-label="Mobiele navigatie">
            ${NAV.map((n) => `<a href="${n.href}"${n.key === page ? ' aria-current="page"' : ''}>${n.label}${ICONS.chevron}</a>`).join('')}
            <div class="mobile-nav__meta">
              <a href="service.html">Klantenservice &amp; FAQ</a>
              <a href="service.html#verzending">Verzending &amp; retour</a>
              <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>
            </div>
          </nav>
        </div>
      </aside>
      <div class="search-panel" id="search-panel" role="dialog" aria-modal="true" aria-label="Zoeken" aria-hidden="true" inert>
        <div class="container">
          <form action="shop.html" method="get" role="search">
            <label class="sr-only" for="global-search">Zoek producten</label>
            <span style="width:26px;color:var(--muted)">${ICONS.search}</span>
            <input id="global-search" name="q" type="search" placeholder="Waar ben je naar op zoek?" autocomplete="off" data-autofocus>
            <button class="icon-btn" type="button" data-close aria-label="Zoeken sluiten">${ICONS.close}</button>
          </form>
          <div class="search-panel__hint"><span>Populair:</span>
            ${['Hoodie', 'LED', 'Keyboard', 'Cap', 'Headphones'].map((t) => `<a class="chip" href="shop.html?q=${encodeURIComponent(t)}">${t}</a>`).join('')}
          </div>
          <div class="search-results" id="search-results" aria-live="polite"></div>
        </div>
      </div>
      <aside class="drawer drawer--right" id="cart-drawer" aria-label="Winkelwagen" aria-hidden="true" inert>
        <div class="drawer__head"><h2 class="drawer__title">Winkelwagen <span class="muted" style="font-size:1rem" id="drawer-count"></span></h2><button class="icon-btn" type="button" data-close aria-label="Winkelwagen sluiten">${ICONS.close}</button></div>
        <div class="drawer__body" id="drawer-body"></div>
        <div class="drawer__foot" id="drawer-foot"></div>
      </aside>`;

    const header = $('#header');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Rotating announcement on small screens
    const items = $$('.announcement__item');
    let ai = 0;
    setInterval(() => { items[ai].classList.remove('is-active'); ai = (ai + 1) % items.length; items[ai].classList.add('is-active'); }, 4000);

    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open]');
      if (opener) {
        const target = document.getElementById(opener.dataset.open);
        opener.setAttribute('aria-expanded', 'true');
        openPanel(target);
        return;
      }
      if (e.target.closest('[data-close]')) { closePanel(e.target.closest('.drawer, .search-panel, .modal, .filters')); return; }
      if (e.target.id === 'overlay') Array.from(openPanels).forEach(closePanel);
    });

    // Live search
    const input = $('#global-search');
    const results = $('#search-results');
    input.addEventListener('input', () => {
      const q = input.value.trim();
      if (q.length < 2) { results.innerHTML = ''; return; }
      const found = searchProducts(q).slice(0, 6);
      results.innerHTML = found.length
        ? found.map((x) => `<a class="search-result" href="product.html?id=${x.id}"><img src="${img(x.images[0], 'sm')}" alt="" loading="lazy" width="56" height="70"><div><strong>${esc(x.name)}</strong><span>${fmt(x.price)}</span></div></a>`).join('') + `<a class="link-arrow" style="align-self:center" href="shop.html?q=${encodeURIComponent(q)}">Alle resultaten ${ICONS.arrow}</a>`
        : `<p class="muted">Geen producten gevonden voor “${esc(q)}”.</p>`;
    });

    renderCartDrawer();
    document.addEventListener('cart:change', renderCartDrawer);
  }

  function searchProducts(q) {
    const terms = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean);
    return PRODUCTS.filter((x) => {
      const hay = [x.name, x.short, x.description, (getCategory(x.category) || {}).name, (x.details || []).join(' '), x.options ? x.options.values.join(' ') : '']
        .join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return terms.every((t) => hay.includes(t));
    });
  }

  function freeShipHtml(subtotal) {
    const left = C.shipping.freeFrom - subtotal;
    const pct = Math.min(100, (subtotal / C.shipping.freeFrom) * 100);
    return `<div class="free-ship">${left > 0 ? `<p>Nog <strong>${fmt(left)}</strong> tot <strong>gratis verzending</strong></p>` : `<p><strong>Gefeliciteerd!</strong> Je bestelling wordt gratis verzonden.</p>`}<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Voortgang naar gratis verzending"><span style="width:${pct}%"></span></div></div>`;
  }

  function qtyControl(item, size = 'sm') {
    return `<div class="qty ${size === 'sm' ? 'qty--sm' : ''}" data-line="${esc(item.id)}" data-option="${esc(item.option || '')}">
      <button type="button" data-qty="-1" aria-label="Eén minder van ${esc(item.product.name)}">${ICONS.minus}</button>
      <input type="number" inputmode="numeric" min="1" max="99" value="${item.qty}" aria-label="Aantal ${esc(item.product.name)}">
      <button type="button" data-qty="1" aria-label="Eén meer van ${esc(item.product.name)}"${item.qty >= 99 ? ' disabled' : ''}>${ICONS.plus}</button>
    </div>`;
  }

  function bindLineControls(root) {
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qty]');
      if (btn) {
        const w = btn.closest('[data-line]');
        const item = Cart.find(w.dataset.line, w.dataset.option || null);
        if (item) Cart.setQty(item.id, item.option, item.qty + Number(btn.dataset.qty));
        return;
      }
      const rm = e.target.closest('[data-remove]');
      if (rm) {
        const w = rm.closest('[data-item]');
        const prod = getProduct(w.dataset.item);
        Cart.remove(w.dataset.item, w.dataset.option || null);
        toast(`${esc(prod ? prod.name : 'Product')} is verwijderd`, 'info');
      }
    });
    root.addEventListener('change', (e) => {
      if (e.target.matches('.qty input')) {
        const w = e.target.closest('[data-line]');
        Cart.setQty(w.dataset.line, w.dataset.option || null, e.target.value);
      }
    });
  }

  function renderCartDrawer() {
    const count = Cart.count();
    $$('.cart-count').forEach((el) => {
      const prev = el.textContent;
      el.textContent = count;
      el.classList.toggle('has-items', count > 0);
      if (prev !== String(count) && count > 0) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
    $$('.cart-count-sr').forEach((el) => (el.textContent = `${count} ${count === 1 ? 'artikel' : 'artikelen'}`));
    const body = $('#drawer-body'), foot = $('#drawer-foot');
    if (!body) return;
    $('#drawer-count').textContent = count ? `(${count})` : '';
    const lines = Cart.lines();
    if (!lines.length) {
      body.innerHTML = `<div class="cart-empty">${ICONS.bag}<h3>Je winkelwagen is leeg</h3><p class="muted">Tijd om je fit of setup te upgraden. Check de nieuwste drops.</p><a class="btn" href="shop.html">Shop de drops</a></div>`;
      foot.innerHTML = '';
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    const sub = Cart.subtotal();
    body.innerHTML = freeShipHtml(sub) + lines.map((l) => `
      <div class="line-item" data-item="${esc(l.id)}" data-option="${esc(l.option || '')}">
        <a class="line-item__img" href="product.html?id=${l.id}"><img src="${img(l.product.images[0], 'sm')}" alt="${esc(l.product.name)}" width="84" height="105" loading="lazy"></a>
        <div>
          <a class="line-item__name" href="product.html?id=${l.id}">${esc(l.product.name)}</a>
          <div class="line-item__variant">${l.option ? `${esc(l.product.options.label)}: ${esc(l.option)}` : esc((getCategory(l.product.category) || {}).name)}</div>
          <div class="line-item__controls">${qtyControl(l)}<button type="button" class="line-item__remove" data-remove>Verwijderen</button></div>
        </div>
        <div class="line-item__price">${fmt(l.total)}${l.qty > 1 ? `<small>${fmt(l.unit)} p.st.</small>` : ''}</div>
      </div>`).join('');
    foot.innerHTML = `
      <div class="totals">
        <div class="totals__row"><span>Subtotaal</span><span>${fmt(sub)}</span></div>
        <div class="totals__row"><span>Verzending</span><span>${Cart.shippingFor('standaard', sub) === 0 ? 'Gratis' : fmt(Cart.shippingFor('standaard', sub))}</span></div>
      </div>
      <a class="btn btn--block" href="checkout.html" style="margin-top:16px">${ICONS.lock} Veilig afrekenen</a>
      <a class="btn btn--outline btn--block" href="cart.html">Bekijk winkelwagen</a>
      <p class="secure-note">${ICONS.shield} Prijzen incl. btw · 30 dagen bedenktijd</p>`;
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const mount = $('#site-footer');
    if (!mount) return;
    const s = C.social;
    mount.outerHTML = `
      <footer class="site-footer${mount.dataset.noMargin !== undefined ? ' no-margin' : ''}">
        <div class="container">
          <div class="footer__grid">
            <div class="footer__brand">
              ${logo()}
              <p>${esc(C.description)}</p>
              <div class="socials" aria-label="Social media">
                <a href="${s.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.instagram}</a>
                <a href="${s.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${ICONS.youtube}</a>
                <a href="${s.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ICONS.facebook}</a>
                <a href="${s.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${ICONS.tiktok}</a>
              </div>
            </div>
            <div>
              <h4>Shop</h4>
              <ul class="footer__links">
                <li><a href="shop.html">Alle producten</a></li>
                ${CATEGORIES.slice(0, 5).map((c) => `<li><a href="shop.html?categorie=${c.id}">${esc(c.name)}</a></li>`).join('')}
              </ul>
            </div>
            <div>
              <h4>Klantenservice</h4>
              <ul class="footer__links">
                <li><a href="contact.html">Contact</a></li>
                <li><a href="service.html#faq">Veelgestelde vragen</a></li>
                <li><a href="service.html#verzending">Verzending</a></li>
                <li><a href="service.html#retourneren">Retourneren</a></li>
                <li><a href="cart.html">Winkelwagen</a></li>
              </ul>
            </div>
            <div>
              <h4>${esc(C.name)}</h4>
              <ul class="footer__links">
                <li><a href="about.html">Over ons</a></li>
                <li><a href="about.html#drops">Hoe drops werken</a></li>
                <li><a href="juridisch.html#voorwaarden">Algemene voorwaarden</a></li>
                <li><a href="juridisch.html#privacy">Privacybeleid</a></li>
                <li><a href="juridisch.html#cookies">Cookiebeleid</a></li>
              </ul>
            </div>
          </div>
          <div class="footer__bottom">
            <span>© ${new Date().getFullYear()} ${esc(C.name)} · KvK ${esc(C.kvk)}</span>
            <div class="payments" aria-label="Betaalmethoden">${['iDEAL', 'VISA', 'Mastercard', 'PayPal', 'Bancontact', 'Klarna'].map((x) => `<span class="pay-badge">${x}</span>`).join('')}</div>
          </div>
          <div class="footer__admin"><a href="admin.html" rel="nofollow">Beheer</a></div>
        </div>
      </footer>`;
  }

  /* ---------- Product card ---------- */
  function productCard(prod, { eager = false } = {}) {
    const cat = getCategory(prod.category);
    const sale = prod.compareAt && prod.compareAt > prod.price;
    const badges = [];
    if (sale) badges.push(`<span class="badge badge--accent">−${Math.round((1 - prod.price / prod.compareAt) * 100)}%</span>`);
    if (prod.badge) badges.push(`<span class="badge">${esc(prod.badge)}</span>`);
    const from = prod.priceByOption ? '<span class="price__from">vanaf</span>' : '';
    const soldOut = !inStock(prod);
    if (soldOut) badges.unshift('<span class="badge badge--out">Uitverkocht</span>');
    const loading = eager ? 'eager' : 'lazy';
    return `
      <article class="card${soldOut ? ' card--soldout' : ''}">
        <a class="card__media" href="product.html?id=${prod.id}" tabindex="-1" aria-hidden="true">
          <img src="${img(prod.images[0], 'sm')}" srcset="${img(prod.images[0], 'sm')} 480w, ${img(prod.images[0])} 900w" sizes="(max-width:760px) 50vw, 25vw" alt="${esc(prod.name)}" width="480" height="600" loading="${loading}" decoding="async">
          ${prod.images[1] ? `<img class="card__img-alt" src="${img(prod.images[1], 'sm')}" alt="" width="480" height="600" loading="lazy" decoding="async">` : ''}
        </a>
        ${badges.length ? `<div class="card__badges">${badges.join('')}</div>` : ''}
        <div class="card__quick">${soldOut ? '<button class="btn btn--sm" type="button" disabled>Uitverkocht</button>' : `<button class="btn btn--sm" type="button" data-add="${prod.id}">${ICONS.plus} In winkelwagen</button>`}</div>
        <div class="card__body">
          <span class="card__cat">${esc(cat ? cat.name : '')}</span>
          <h3 class="card__title"><a href="product.html?id=${prod.id}">${esc(prod.name)}</a></h3>
          <div class="card__row">
            <span class="price${sale ? ' price--sale' : ''}">${from}${fmt(prod.price)}${sale ? `<s aria-label="Oude prijs">${fmt(prod.compareAt)}</s>` : ''}</span>
            ${ratingHtml(prod)}
            ${soldOut ? '' : `<button class="card__mobile-add" type="button" data-add="${prod.id}" aria-label="${esc(prod.name)} toevoegen aan winkelwagen">${ICONS.plus}</button>`}
          </div>
        </div>
      </article>`;
  }

  function addToCartFeedback(prod, qty = 1, option = null) {
    const added = Cart.add(prod.id, qty, option);
    if (added < qty) toast(`Er ${added === 1 ? 'is' : 'zijn'} er nog maar ${added} toegevoegd: meer hebben we niet op voorraad`, 'info');
    else toast(`<strong>${esc(prod.name)}</strong> toegevoegd <a href="cart.html">Bekijk</a>`, 'checkCircle');
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const prod = getProduct(btn.dataset.add);
    if (!prod) return toast('Dit product is niet meer beschikbaar', 'info');
    if (!inStock(prod)) return toast('Dit product is uitverkocht', 'info');
    try {
      addToCartFeedback(prod);
      if (btn.classList.contains('btn')) {
        const html = btn.innerHTML;
        btn.classList.add('is-added');
        btn.innerHTML = `${ICONS.check} Toegevoegd`;
        setTimeout(() => { btn.classList.remove('is-added'); btn.innerHTML = html; }, 1600);
      }
    } catch (err) { if (err.message === 'Maximale voorraad bereikt') toast('Je hebt alle beschikbare voorraad al in je winkelwagen', 'info'); else { console.error(err); toast('Er ging iets mis. Probeer het opnieuw.', 'info'); } }
  });

  /* ---------- Newsletter ---------- */
  function bindNewsletter() {
    $$('.js-newsletter').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const msg = form.querySelector('.form-msg');
        const btn = form.querySelector('button[type="submit"]');
        const email = input.value.trim();
        msg.className = 'form-msg';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          msg.classList.add('is-error'); msg.textContent = 'Vul een geldig e-mailadres in.'; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
        }
        input.removeAttribute('aria-invalid');
        btn.classList.add('is-loading');
        try {
          if (C.forms.newsletterEndpoint) {
            const res = await fetch(C.forms.newsletterEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email }) });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            msg.textContent = 'Bedankt! Check je inbox om je aanmelding te bevestigen.';
          } else {
            const list = JSON.parse(storage.get('sidequest-newsletter') || '[]');
            if (!list.includes(email)) list.push(email);
            storage.set('sidequest-newsletter', JSON.stringify(list));
            msg.textContent = 'Bedankt voor je aanmelding! (Demo: koppel je e-mailplatform in config.js om aanmeldingen echt te ontvangen.)';
          }
          msg.classList.add('is-success');
          form.reset();
        } catch (err) {
          console.error(err);
          msg.classList.add('is-error'); msg.textContent = 'Aanmelden is niet gelukt. Probeer het later opnieuw.';
        } finally { btn.classList.remove('is-loading'); }
      });
    });
  }

  function newsletterSection() {
    return `
      <section class="section section--tight" aria-labelledby="newsletter-title">
        <div class="container">
          <div class="newsletter reveal">
            <div>
              <span class="eyebrow">Nieuwsbrief</span>
              <h2 id="newsletter-title">Krijg 10% korting op je eerste order</h2>
              <p>Hoor als eerste over nieuwe drops, restocks en exclusieve deals. Geen spam, uitschrijven kan altijd.</p>
            </div>
            <form class="newsletter__form js-newsletter" novalidate>
              <label class="sr-only" for="nl-email">E-mailadres</label>
              <div class="newsletter__field">
                <input id="nl-email" type="email" name="email" placeholder="Je e-mailadres" autocomplete="email" required>
                <button class="btn btn--light" type="submit">Aanmelden</button>
              </div>
              <p class="form-msg" role="status" aria-live="polite"></p>
              <p class="newsletter__small">Door je aan te melden ga je akkoord met ons <a href="juridisch.html#privacy">privacybeleid</a>.</p>
            </form>
          </div>
        </div>
      </section>`;
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    const els = $$('.reveal, .reveal-stagger');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Accordion ---------- */
  function initAccordions(root = document) {
    $$('.accordion__btn', root).forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        panel.classList.toggle('is-open', !open);
      });
    });
  }

  /* ---------- Structured data ---------- */
  function addJsonLd(obj) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }

  /* ---------- Global error handling ---------- */
  window.addEventListener('error', (e) => { console.error('[SIDEQUEST]', e.error || e.message); });
  window.addEventListener('unhandledrejection', (e) => { console.error('[SIDEQUEST]', e.reason); });
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.fallback) { t.dataset.fallback = '1'; t.style.visibility = 'hidden'; t.closest('.card__media, .gallery__main, .line-item__img')?.classList.add('skeleton'); }
  }, true);

  window.AN = { hydrateIcons: (r) => hydrateIcons(r), C, ICONS, $, $$, fmt, esc, param, img, getProduct, getCategory, priceFor, inStock, maxQty, stars, ratingHtml, Cart, toast, openPanel, closePanel, productCard, addToCartFeedback, searchProducts, newsletterSection, bindLineControls, qtyControl, freeShipHtml, initReveal, initAccordions, addJsonLd, storage };

  function hydrateIcons(root = document) {
    $$('[data-icon]', root).forEach((el) => { const svg = ICONS[el.dataset.icon]; if (svg) el.outerHTML = svg; });
    $$('[data-stars]', root).forEach((el) => { el.outerHTML = stars(Number(el.dataset.stars)); });
  }

  function boot() {
    hydrateIcons();
    renderHeader();
    if ($('#cart-drawer')) bindLineControls($('#cart-drawer'));
    renderFooter();
    $$('[data-newsletter]').forEach((el) => (el.outerHTML = newsletterSection()));
    bindNewsletter();
    $$('[data-email]').forEach((el) => { el.textContent = C.email; if (el.tagName === 'A') el.href = 'mailto:' + C.email; });
    $$('[data-phone]').forEach((el) => { el.textContent = C.phone; if (el.tagName === 'A') el.href = 'tel:' + C.phoneHref; });
    $$('[data-address]').forEach((el) => { el.textContent = `${C.address.street}, ${C.address.postal} ${C.address.city}`; });
    $$('[data-hours]').forEach((el) => { el.textContent = C.hours; });
    $$('[data-email-card]').forEach((el) => { el.href = 'mailto:' + C.email; });
    $$('[data-phone-card]').forEach((el) => { el.href = 'tel:' + C.phoneHref; });
    $$('[data-store-name]').forEach((el) => { el.textContent = C.name; });
    const short = (n) => (Number.isInteger(n) ? `€${n}` : fmt(n));
    $$('[data-free-from]').forEach((el) => { el.textContent = short(C.shipping.freeFrom); });
    $$('[data-ship]').forEach((el) => { const m = C.shipping.methods.find((x) => x.id === el.dataset.ship); if (m) el.textContent = fmt(m.price); });
    document.dispatchEvent(new CustomEvent('app:ready'));
    hydrateIcons();
    initReveal();
    initAccordions();
  }
  if (document.readyState === 'complete') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
