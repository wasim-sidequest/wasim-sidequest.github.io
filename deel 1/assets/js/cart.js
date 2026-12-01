document.addEventListener('app:ready', () => {
  const { $, esc, fmt, img, Cart, getCategory, qtyControl, freeShipHtml, bindLineControls, productCard, ICONS, C } = window.AN;
  const root = $('#cart-root');
  bindLineControls(root);

  function render() {
    const lines = Cart.lines();
    if (!lines.length) {
      root.innerHTML = `<div class="empty-state">${ICONS.bag}<h2>Je winkelwagen is leeg</h2><p class="muted">Nog niets gevonden? Laat je inspireren door onze bestsellers.</p><a class="btn" href="shop.html">Ontdek de collectie</a></div>`;
      renderRecs([]);
      return;
    }
    const sub = Cart.subtotal();
    const ship = Cart.shippingFor('standaard', sub);
    root.innerHTML = `
      <div class="cart-layout">
        <div>
          <div class="cart-table__head"><span>Product</span><span>Aantal</span><span style="text-align:right">Totaal</span></div>
          ${lines.map((l) => `
            <div class="cart-row" data-item="${esc(l.id)}" data-option="${esc(l.option || '')}">
              <div class="cart-row__product">
                <a class="line-item__img" href="product.html?id=${l.id}"><img src="${img(l.product.images[0], 'sm')}" alt="${esc(l.product.name)}" width="96" height="120" loading="lazy"></a>
                <div>
                  <a class="line-item__name" href="product.html?id=${l.id}">${esc(l.product.name)}</a>
                  <div class="line-item__variant">${l.option ? `${esc(l.product.options.label)}: ${esc(l.option)} · ` : ''}${fmt(l.unit)}</div>
                  <button type="button" class="line-item__remove" data-remove>Verwijderen</button>
                </div>
              </div>
              <div class="cart-row__qty">${qtyControl(l, 'md')}</div>
              <div class="cart-row__total">${fmt(l.total)}</div>
            </div>`).join('')}
          <div style="display:flex;justify-content:space-between;gap:12px;margin-top:24px;flex-wrap:wrap">
            <a class="link-arrow" href="shop.html">${ICONS.arrowLeft} Verder winkelen</a>
            <button type="button" class="line-item__remove" id="clear-cart">Winkelwagen legen</button>
          </div>
        </div>
        <aside class="summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Overzicht</h2>
          ${freeShipHtml(sub)}
          <div class="totals" style="margin-top:16px">
            <div class="totals__row"><span>Subtotaal (${Cart.count()} ${Cart.count() === 1 ? 'artikel' : 'artikelen'})</span><span>${fmt(sub)}</span></div>
            <div class="totals__row"><span>Verzending</span><span>${ship === 0 ? 'Gratis' : fmt(ship)}</span></div>
            <div class="totals__row totals__row--total"><span>Totaal<small>Inclusief btw</small></span><span>${fmt(sub + ship)}</span></div>
          </div>
          <a class="btn btn--block" href="checkout.html">${ICONS.lock} Verder naar afrekenen</a>
          <ul class="summary__trust">
            <li>${ICONS.shield} Veilige, versleutelde checkout</li>
            <li>${ICONS.return} 30 dagen bedenktijd</li>
            <li>${ICONS.truck} Gratis verzending vanaf ${fmt(C.shipping.freeFrom)}</li>
          </ul>
          <div class="payments" style="margin-top:18px">${['iDEAL', 'VISA', 'Mastercard', 'PayPal', 'Bancontact'].map((x) => `<span class="pay-badge">${x}</span>`).join('')}</div>
        </aside>
      </div>`;
    $('#clear-cart').addEventListener('click', () => { if (confirm('Weet je zeker dat je je winkelwagen wilt legen?')) Cart.clear(); });
    renderRecs(lines.map((l) => l.id));
  }
  function renderRecs(exclude) {
    const recs = window.PRODUCTS.filter((p) => !exclude.includes(p.id) && p.bestseller).slice(0, 4);
    $('#cart-recs').innerHTML = recs.map((p) => productCard(p)).join('');
    $('#cart-upsell').hidden = !recs.length;
  }
  render();
  document.addEventListener('cart:change', render);
});
