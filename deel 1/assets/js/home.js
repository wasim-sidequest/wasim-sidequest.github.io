document.addEventListener('app:ready', () => {
  const { $, PRODUCTS = window.PRODUCTS, productCard, esc, img, stars } = window.AN;
  const cats = $('#home-categories');
  cats.innerHTML = window.CATEGORIES.map((c) => {
    const n = PRODUCTS.filter((p) => p.category === c.id).length;
    return `<a class="cat-tile" href="shop.html?categorie=${c.id}"><img src="${`assets/img/site/${c.image}.jpg`}" alt="" width="480" height="600" loading="lazy"><span class="cat-tile__label"><strong>${esc(c.name)}</strong><span>${n} items</span></span></a>`;
  }).join('');
  $('#home-featured').innerHTML = PRODUCTS.filter((p) => p.featured).slice(0, 8).map((p) => productCard(p)).join('');
  $('#home-bestsellers').innerHTML = PRODUCTS.filter((p) => p.bestseller).sort((a, b) => b.reviews - a.reviews).slice(0, 4).map((p) => productCard(p)).join('');
  $('#home-testimonials').innerHTML = window.TESTIMONIALS.map((t) => `
    <figure class="testimonial" style="margin:0">
      ${stars(t.rating)}
      <blockquote>“${esc(t.text)}”</blockquote>
      <footer><span class="avatar" aria-hidden="true">${esc(t.name.split(' ').map((w) => w[0]).slice(0, 2).join(''))}</span><div><strong>${esc(t.name)}</strong><span>${esc(t.place)} · <span class="verified">Voorbeeldreview</span></span></div></footer>
    </figure>`).join('');
  window.AN.addJsonLd({ '@context': 'https://schema.org', '@type': 'Organization', name: window.AN.C.name, url: window.AN.C.url, email: window.AN.C.email, telephone: window.AN.C.phone, sameAs: Object.values(window.AN.C.social) });
});
