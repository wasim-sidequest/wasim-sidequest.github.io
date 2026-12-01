/* Past wijzigingen uit het beheer (admin.html) toe, die in deze browser zijn opgeslagen. */
(() => {
  try {
    const raw = localStorage.getItem('sq-store-data-v1');
    if (raw) {
      const d = JSON.parse(raw);
      if (d.config && typeof d.config === 'object') window.STORE_CONFIG = d.config;
      if (Array.isArray(d.categories) && d.categories.length) window.CATEGORIES = d.categories;
      if (Array.isArray(d.products)) window.PRODUCTS = d.products.filter((p) => p && p.id && Array.isArray(p.images) && p.images.length);
    }
    const imgs = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('sq-img:')) { try { imgs[k.slice(7)] = JSON.parse(localStorage.getItem(k)); } catch (e) { /* kapotte foto overslaan */ } }
    }
    window.SQ_IMAGES = imgs;
  } catch (e) {
    window.SQ_IMAGES = window.SQ_IMAGES || {};
  }
})();
