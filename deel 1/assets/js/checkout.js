/**
 * Checkout. Betalingen lopen via PaymentService: koppel Stripe of Mollie door in config.js
 * payment.provider en payment.createPaymentUrl in te vullen. Dat endpoint (op je eigen server)
 * maakt met je geheime sleutel een betaling aan en geeft { checkoutUrl } terug; de klant wordt
 * daarheen doorgestuurd. Zonder provider wordt er NOOIT een betaling of bestelling gesimuleerd.
 */
document.addEventListener('app:ready', () => {
  const { $, $$, esc, fmt, img, Cart, ICONS, C, openPanel, storage } = window.AN;
  const root = $('#checkout-root');
  const DRAFT_KEY = 'sidequest-checkout-draft';

  const PaymentService = {
    isConfigured: () => Boolean(C.payment.provider && C.payment.createPaymentUrl),
    async createPayment(order) {
      const res = await fetch(C.payment.createPaymentUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ provider: C.payment.provider, order })
      });
      if (!res.ok) throw new Error(`Betaalserver gaf status ${res.status}`);
      const data = await res.json();
      if (!data.checkoutUrl) throw new Error('Geen checkoutUrl ontvangen van de betaalserver');
      return data;
    }
  };

  if (!Cart.items.length) {
    root.innerHTML = `<div class="empty-state" style="margin:64px 0">${ICONS.bag}<h1 style="font-size:2.4rem">Je winkelwagen is leeg</h1><p class="muted">Voeg eerst producten toe voordat je gaat afrekenen.</p><a class="btn" href="shop.html">Naar de shop</a></div>`;
    return;
  }

  const draft = (() => { try { return JSON.parse(storage.get(DRAFT_KEY) || '{}'); } catch (e) { return {}; } })();
  const f = (name, label, opts = {}) => `<div class="field${opts.full ? ' full' : ''}"><label for="f-${name}">${label}${opts.optional ? ' <span class="opt">(optioneel)</span>' : ''}</label><input id="f-${name}" name="${name}" type="${opts.type || 'text'}" ${opts.auto ? `autocomplete="${opts.auto}"` : ''} ${opts.optional ? '' : 'required'} ${opts.pattern ? `data-pattern="${opts.pattern}"` : ''} ${opts.mode ? `inputmode="${opts.mode}"` : ''} placeholder="${opts.ph || ''}" value="${esc(draft[name] || '')}"><span class="field__error"></span></div>`;

  root.innerHTML = `
    <div class="checkout-layout">
      <form id="checkout-form" novalidate>
        ${PaymentService.isConfigured() ? '' : `<div class="alert alert--info" role="note">${ICONS.info}<div><strong>Demo-modus: nog geen betaalprovider gekoppeld</strong>Je kunt de checkout volledig doorlopen, maar er wordt geen betaling uitgevoerd en geen bestelling geplaatst. Koppel Stripe of Mollie in <code>assets/js/config.js</code>.</div></div>`}
        <section class="checkout-section" aria-labelledby="s1">
          <h2 class="checkout-section__title" id="s1"><span>1</span>Contactgegevens</h2>
          <div class="form-grid">
            ${f('email', 'E-mailadres', { type: 'email', auto: 'email', full: true, ph: 'naam@voorbeeld.nl' })}
            ${f('phone', 'Telefoonnummer', { type: 'tel', auto: 'tel', optional: true, full: true, ph: 'Voor updates over je bezorging' })}
            <label class="check full"><input type="checkbox" name="newsletter" ${draft.newsletter ? 'checked' : ''}> Houd me op de hoogte van nieuwe collecties en aanbiedingen</label>
          </div>
        </section>
        <section class="checkout-section" aria-labelledby="s2">
          <h2 class="checkout-section__title" id="s2"><span>2</span>Bezorgadres</h2>
          <div class="form-grid">
            ${f('firstName', 'Voornaam', { auto: 'given-name' })}
            ${f('lastName', 'Achternaam', { auto: 'family-name' })}
            ${f('company', 'Bedrijfsnaam', { auto: 'organization', optional: true, full: true })}
            ${f('street', 'Straat', { auto: 'address-line1' })}
            <div class="form-grid" style="gap:16px">${f('houseNumber', 'Huisnummer', { auto: 'address-line2', mode: 'text' })}${f('addition', 'Toevoeging', { optional: true })}</div>
            ${f('postal', 'Postcode', { auto: 'postal-code', pattern: 'postal', ph: '1234 AB' })}
            ${f('city', 'Plaats', { auto: 'address-level2' })}
            <div class="field full"><label for="f-country">Land</label><select id="f-country" name="country" autocomplete="country-name" required>${C.shipping.countries.map((c) => `<option${draft.country === c ? ' selected' : ''}>${c}</option>`).join('')}</select><span class="field__error"></span></div>
            <div class="field full"><label for="f-notes">Opmerkingen of cadeaukaartje <span class="opt">(optioneel)</span></label><textarea id="f-notes" name="notes" style="min-height:96px" placeholder="Bijvoorbeeld een persoonlijke boodschap op het kaartje">${esc(draft.notes || '')}</textarea></div>
          </div>
        </section>
        <section class="checkout-section" aria-labelledby="s3">
          <h2 class="checkout-section__title" id="s3"><span>3</span>Verzendmethode</h2>
          <div class="radio-cards" id="ship-methods">
            ${C.shipping.methods.map((m, i) => `<label class="radio-card"><input type="radio" name="shipping" value="${m.id}" ${(draft.shipping ? draft.shipping === m.id : i === 0) ? 'checked' : ''}><span class="radio-card__body"><strong>${esc(m.label)}</strong><span>${esc(m.description)}</span></span><span class="radio-card__price" data-ship-price="${m.id}"></span></label>`).join('')}
          </div>
        </section>
        <section class="checkout-section" aria-labelledby="s4">
          <h2 class="checkout-section__title" id="s4"><span>4</span>Betaalmethode</h2>
          <div class="radio-cards">
            ${C.payment.methods.map((m, i) => `<label class="radio-card"><input type="radio" name="payment" value="${m.id}" ${i === 0 ? 'checked' : ''}><span class="radio-card__body"><strong>${esc(m.label)}</strong><span>${esc(m.description)}</span></span></label>`).join('')}
          </div>
          <p class="secure-note" style="justify-content:flex-start">${ICONS.lock} Je betaalt op de beveiligde betaalpagina van onze betaalpartner. Wij slaan nooit betaalgegevens op.</p>
        </section>
        <label class="check check--terms" style="margin-bottom:6px"><input type="checkbox" name="terms" id="f-terms" required><span>Ik ga akkoord met de <a href="juridisch.html#voorwaarden" target="_blank" rel="noopener">algemene voorwaarden</a> en het <a href="juridisch.html#privacy" target="_blank" rel="noopener">privacybeleid</a>.</span></label>
        <span class="field__error" id="terms-error" style="display:block;margin-bottom:16px"></span>
        <div id="checkout-error" aria-live="assertive"></div>
        <button class="btn btn--block" type="submit" id="pay-btn" style="min-height:58px"></button>
        <p class="secure-note">${ICONS.shield} SSL-beveiligde verbinding · 30 dagen bedenktijd</p>
      </form>
      <aside class="order-summary" aria-labelledby="sum-title">
        <h2 id="sum-title">Je bestelling</h2>
        <div id="sum-items"></div>
        <div class="totals" id="sum-totals"></div>
        <a href="cart.html" class="line-item__remove" style="display:inline-block;margin-top:16px">Winkelwagen aanpassen</a>
      </aside>
    </div>`;

  const form = $('#checkout-form');
  const shippingId = () => (form.querySelector('input[name="shipping"]:checked') || {}).value || 'standaard';

  function totals() {
    const sub = Cart.subtotal();
    const ship = Cart.shippingFor(shippingId(), sub);
    return { sub, ship, total: sub + ship, vat: (sub + ship) - (sub + ship) / 1.21 };
  }
  function renderSummary() {
    const lines = Cart.lines();
    if (!lines.length) { location.href = 'cart.html'; return; }
    $('#sum-items').innerHTML = lines.map((l) => `
      <div class="summary-item"><div class="summary-item__img"><img src="${img(l.product.images[0], 'sm')}" alt="" width="64" height="80"><span class="summary-item__qty">${l.qty}</span></div>
      <div><strong>${esc(l.product.name)}</strong><span>${l.option ? esc(l.option) : ''}</span></div><span class="summary-item__price">${fmt(l.total)}</span></div>`).join('');
    const t = totals();
    $('#sum-totals').innerHTML = `
      <div class="totals__row"><span>Subtotaal</span><span>${fmt(t.sub)}</span></div>
      <div class="totals__row"><span>Verzending</span><span>${t.ship === 0 ? 'Gratis' : fmt(t.ship)}</span></div>
      <div class="totals__row totals__row--total"><span>Totaal<small>Waarvan ${fmt(t.vat)} btw (21%)</small></span><span>${fmt(t.total)}</span></div>`;
    C.shipping.methods.forEach((m) => { const el = $(`[data-ship-price="${m.id}"]`); const p = Cart.shippingFor(m.id, t.sub); el.textContent = p === 0 ? 'Gratis' : fmt(p); });
    $('#pay-btn').innerHTML = `${ICONS.lock} Doorgaan naar betalen · ${fmt(t.total)}`;
  }
  renderSummary();
  document.addEventListener('cart:change', renderSummary);
  form.addEventListener('change', (e) => { if (e.target.name === 'shipping') renderSummary(); saveDraft(); });
  form.addEventListener('input', saveDraft);

  function saveDraft() {
    const d = {};
    ['email', 'phone', 'firstName', 'lastName', 'company', 'street', 'houseNumber', 'addition', 'postal', 'city', 'country', 'notes'].forEach((k) => (d[k] = form.elements[k] ? form.elements[k].value : ''));
    d.shipping = shippingId(); d.newsletter = form.elements.newsletter.checked;
    storage.set(DRAFT_KEY, JSON.stringify(d));
  }

  const validators = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Vul een geldig e-mailadres in',
    phone: (v) => !v || /^[+()\d\s-]{8,}$/.test(v) || 'Vul een geldig telefoonnummer in',
    postal: (v, fd) => (fd.get('country') === 'Nederland' ? /^\d{4}\s?[a-zA-Z]{2}$/.test(v) || 'Vul een geldige postcode in (bijv. 1234 AB)' : /^[\dA-Za-z\s-]{4,8}$/.test(v) || 'Vul een geldige postcode in'),
    houseNumber: (v) => /^\d+/.test(v) || 'Vul een huisnummer in'
  };
  function validateField(input, fd) {
    const field = input.closest('.field'); if (!field) return true;
    const v = input.value.trim();
    let msg = '';
    if (input.required && !v) msg = 'Dit veld is verplicht';
    else if (validators[input.name]) { const r = validators[input.name](v, fd); if (r !== true) msg = r; }
    field.classList.toggle('has-error', !!msg);
    field.querySelector('.field__error').textContent = msg;
    msg ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid');
    if (msg) input.setAttribute('aria-describedby', input.id + '-err'), (field.querySelector('.field__error').id = input.id + '-err');
    return !msg;
  }
  $$('input, select', form).forEach((i) => i.addEventListener('blur', () => { if (i.value || i.closest('.has-error')) validateField(i, new FormData(form)); }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#checkout-error').innerHTML = '';
    const fd = new FormData(form);
    let firstInvalid = null;
    $$('.field input, .field select', form).forEach((i) => { if (!validateField(i, fd) && !firstInvalid) firstInvalid = i; });
    const terms = $('#f-terms');
    $('#terms-error').textContent = terms.checked ? '' : 'Ga akkoord met de algemene voorwaarden om verder te gaan';
    if (!terms.checked && !firstInvalid) firstInvalid = terms;
    if (firstInvalid) { firstInvalid.focus(); firstInvalid.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }

    const t = totals();
    const order = {
      reference: 'SQ-' + Date.now().toString(36).toUpperCase(),
      customer: Object.fromEntries(['email', 'phone', 'firstName', 'lastName', 'company'].map((k) => [k, fd.get(k) || ''])),
      shippingAddress: Object.fromEntries(['street', 'houseNumber', 'addition', 'postal', 'city', 'country'].map((k) => [k, fd.get(k) || ''])),
      notes: fd.get('notes') || '', newsletter: !!fd.get('newsletter'),
      shippingMethod: shippingId(), paymentMethod: fd.get('payment'),
      items: Cart.lines().map((l) => ({ id: l.id, name: l.product.name, option: l.option, quantity: l.qty, unitPrice: l.unit })),
      amounts: { subtotal: +t.sub.toFixed(2), shipping: +t.ship.toFixed(2), total: +t.total.toFixed(2), currency: C.currency }
    };

    if (!PaymentService.isConfigured()) { showNotConfigured(order); return; }
    const btn = $('#pay-btn');
    btn.classList.add('is-loading'); btn.textContent = 'Je wordt doorgestuurd…';
    try {
      const { checkoutUrl } = await PaymentService.createPayment(order);
      window.location.href = checkoutUrl; // Cart wordt pas geleegd op je bedankpagina na bevestiging (webhook) van de provider.
    } catch (err) {
      console.error(err);
      $('#checkout-error').innerHTML = `<div class="alert alert--error" role="alert">${ICONS.info}<div><strong>Betalen is op dit moment niet gelukt</strong>Er is niets afgeschreven. Probeer het opnieuw of neem contact op via ${esc(C.email)}.</div></div>`;
      renderSummary(); btn.classList.remove('is-loading');
    }
  });

  function showNotConfigured(order) {
    const m = (C.payment.methods.find((x) => x.id === order.paymentMethod) || {}).label || '';
    $('#payment-modal-body').innerHTML = `
      <button class="icon-btn modal__close" type="button" data-close aria-label="Sluiten">${ICONS.close}</button>
      <span class="eyebrow">Demo-modus</span>
      <h2 id="payment-modal-title">Betaling niet gestart</h2>
      <p class="muted">Je gegevens zijn correct ingevuld en je bestelling (${fmt(order.amounts.total)}, ${esc(m)}) is klaar om af te rekenen. Er is echter <strong>nog geen betaalprovider gekoppeld</strong>, dus er is <strong>geen betaling uitgevoerd en geen bestelling geplaatst</strong>.</p>
      <div class="alert alert--info">${ICONS.info}<div><strong>Voor de winkeleigenaar</strong>Vul in <code>assets/js/config.js</code> bij <code>payment</code> je provider (Stripe of Mollie) en je server-endpoint in. Zie README.md voor de stappen.</div></div>
      <div class="modal__actions"><button class="btn" type="button" data-close>Terug naar checkout</button><a class="btn btn--outline" href="shop.html">Verder winkelen</a></div>`;
    openPanel($('#payment-modal'), { overlay: false });
  }
});
