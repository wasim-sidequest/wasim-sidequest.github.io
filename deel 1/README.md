# SIDEQUEST — premium webshop (statisch, zonder build-stap)

Open `index.html` in je browser (dubbelklikken), of zet de map op een willekeurige webhost
(Netlify, Vercel, GitHub Pages, eigen server). Er zijn geen dependencies of build-stappen nodig.

## Mappenstructuur
| Pad | Inhoud |
| --- | --- |
| `*.html` | Pagina's: home, shop, product, winkelwagen, checkout, over ons, contact, klantenservice, juridisch, 404 |
| `assets/css/styles.css` | Volledig design system (kleuren, typografie, componenten) |
| `assets/js/config.js` | **Winkelgegevens**: naam, e-mail, telefoon, adres, KvK, verzendkosten, socials, betaal- en formulier-instellingen |
| `assets/js/products.js` | **Producten, categorieën en (demo-)reviews** |
| `assets/js/app.js` | Gedeelde logica: header, footer, winkelwagen, zoeken, meldingen |
| `assets/js/*.js` | Pagina-specifieke logica (shop, product, cart, checkout, contact, home) |
| `assets/img/` | Product- en sfeerbeelden (lokaal, geoptimaliseerd) |

## Aanpassen
- **Winkelgegevens**: pas `assets/js/config.js` aan. Alles wordt automatisch overal bijgewerkt.
- **Producten**: pas de lijst in `assets/js/products.js` aan. Afbeeldingen: zet `naam.jpg` (900×1125) en
  `naam-sm.jpg` (480×600) in `assets/img/products/` en verwijs naar `naam` in `images`.
- **Kleuren / fonts**: CSS-variabelen bovenaan `assets/css/styles.css` (`--accent`, `--black`, ...).
- **Reviews**: alle reviews zijn duidelijk gemarkeerde demo-inhoud. Vervang ze door echte reviews
  (bijv. via Trustpilot of Kiyoh) voordat je live gaat.
- **Domein**: zoek/vervang `https://www.sidequeststore.nl` in de HTML-bestanden (canonical/OG) en in `config.js`.

## Betalingen koppelen (Stripe of Mollie)
De checkout voert **nooit** een nepbetaling uit. Zolang er geen provider is gekoppeld, ziet de klant
een duidelijke melding dat er niets is betaald of besteld.

1. Maak een klein server-endpoint (bijv. Netlify/Vercel function) dat met je **geheime** sleutel een betaling aanmaakt:
   - Mollie: `POST https://api.mollie.com/v2/payments` → geef `_links.checkout.href` terug.
   - Stripe: maak een Checkout Session → geef `session.url` terug.
   Het endpoint ontvangt `{ provider, order }` (klant, adres, regels, bedragen) en antwoordt met `{ "checkoutUrl": "..." }`.
   **Bereken het totaalbedrag op de server opnieuw** op basis van je eigen productprijzen.
2. Vul in `config.js` in: `payment.provider: 'mollie'` (of `'stripe'`) en `payment.createPaymentUrl: '/api/create-payment'`.
3. Verwerk de bevestiging via een webhook en toon een bedankpagina; leeg daar pas de winkelwagen.

Zet geheime API-sleutels nooit in de browsercode.

## Formulieren
- Contact: zonder `forms.contactEndpoint` opent het formulier het e-mailprogramma van de klant (mailto) met het
  ingevulde bericht. Met een endpoint (bijv. Formspree, Basin of eigen API) wordt het als JSON verstuurd.
- Nieuwsbrief: vul `forms.newsletterEndpoint` in (bijv. Mailchimp/Klaviyo-koppeling). Zonder endpoint
  wordt de aanmelding alleen lokaal als demo bewaard en wordt dat aan de bezoeker gemeld.

## Juridisch
De teksten op `juridisch.html` zijn een nette basis maar geen juridisch advies; laat ze controleren en vul je
echte bedrijfsgegevens (KvK, btw-nummer, adres) in.

## Afbeeldingen
Product- en sfeerfoto's zijn afkomstig van Unsplash (Unsplash-licentie, vrij commercieel te gebruiken).
Vervang ze door je eigen productfoto's zodra je die hebt.

## Beheer (admin.html)

Open `admin.html` in **Edge of Chrome** om producten, prijzen, voorraad, foto's, categorieën,
winkelgegevens (e-mail, telefoon, adres, socials) en verzendkosten aan te passen.

1. De eerste keer kies je een wachtwoord (minimaal 8 tekens).
2. Pas iets aan en klik op **Opslaan**.
3. Ververs de webshop (F5): je wijziging staat erop. Voorraad 0 = "Uitverkocht" en niet te bestellen.

- Wijzigingen worden in de browser bewaard (localStorage) en door `assets/js/overrides.js` toegepast.
  Gebruik dus dezelfde browser voor de webshop en het beheer.
- **Online zetten:** klik op het Dashboard op **Zet in webshopbestanden** en kies de webshopmap. Dan worden
  `assets/js/config.js`, `assets/js/products.js`, `assets/js/admin-auth.js` en nieuwe foto's bijgewerkt. Upload daarna de map.
- Het wachtwoord wordt alleen als versleutelde hash opgeslagen. Vergeten? Zie de pagina Account in het beheer.
- Inloggen vanaf andere apparaten (zoals bij Shopify) vraagt een server met echte login.
