document.addEventListener('app:ready', () => {
  const { $, $$, esc, C, ICONS } = window.AN;
  const form = $('#contact-form'), alertBox = $('#contact-alert');
  const rules = {
    name: (v) => v.length >= 2 || 'Vul je naam in',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Vul een geldig e-mailadres in',
    subject: (v) => !!v || 'Kies een onderwerp',
    message: (v) => v.length >= 10 || 'Je bericht moet minimaal 10 tekens bevatten'
  };
  function check(el) {
    const rule = rules[el.name]; if (!rule) return true;
    const r = rule(el.value.trim());
    const field = el.closest('.field');
    const msg = r === true ? '' : r;
    field.classList.toggle('has-error', !!msg);
    const err = field.querySelector('.field__error'); err.textContent = msg; err.id = el.id + '-err';
    msg ? (el.setAttribute('aria-invalid', 'true'), el.setAttribute('aria-describedby', err.id)) : el.removeAttribute('aria-invalid');
    return !msg;
  }
  $$('input, select, textarea', form).forEach((el) => el.addEventListener('blur', () => { if (el.value || el.closest('.has-error')) check(el); }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.innerHTML = '';
    let first = null;
    $$('input[name], select, textarea', form).forEach((el) => { if (!check(el) && !first) first = el; });
    const consent = $('#c-consent');
    $('#c-consent-error').textContent = consent.checked ? '' : 'Geef toestemming om je bericht te kunnen versturen';
    if (!consent.checked && !first) first = consent;
    if (first) { first.focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    const btn = form.querySelector('button[type="submit"]');
    btn.classList.add('is-loading');
    try {
      if (C.forms.contactEndpoint) {
        const res = await fetch(C.forms.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        alertBox.innerHTML = `<div class="alert alert--success" role="status">${ICONS.checkCircle}<div><strong>Bedankt, ${esc(data.name.split(' ')[0])}!</strong>Je bericht is verstuurd. We reageren binnen 24 uur op werkdagen.</div></div>`;
      } else {
        const body = `Naam: ${data.name}\nE-mail: ${data.email}\n${data.order ? `Ordernummer: ${data.order}\n` : ''}\n${data.message}`;
        window.location.href = `mailto:${C.email}?subject=${encodeURIComponent(data.subject + (data.order ? ' – ' + data.order : ''))}&body=${encodeURIComponent(body)}`;
        alertBox.innerHTML = `<div class="alert alert--success" role="status">${ICONS.mail}<div><strong>Je e-mailprogramma wordt geopend</strong>Je bericht staat klaar om te versturen naar ${esc(C.email)}. Opent er niets? Mail ons dan rechtstreeks via <a href="mailto:${esc(C.email)}" style="text-decoration:underline">${esc(C.email)}</a>.</div></div>`;
      }
      form.reset();
      $$('.has-error', form).forEach((f) => f.classList.remove('has-error'));
    } catch (err) {
      console.error(err);
      alertBox.innerHTML = `<div class="alert alert--error" role="alert">${ICONS.info}<div><strong>Versturen is niet gelukt</strong>Probeer het later opnieuw of mail ons via <a href="mailto:${esc(C.email)}" style="text-decoration:underline">${esc(C.email)}</a>.</div></div>`;
    } finally { btn.classList.remove('is-loading'); }
    alertBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
});
