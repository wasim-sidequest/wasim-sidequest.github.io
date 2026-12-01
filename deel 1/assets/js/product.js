document.addEventListener('app:ready', () => {
  const { $, $$, esc, fmt, img, param, getProduct, getCategory, priceFor, inStock, maxQty, ratingHtml, stars, productCard, addToCartFeedback, ICONS, C } = window.AN;
  const prodRef = getProduct(param('id'));
  const soldOut = !inStock(prodRef);
  const max = Math.max(1, maxQty(prodRef));
  const root = $('#pdp-root');
  const prod = getProduct(param('id'));

  if (!prod) {
    root.innerHTML = `<div class="empty-state" style="margin:48px 0">${ICONS.search}<h1 style="font-size:2.4rem">Product niet gevonden</h1><p class="muted">Dit product bestaat niet (meer) of de link is onjuist.</p><a class="btn" href="shop.html">Naar de shop</a></div>`;
    ['reviews', 'related-title'].forEach((id) => { const el = document.getElementById(id); el && el.closest('section').remove(); });
    document.title = `Product niet gevonden — ${C.name}`;
    return;
  }

  const cat = getCategory(prod.category);
  let option = prod.options ? prod.options.values[0] : null;
  let qty = 1;
  let index = 0;
  const sale = prod.compareAt && prod.compareAt > prod.price;

  document.title = `${prod.name} — ${C.name}`;
  const meta = document.querySelector('meta[name="description"]');
  meta && meta.setAttribute('content', prod.short);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', prod.name);
  document.querySelector('meta[property="og:image"]')?.setAttribute('content', img(prod.images[0]));
  $('#pdp-crumbs').innerHTML += `<li><a href="shop.html?categorie=${cat.id}">${esc(cat.name)}</a></li><li aria-current="page">${esc(prod.name)}</li>`;

  const priceHtml = () => {
    const unit = priceFor(prod, option);
    return `<span class="price${sale ? ' price--sale' : ''}">${fmt(unit)}${sale && unit === prod.price ? `<s aria-label="Oude prijs">${fmt(prod.compareAt)}</s> <span class="badge badge--accent">Bespaar ${fmt(prod.compareAt - prod.price)}</span>` : ''}</span>`;
  };

  root.innerHTML = `
    <div class="pdp">
      <div class="gallery" aria-roledescription="carrousel" aria-label="Productafbeeldingen">
        <div class="gallery__thumbs" role="tablist" aria-label="Kies afbeelding">
          ${prod.images.map((im, i) => `<button class="gallery__thumb" type="button" role="tab" data-index="${i}" aria-current="${i === 0}" aria-label="Afbeelding ${i + 1} van ${prod.images.length}"><img src="${img(im, 'sm')}" alt="" width="84" height="105"></button>`).join('')}
        </div>
        <div class="gallery__main" id="gallery-main">
          <img id="gallery-img" src="${img(prod.images[0])}" alt="${esc(prod.name)} — afbeelding 1" width="900" height="1125" fetchpriority="high">
          ${prod.images.length > 1 ? `<button class="gallery__nav gallery__nav--prev" type="button" data-step="-1" aria-label="Vorige afbeelding">${ICONS.arrowLeft}</button><button class="gallery__nav gallery__nav--next" type="button" data-step="1" aria-label="Volgende afbeelding">${ICONS.arrow}</button>
          <div class="gallery__dots">${prod.images.map((_, i) => `<button type="button" data-index="${i}" aria-current="${i === 0}" aria-label="Afbeelding ${i + 1}"></button>`).join('')}</div>` : ''}
        </div>
      </div>
      <div class="pdp__info">
        <span class="eyebrow">${esc(cat.name)}</span>
        <h1 class="pdp__title">${esc(prod.name)}</h1>
        <div class="pdp__meta">${ratingHtml(prod)}<a href="#reviews" class="muted" style="font-size:.8125rem;text-decoration:underline">Lees reviews</a>${prod.badge ? `<span class="badge badge--dark">${esc(prod.badge)}</span>` : ''}</div>
        <div class="pdp__price" id="pdp-price">${priceHtml()}</div>
        <p class="pdp__tax">Inclusief btw · ${prod.price >= C.shipping.freeFrom ? 'Gratis verzending' : `Gratis verzending vanaf ${fmt(C.shipping.freeFrom)}`}</p>
        <p class="pdp__short">${esc(prod.short)}</p>
        ${prod.options ? `<div class="option-group"><div class="option-label" id="opt-label">${esc(prod.options.label)} <span id="opt-current">${esc(option)}</span></div>
          <div class="options" role="radiogroup" aria-labelledby="opt-label">${prod.options.values.map((v, i) => `<button type="button" class="option" role="radio" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-option="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>` : ''}
        <div class="option-label">Aantal</div>
        <div class="buy-row">
          <div class="qty" id="pdp-qty">
            <button type="button" data-q="-1" aria-label="Eén minder" disabled>${ICONS.minus}</button>
            <input type="number" id="qty-input" inputmode="numeric" min="1" max="${max}" value="1" aria-label="Aantal"${soldOut ? ' disabled' : ''}>
            <button type="button" data-q="1" aria-label="Eén meer">${ICONS.plus}</button>
          </div>
          <button class="btn" type="button" id="add-btn"${soldOut ? ' disabled' : ''}>${soldOut ? 'Uitverkocht' : `${ICONS.bag} In winkelwagen`}</button>
        </div>
        <p class="stock${soldOut ? ' stock--out' : prod.stock < 10 ? ' stock--low' : ''}">${soldOut ? 'Uitverkocht — binnenkort weer op voorraad' : prod.stock < 10 ? `Bijna uitverkocht — nog ${prod.stock} op voorraad` : 'Op voorraad — vandaag besteld, morgen in huis'}</p>
        <ul class="pdp-usps">
          <li>${ICONS.truck}<span><strong>Snelle levering</strong>1–3 werkdagen</span></li>
          <li>${ICONS.return}<span><strong>30 dagen bedenktijd</strong>Gratis retour aanmelden</span></li>
          <li>${ICONS.lock}<span><strong>Veilig betalen</strong>iDEAL, creditcard, PayPal</span></li>
          <li>${ICONS.gift}<span><strong>Mooi verpakt</strong>In onze signature giftbox</span></li>
        </ul>
        <div class="accordion">
          ${[['Beschrijving', `<p>${esc(prod.description)}</p>`, true], ['Details & materialen', `<ul>${prod.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`], ['Verzending & retour', `<p>Standaard verzending ${fmt(C.shipping.methods[0].price)}, gratis vanaf ${fmt(C.shipping.freeFrom)}. Express ${fmt(C.shipping.methods[1].price)}. Je hebt 30 dagen bedenktijd. <a href="service.html#verzending" style="text-decoration:underline">Meer informatie</a></p>`]]
            .map(([t, c, open], i) => `<div class="accordion__item"><button class="accordion__btn" type="button" aria-expanded="${!!open}" aria-controls="acc-${i}">${esc(t)} ${ICONS.plus}</button><div class="accordion__panel${open ? ' is-open' : ''}" id="acc-${i}"><div><div class="accordion__content">${c}</div></div></div></div>`).join('')}
        </div>
      </div>
    </div>`;
  window.AN.initAccordions(root);

  // Gallery
  const main = $('#gallery-main'), mainImg = $('#gallery-img');
  prod.images.slice(1).forEach((im) => { const i = new Image(); i.src = img(im); });
  function show(i) {
    index = (i + prod.images.length) % prod.images.length;
    mainImg.style.opacity = '0';
    setTimeout(() => { mainImg.src = img(prod.images[index]); mainImg.alt = `${prod.name} — afbeelding ${index + 1}`; mainImg.style.opacity = '1'; }, 160);
    $$('.gallery__thumb, .gallery__dots button').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.index) === index)));
    main.classList.remove('is-zoomed');
  }
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-index]'); if (t) return show(Number(t.dataset.index));
    const s = e.target.closest('[data-step]'); if (s) return show(index + Number(s.dataset.step));
  });
  main.addEventListener('click', (e) => {
    if (e.target.closest('button') || window.matchMedia('(max-width:960px)').matches) return;
    main.classList.toggle('is-zoomed');
  });
  main.addEventListener('mousemove', (e) => {
    if (!main.classList.contains('is-zoomed')) return;
    const r = main.getBoundingClientRect();
    mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  main.addEventListener('mouseleave', () => main.classList.remove('is-zoomed'));
  let sx = null;
  main.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
  main.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1)); sx = null; });
  $('.gallery').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(index + 1); if (e.key === 'ArrowLeft') show(index - 1); });

  // Options (radiogroup with arrow keys)
  const opts = $$('.option', root);
  function setOption(btn) {
    option = btn.dataset.option;
    opts.forEach((o) => { o.setAttribute('aria-checked', String(o === btn)); o.tabIndex = o === btn ? 0 : -1; });
    $('#opt-current').textContent = option;
    $('#pdp-price').innerHTML = priceHtml();
    renderSticky();
  }
  opts.forEach((o, i) => {
    o.addEventListener('click', () => setOption(o));
    o.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const n = opts[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length];
      n.focus(); setOption(n);
    });
  });

  // Quantity
  const qInput = $('#qty-input');
  function setQty(v) {
    qty = Math.max(1, Math.min(max, Math.floor(Number(v)) || 1));
    qInput.value = qty;
    $('[data-q="-1"]').disabled = soldOut || qty <= 1;
    $('[data-q="1"]').disabled = soldOut || qty >= max;
  }
  $('#pdp-qty').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) setQty(qty + Number(b.dataset.q)); });
  qInput.addEventListener('change', () => setQty(qInput.value));

  function add(btn) {
    if (soldOut) return;
    try {
      addToCartFeedback(prod, qty, option);
      const html = btn.innerHTML;
      btn.classList.add('is-added');
      btn.innerHTML = `${ICONS.check} Toegevoegd`;
      setTimeout(() => { btn.classList.remove('is-added'); btn.innerHTML = html; }, 1600);
      setQty(1);
    } catch (err) { if (err.message === 'Maximale voorraad bereikt') window.AN.toast('Je hebt alle beschikbare voorraad al in je winkelwagen', 'info'); else { console.error(err); window.AN.toast('Toevoegen is niet gelukt. Probeer het opnieuw.', 'info'); } }
  }
  $('#add-btn').addEventListener('click', (e) => add(e.currentTarget));

  // Sticky mobile buy bar
  const sticky = $('#sticky-buy');
  function renderSticky() {
    sticky.innerHTML = `<img src="${img(prod.images[0], 'sm')}" alt="" width="44" height="55"><div class="sticky-buy__info"><strong>${esc(prod.name)}</strong>${fmt(priceFor(prod, option))}${option ? ` · ${esc(option)}` : ''}</div><button class="btn btn--sm" type="button" id="sticky-add"${soldOut ? ' disabled' : ''}>${soldOut ? 'Uitverkocht' : 'In winkelwagen'}</button>`;
    $('#sticky-add').addEventListener('click', (e) => add(e.currentTarget));
  }
  renderSticky();
  const io = new IntersectionObserver(([en]) => {
    const vis = !en.isIntersecting && en.boundingClientRect.top < 0;
    sticky.classList.toggle('is-visible', vis);
    sticky.setAttribute('aria-hidden', String(!vis));
    vis ? sticky.removeAttribute('inert') : sticky.setAttribute('inert', '');
  });
  io.observe($('#add-btn'));

  // Reviews (demo)
  $('#pdp-review-summary').innerHTML = `<strong>${String(prod.rating).replace('.', ',')}</strong><div>${stars(prod.rating)}<br>${prod.reviews} beoordelingen</div>`;
  $('#pdp-reviews').innerHTML = window.PRODUCT_REVIEWS.map((r) => `
    <article class="review"><div class="review__head">${stars(r.rating)}<span class="verified" style="font-size:.75rem">${ICONS.check} Voorbeeldreview</span></div>
    <h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><span class="review__author">${esc(r.name)}</span></article>`).join('');

  // Related
  const related = window.PRODUCTS.filter((p) => p.id !== prod.id && p.category === prod.category)
    .concat(window.PRODUCTS.filter((p) => p.id !== prod.id && p.category !== prod.category && p.bestseller))
    .slice(0, 4);
  $('#related').innerHTML = related.map((p) => productCard(p)).join('');

  window.AN.addJsonLd({
    '@context': 'https://schema.org', '@type': 'Product', name: prod.name, description: prod.description,
    image: prod.images.map((i) => `${C.url}/${img(i)}`), sku: prod.id, brand: { '@type': 'Brand', name: C.name }, category: cat.name,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: prod.rating, reviewCount: prod.reviews },
    offers: { '@type': 'Offer', priceCurrency: C.currency, price: prod.price.toFixed(2), availability: soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', url: `${C.url}/product.html?id=${prod.id}` }
  });
});
