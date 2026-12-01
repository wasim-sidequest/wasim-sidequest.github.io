document.addEventListener('app:ready', () => {
  const { $, $$, productCard, esc, param, getCategory, searchProducts, ICONS } = window.AN;
  const PRODUCTS = window.PRODUCTS, CATS = window.CATEGORIES;
  const state = {
    cat: CATS.some((c) => c.id === param('categorie')) ? param('categorie') : 'alle',
    q: param('q') || '',
    sort: param('sort') || 'aanbevolen',
    min: '', max: '', sale: false, rating: false, isNew: false
  };
  const grid = $('#shop-grid'), count = $('#result-count');
  const search = $('#shop-search'), sort = $('#shop-sort');
  search.value = state.q;
  if ([...sort.options].some((o) => o.value === state.sort)) sort.value = state.sort; else state.sort = 'aanbevolen';

  const countFor = (id) => (id === 'alle' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === id).length);
  const allCats = [{ id: 'alle', name: 'Alles' }, ...CATS];
  $('#cat-chips').innerHTML = allCats.map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false">${esc(c.name)} <span class="chip__count">${countFor(c.id)}</span></button>`).join('');
  $('#filter-cats').innerHTML = allCats.map((c) => `<label class="check"><input type="radio" name="cat" value="${c.id}"> ${esc(c.name)} <span class="count">${countFor(c.id)}</span></label>`).join('');

  function apply() {
    let list = state.q ? searchProducts(state.q) : PRODUCTS.slice();
    if (state.cat !== 'alle') list = list.filter((p) => p.category === state.cat);
    const min = parseFloat(state.min), max = parseFloat(state.max);
    if (Number.isFinite(min)) list = list.filter((p) => p.price >= min);
    if (Number.isFinite(max)) list = list.filter((p) => p.price <= max);
    if (state.sale) list = list.filter((p) => p.compareAt > p.price);
    if (state.rating) list = list.filter((p) => p.rating >= 4.8);
    if (state.isNew) list = list.filter((p) => p.badge === 'Nieuw');
    const sorters = {
      populair: (a, b) => b.reviews - a.reviews,
      'prijs-laag': (a, b) => a.price - b.price,
      'prijs-hoog': (a, b) => b.price - a.price,
      beoordeling: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      naam: (a, b) => a.name.localeCompare(b.name, 'nl')
    };
    if (sorters[state.sort]) list.sort(sorters[state.sort]);

    const cat = getCategory(state.cat);
    $('#shop-title').textContent = state.q ? `Zoekresultaten voor “${state.q}”` : cat ? cat.name : 'Alle producten';
    $('#shop-lead').textContent = cat ? cat.description : 'Alle streetwear, tech en room-setup gear op één plek. Filter, zoek en vind je next favorite.';
    $('#shop-crumbs').innerHTML = `<li><a href="index.html">Home</a></li>${cat ? `<li><a href="shop.html">Shop</a></li><li aria-current="page">${esc(cat.name)}</li>` : '<li aria-current="page">Shop</li>'}`;
    document.title = `${cat ? cat.name : state.q ? 'Zoeken' : 'Shop alle producten'} — ${window.AN.C.name}`;

    $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
    $$('input[name="cat"]').forEach((r) => (r.checked = r.value === state.cat));
    count.textContent = `${list.length} ${list.length === 1 ? 'product' : 'producten'}`;
    grid.innerHTML = list.length
      ? list.map((p, i) => productCard(p, { eager: i < 3 })).join('')
      : `<div class="empty-state" style="grid-column:1/-1">${ICONS.search}<h2>Geen producten gevonden</h2><p class="muted">Probeer een andere zoekterm of wis de filters.</p><button class="btn btn--outline" type="button" data-reset>Wis alle filters</button></div>`;

    const url = new URL(location.href);
    url.search = '';
    if (state.cat !== 'alle') url.searchParams.set('categorie', state.cat);
    if (state.q) url.searchParams.set('q', state.q);
    if (state.sort !== 'aanbevolen') url.searchParams.set('sort', state.sort);
    try { history.replaceState(null, '', url); } catch (e) { /* file:// in sommige browsers */ }
  }

  function reset() {
    Object.assign(state, { cat: 'alle', q: '', sort: 'aanbevolen', min: '', max: '', sale: false, rating: false, isNew: false });
    search.value = ''; sort.value = 'aanbevolen'; $('#price-min').value = ''; $('#price-max').value = '';
    ['filter-sale', 'filter-rating', 'filter-new'].forEach((id) => ($('#' + id).checked = false));
    apply();
  }

  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-cat]');
    if (chip) { state.cat = chip.dataset.cat; apply(); }
    if (e.target.closest('[data-reset]') || e.target.closest('#filters-reset')) reset();
  });
  $('#filter-cats').addEventListener('change', (e) => { state.cat = e.target.value; apply(); });
  let t;
  search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = search.value.trim(); apply(); }, 180); });
  sort.addEventListener('change', () => { state.sort = sort.value; apply(); });
  $('#price-min').addEventListener('input', (e) => { state.min = e.target.value; apply(); });
  $('#price-max').addEventListener('input', (e) => { state.max = e.target.value; apply(); });
  $('#filter-sale').addEventListener('change', (e) => { state.sale = e.target.checked; apply(); });
  $('#filter-rating').addEventListener('change', (e) => { state.rating = e.target.checked; apply(); });
  $('#filter-new').addEventListener('change', (e) => { state.isNew = e.target.checked; apply(); });
  const filters = $('#shop-filters');
  const mq = window.matchMedia('(max-width: 960px)');
  const syncInert = () => { if (mq.matches && !filters.classList.contains('is-open')) filters.setAttribute('inert', ''); else filters.removeAttribute('inert'); };
  mq.addEventListener ? mq.addEventListener('change', syncInert) : mq.addListener(syncInert);
  new MutationObserver(syncInert).observe(filters, { attributes: true, attributeFilter: ['class'] });
  syncInert();
  apply();
});
