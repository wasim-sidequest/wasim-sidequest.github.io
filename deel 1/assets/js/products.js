/**
 * Productcatalogus (demo). Vervang of breid uit met je eigen producten.
 * images: bestandsnamen in assets/img/products/ (elk ook als "-sm.jpg" variant).
 */
window.CATEGORIES = [
  { id: 'kleding', name: 'Streetwear', description: 'Oversized hoodies, heavyweight tees en cargo’s die je elke dag draagt.', image: 'cat-kleding', site: true },
  { id: 'accessoires', name: 'Accessoires', description: 'Caps, beanies, bags en socks die je fit afmaken.', image: 'cat-accessoires', site: true },
  { id: 'tech', name: 'Tech & Audio', description: 'Oordopjes, headphones, speakers en gear voor onderweg.', image: 'cat-tech', site: true },
  { id: 'setup', name: 'Room & Setup', description: 'LED’s, neon, keyboards en alles om je kamer of game-setup te levelen.', image: 'cat-setup', site: true }
];

window.PRODUCTS = [
  {
    id: 'void-hoodie', name: 'VOID heavyweight hoodie', category: 'kleding',
    price: 64.95, compareAt: 79.95, rating: 4.9, reviews: 412, badge: 'Bestseller', featured: true, bestseller: true, stock: 18,
    images: ['void-hoodie-1', 'void-hoodie-2', 'void-hoodie-3'],
    short: 'Oversized hoodie van 450 gsm brushed fleece. Zwaar, zacht en met een boxy fit die perfect valt.',
    description: 'De VOID is onze signature hoodie. Gemaakt van extra dik 450 gsm katoen met een zachte, geborstelde binnenkant. De dropped shoulders en boxy fit geven die relaxte oversized look, terwijl de dubbele capuchon zijn vorm houdt. Voorgewassen, dus hij krimpt niet na de eerste wasbeurt.',
    details: ['450 gsm brushed fleece, 80% katoen / 20% polyester', 'Oversized boxy fit — valt een maat groter', 'Dubbel gevoerde capuchon zonder koordjes', 'Voorgewassen tegen krimpen', 'Wassen op 30 °C, binnenstebuiten'],
    options: { label: 'Maat', values: ['S', 'M', 'L', 'XL'] }
  },
  {
    id: 'cloud-hoodie', name: 'CLOUD oversized hoodie', category: 'kleding',
    price: 59.95, rating: 4.8, reviews: 236, badge: 'Nieuw', featured: true, bestseller: false, isNew: true, stock: 24,
    images: ['cloud-hoodie-1', 'cloud-hoodie-2', 'cloud-hoodie-3'],
    short: 'Clean heather-grey hoodie met geborduurd logo op de borst. Je go-to voor school, chillen en reizen.',
    description: 'CLOUD is de lichtere broer van de VOID: nog steeds lekker dik, maar net wat soepeler. Het subtiele geborduurde logo houdt het clean, zodat je hem met alles kunt combineren. Met een ruime kangoeroezak en geribde boorden die niet uitlubberen.',
    details: ['380 gsm katoenmix', 'Geborduurd borstlogo', 'Kangoeroezak', 'Unisex oversized fit', 'Wassen op 30 °C'],
    options: { label: 'Maat', values: ['S', 'M', 'L', 'XL'] }
  },
  {
    id: 'night-vision-tee', name: 'NIGHT VISION graphic tee', category: 'kleding',
    price: 34.95, rating: 4.8, reviews: 189, badge: 'Limited', featured: true, bestseller: true, stock: 7,
    images: ['night-vision-tee-1', 'night-vision-tee-2', 'night-vision-tee-3'],
    short: 'Heavyweight tee met een grote puff-print op de achterkant. Gelimiteerde drop — op = op.',
    description: 'Onze NIGHT VISION tee heeft een oversized artwork op de rug, gedrukt met puff-inkt voor een tastbaar 3D-effect. Het 240 gsm katoen voelt stevig en houdt zijn vorm, ook na tientallen wasbeurten. Deze drop wordt maar één keer geproduceerd.',
    details: ['240 gsm 100% katoen', 'Puff-print achterkant, kleine print voorkant', 'Boxy fit met verlaagde schouders', 'Gelimiteerde oplage'],
    options: { label: 'Maat', values: ['S', 'M', 'L', 'XL'] }
  },
  {
    id: 'essential-tee', name: 'ESSENTIAL boxy tee', category: 'kleding',
    price: 27.95, rating: 4.7, reviews: 302, featured: false, bestseller: true, stock: 40,
    images: ['essential-tee-1', 'essential-tee-2', 'essential-tee-3'],
    short: 'De perfecte basic: boxy fit, dikke kraag en een kleine typografische print op de rug.',
    description: 'Een goede tee is de basis van elke outfit. De ESSENTIAL heeft een dikke, geribde kraag die niet uitrekt, een korte boxy pasvorm en een subtiele print op de rug. Draag hem los, onder een open shirt of onder je hoodie.',
    details: ['220 gsm gekamd katoen', 'Dikke 2,5 cm ribkraag', 'Kleine rugprint', 'Wassen op 30 °C'],
    options: { label: 'Maat', values: ['S', 'M', 'L', 'XL'] }
  },
  {
    id: 'utility-cargo', name: 'UTILITY parachute cargo', category: 'kleding',
    price: 69.95, compareAt: 84.95, rating: 4.7, reviews: 154, badge: 'Sale', featured: true, bestseller: true, stock: 12,
    images: ['utility-cargo-1', 'utility-cargo-2', 'utility-cargo-3'],
    short: 'Wijde cargo met zes zakken, verstelbare enkels en een elastische tailleband.',
    description: 'De UTILITY cargo combineert een wijde, relaxte fit met praktische details. Zes zakken voor je telefoon, sleutels en oordopjes, plus toggles bij de enkels zodat je hem baggy of tapered kunt dragen. Het stevige ripstop-materiaal kan tegen een stootje.',
    details: ['Ripstop katoen-nylon', 'Wide leg met verstelbare enkels', 'Elastische taille met koord', '6 zakken, waarvan 2 met klep'],
    options: { label: 'Maat', values: ['S', 'M', 'L', 'XL'] }
  },
  {
    id: 'blackout-puffer', name: 'BLACKOUT gloss puffer', category: 'kleding',
    price: 129.95, compareAt: 159.95, rating: 4.9, reviews: 98, badge: 'Sale', featured: false, bestseller: false, stock: 5,
    images: ['blackout-puffer-1', 'blackout-puffer-2', 'blackout-puffer-3'],
    short: 'Glanzende cropped puffer met hoge kraag. Warm tot -10 °C en waterafstotend.',
    description: 'De BLACKOUT is gemaakt voor koude dagen zonder in te leveren op stijl. De glanzende, waterafstotende shell en dikke vulling houden je warm, terwijl de cropped fit en opstaande kraag zorgen voor die statement look. Met binnenzak voor je telefoon.',
    details: ['Waterafstotende glossy shell', 'Gerecyclede synthetische vulling', 'Warm tot ca. -10 °C', 'Binnenzak + 2 handwarmerzakken'],
    options: { label: 'Maat', values: ['S', 'M', 'L', 'XL'] }
  },
  {
    id: 'washed-cap', name: 'Washed dad cap', category: 'accessoires',
    price: 24.95, rating: 4.7, reviews: 221, featured: false, bestseller: true, stock: 35,
    images: ['washed-cap-1', 'washed-cap-2', 'washed-cap-3'],
    short: 'Vintage gewassen katoenen cap met gebogen klep en verstelbare metalen gesp.',
    description: 'Deze dad cap heeft door de stone-wash een vintage look vanaf dag één. Ongestructureerd, dus hij past zich aan je hoofd aan. De metalen gesp aan de achterkant maakt hem voor iedereen passend.',
    details: ['100% katoen, stone-washed', 'Ongestructureerd 6-panel', 'Verstelbaar met metalen gesp', 'One size'],
    options: { label: 'Kleur', values: ['Washed black', 'Grijs'] }
  },
  {
    id: 'rib-beanie', name: 'Fisherman rib beanie', category: 'accessoires',
    price: 19.95, rating: 4.8, reviews: 176, badge: 'Nieuw', featured: false, bestseller: false, isNew: true, stock: 50,
    images: ['rib-beanie-1', 'rib-beanie-2', 'rib-beanie-3'],
    short: 'Korte fisherman beanie in dik ribgebreid acryl met geweven label.',
    description: 'Kort en strak boven de oren: de fisherman fit is dé beanie-stijl van nu. Dik gebreid, lekker warm en jeukt niet. Draag hem met de omslag omhoog of laat hem iets losser zitten.',
    details: ['Zacht acryl, niet kriebelig', 'Fisherman fit (kort)', 'Geweven label', 'One size'],
    options: { label: 'Kleur', values: ['Zwart', 'Antraciet', 'Oranje'] }
  },
  {
    id: 'bucket-hat', name: 'Canvas bucket hat', category: 'accessoires',
    price: 27.95, rating: 4.6, reviews: 87, stock: 22,
    images: ['bucket-hat-1', 'bucket-hat-2', 'bucket-hat-3'],
    short: 'Stevige canvas bucket hat met korte rand — festival-proof en waterafstotend.',
    description: 'Een bucket hat maakt elke zomer-fit af. Deze versie is gemaakt van stevig canvas dat zijn vorm houdt en licht waterafstotend is. Met ventilatiegaatjes aan de zijkant voor warme festivaldagen.',
    details: ['Heavy canvas, waterafstotend', 'Ventilatiegaatjes', 'Maat S/M (56 cm) of L/XL (59 cm)'],
    options: { label: 'Maat', values: ['S/M', 'L/XL'] }
  },
  {
    id: 'tech-sling', name: 'TECH crossbody sling', category: 'accessoires',
    price: 39.95, rating: 4.8, reviews: 264, badge: 'Bestseller', featured: true, bestseller: true, stock: 16,
    images: ['tech-sling-1', 'tech-sling-2', 'tech-sling-3'],
    short: 'Compacte sling bag van waterafstotend nylon met plek voor telefoon, wallet en powerbank.',
    description: 'De TECH sling draag je cross-body over je hoodie of jas. Binnenin zitten aparte vakken voor je telefoon, pasjes en een powerbank, plus een verborgen zak aan de rugzijde. De magnetische gesp klikt met één hand open en dicht.',
    details: ['Waterafstotend 600D nylon', 'Magnetische Fidlock-stijl gesp', '4 binnenvakken + verborgen rugvak', 'Verstelbare band, past tot 1,95 m', 'Inhoud ca. 3 liter'],
    options: { label: 'Kleur', values: ['Zwart', 'Olive'] }
  },
  {
    id: 'crew-socks', name: 'Logo crew socks (3-pack)', category: 'accessoires',
    price: 16.95, rating: 4.7, reviews: 143, stock: 60,
    images: ['crew-socks-1', 'crew-socks-2', 'crew-socks-3'],
    short: 'Drie paar dikke crew socks met gebreid logo en extra demping onder de voet.',
    description: 'Hoge crew socks horen bij elke sneaker-fit. Deze 3-pack heeft een extra dikke zool voor demping, een geribde schacht die niet afzakt en een gebreid logo op de enkel.',
    details: ['3 paar per pack', '78% gekamd katoen', 'Gedempte zool', 'Maat 36–40 of 41–46'],
    options: { label: 'Maat', values: ['36–40', '41–46'] }
  },
  {
    id: 'pulse-buds', name: 'PULSE ANC earbuds', category: 'tech',
    price: 49.95, compareAt: 69.95, rating: 4.7, reviews: 538, badge: 'Bestseller', featured: true, bestseller: true, stock: 28,
    images: ['pulse-buds-1', 'pulse-buds-2', 'pulse-buds-3'],
    short: 'Draadloze oordopjes met actieve noise cancelling, diepe bass en 32 uur batterij.',
    description: 'Met de PULSE zet je de wereld op mute. Actieve noise cancelling filtert achtergrondgeluid in de bus of trein, terwijl transparantiemodus je laat horen wat er om je heen gebeurt. Bluetooth 5.3 zorgt voor een stabiele verbinding en lage latency tijdens gamen.',
    details: ['Actieve noise cancelling + transparantiemodus', 'Tot 8 uur per lading, 32 uur met case', 'Bluetooth 5.3, low-latency game-modus', 'IPX5 zweet- en spatwaterbestendig', 'USB-C snelladen: 10 min = 2 uur'],
    options: { label: 'Kleur', values: ['Matte black'] }
  },
  {
    id: 'studio-headphones', name: 'STUDIO wireless headphones', category: 'tech',
    price: 89.95, rating: 4.8, reviews: 211, featured: true, bestseller: false, stock: 11,
    images: ['studio-headphones-1', 'studio-headphones-2', 'studio-headphones-3'],
    short: 'Over-ear headphones met ANC, memory-foam kussens en 50 uur speeltijd.',
    description: 'De STUDIO is gemaakt voor lange sessies: memory-foam oorkussens, een lichte opvouwbare band en tot 50 uur batterij. Dankzij de 40 mm drivers en ANC hoor je elk detail, van bass drops tot voetstappen in je game.',
    details: ['40 mm dynamische drivers', 'Actieve noise cancelling', 'Tot 50 uur batterij', 'Opvouwbaar, incl. hardcase', 'Bluetooth 5.3 + 3,5 mm aux'],
    options: { label: 'Kleur', values: ['Zwart', 'Wit'] }
  },
  {
    id: 'glow-speaker', name: 'GLOW RGB speaker', category: 'tech',
    price: 59.95, rating: 4.6, reviews: 132, badge: 'Nieuw', featured: false, bestseller: false, isNew: true, stock: 14,
    images: ['glow-speaker-1', 'glow-speaker-2', 'glow-speaker-3'],
    short: 'Waterdichte bluetooth speaker met 360° geluid en lichtshow die meebeweegt op de beat.',
    description: 'De GLOW maakt van elke plek een feestje. Krachtig 360° geluid, een RGB-lichtshow die reageert op je muziek en IPX7 waterdicht, dus mee naar het strand of het zwembad. Koppel twee speakers voor stereo.',
    details: ['20W 360° geluid', 'Muziekgestuurde RGB-verlichting', 'IPX7 waterdicht', '12 uur batterij', 'Party-modus: koppel 2 speakers'],
    options: { label: 'Kleur', values: ['Zwart'] }
  },
  {
    id: 'boost-powerbank', name: 'BOOST 20.000 mAh powerbank', category: 'tech',
    price: 34.95, rating: 4.7, reviews: 297, featured: false, bestseller: true, stock: 32,
    images: ['boost-powerbank-1', 'boost-powerbank-2', 'boost-powerbank-3'],
    short: 'Slanke powerbank met 22,5W snelladen — laad je telefoon 4× op.',
    description: 'Nooit meer met een lege batterij naar huis. De BOOST laadt je telefoon tot vier keer volledig op en ondersteunt 22,5W snelladen via USB-C. Twee apparaten tegelijk opladen? Geen probleem.',
    details: ['20.000 mAh capaciteit', '22,5W PD-snelladen via USB-C', 'USB-C + USB-A uitgang', 'LED-indicator', 'Toegestaan in handbagage'],
    options: { label: 'Kleur', values: ['Rood', 'Zwart'] }
  },
  {
    id: 'armor-case', name: 'ARMOR MagSafe phone case', category: 'tech',
    price: 24.95, rating: 4.6, reviews: 184, stock: 45,
    images: ['armor-case-1', 'armor-case-2', 'armor-case-3'],
    short: 'Matte, valbestendige case met MagSafe-ring en verhoogde camerarand.',
    description: 'De ARMOR beschermt je telefoon tegen vallen tot 3 meter, zonder dat hij bulky voelt. De matte coating voorkomt vingerafdrukken, en dankzij de ingebouwde magneetring werkt hij met MagSafe-laders en houders.',
    details: ['Valbescherming tot 3 m', 'Ingebouwde MagSafe-magneetring', 'Verhoogde camerarand', 'Mat, anti-vingerafdruk'],
    options: { label: 'Model', values: ['iPhone 15', 'iPhone 15 Pro', 'iPhone 16', 'iPhone 16 Pro'] }
  },
  {
    id: 'pulse-watch', name: 'PULSE smartwatch', category: 'tech',
    price: 79.95, compareAt: 99.95, rating: 4.5, reviews: 121, badge: 'Sale', featured: false, bestseller: false, stock: 9,
    images: ['pulse-watch-1', 'pulse-watch-2', 'pulse-watch-3'],
    short: 'AMOLED smartwatch met notificaties, hartslag, sportmodi en 7 dagen batterij.',
    description: 'Zie je berichten, track je workouts en kies uit honderden watch faces. Het heldere AMOLED-scherm is ook in de zon goed leesbaar, en met 7 dagen batterij hoef je hem maar één keer per week op te laden.',
    details: ['1,8" AMOLED-scherm', 'Hartslag, slaap en stappen', '100+ sportmodi', 'Tot 7 dagen batterij', 'Werkt met iOS en Android'],
    options: { label: 'Kleur', values: ['Midnight', 'Silver'] }
  },
  {
    id: 'shadow-keyboard', name: 'SHADOW 75% mechanisch keyboard', category: 'setup',
    price: 79.95, rating: 4.9, reviews: 263, badge: 'Bestseller', featured: true, bestseller: true, stock: 10,
    images: ['shadow-keyboard-1', 'shadow-keyboard-2', 'shadow-keyboard-3'],
    short: 'Hot-swappable 75% keyboard met gasket mount, RGB en heerlijk “thocky” geluid.',
    description: 'Het SHADOW keyboard klinkt net zo goed als het eruitziet. Dankzij de gasket mount en geluiddempend schuim typ je met een diep, vol geluid. De switches zijn hot-swappable, dus je kunt ze later zonder solderen vervangen. Draadloos via 2,4 GHz, bluetooth of met kabel.',
    details: ['75% layout met draaiknop', 'Hot-swappable switches (pre-lubed linear)', 'Gasket mount + dempend schuim', 'Per-key RGB', '2,4 GHz / bluetooth / USB-C'],
    options: { label: 'Switches', values: ['Linear (red)', 'Tactile (brown)'] }
  },
  {
    id: 'hex-mouse', name: 'HEX ultralight gaming mouse', category: 'setup',
    price: 44.95, rating: 4.8, reviews: 198, featured: false, bestseller: true, stock: 20,
    images: ['hex-mouse-1', 'hex-mouse-2', 'hex-mouse-3'],
    short: 'Honingraat-muis van 58 gram met 26K DPI-sensor en RGB-onderglow.',
    description: 'Minder gewicht betekent snellere flicks. De HEX weegt maar 58 gram dankzij de honingraatbehuizing, en de 26.000 DPI-sensor volgt elke beweging pixel-perfect. Met soepele PTFE-voetjes en een flexibele paracord-kabel.',
    details: ['58 gram', '26.000 DPI optische sensor', '6 programmeerbare knoppen', 'RGB onderglow', 'Paracord-kabel + PTFE-voetjes'],
    options: { label: 'Kleur', values: ['Zwart', 'Wit'] }
  },
  {
    id: 'nova-headset', name: 'NOVA 7.1 gaming headset', category: 'setup',
    price: 54.95, rating: 4.6, reviews: 167, stock: 15,
    images: ['nova-headset-1', 'nova-headset-2', 'nova-headset-3'],
    short: 'Gaming headset met virtueel 7.1 surround, afneembare mic en RGB-accenten.',
    description: 'Hoor precies waar je tegenstanders zijn met virtueel 7.1 surround. De ruisonderdrukkende microfoon is afneembaar, zodat je de NOVA ook als gewone headphone kunt gebruiken. Werkt met pc, PlayStation, Xbox en Switch.',
    details: ['50 mm drivers, virtueel 7.1', 'Afneembare ruisonderdrukkende mic', 'Memory-foam oorkussens', 'USB + 3,5 mm, multiplatform'],
    options: { label: 'Kleur', values: ['Zwart / roze', 'Zwart / rood'] }
  },
  {
    id: 'led-strip', name: 'Smart RGB LED-strip', category: 'setup',
    price: 24.95, rating: 4.7, reviews: 642, badge: 'Bestseller', featured: true, bestseller: true, stock: 80,
    images: ['led-strip-1', 'led-strip-2', 'led-strip-3'],
    short: 'App-gestuurde LED-strip met 16 miljoen kleuren, muzieksync en timer.',
    description: 'Met deze LED-strip geef je je kamer in een paar minuten een complete make-over. Plak hem achter je bureau, bed of tv en kies via de app uit 16 miljoen kleuren en tientallen effecten. De muziekmodus laat de lichten meebewegen op je playlist.',
    details: ['16 miljoen kleuren + effecten', 'Bediening via app en afstandsbediening', 'Muzieksync via microfoon', 'Zelfklevend, op maat te knippen', 'Werkt met Google Home & Alexa'],
    options: { label: 'Lengte', values: ['5 meter', '10 meter', '20 meter'] },
    priceByOption: { '5 meter': 24.95, '10 meter': 34.95, '20 meter': 49.95 }
  },
  {
    id: 'bolt-neon', name: 'BOLT LED neon lamp', category: 'setup',
    price: 29.95, rating: 4.8, reviews: 156, badge: 'Nieuw', featured: false, bestseller: false, isNew: true, stock: 25,
    images: ['bolt-neon-1', 'bolt-neon-2', 'bolt-neon-3'],
    short: 'Bliksemschicht van flexibel LED-neon. Hang hem aan de muur of zet hem op je bureau.',
    description: 'Een neon sign is hét statement voor je kamer of stream-achtergrond. De BOLT is gemaakt van energiezuinig LED-neon op een transparante achterplaat, met een dimbare schakelaar en USB-aansluiting. Wordt niet warm en is veilig om de hele avond aan te laten.',
    details: ['Energiezuinig LED-neon', 'Afmeting 40 × 22 cm', 'Dimbaar, USB-gevoed', 'Incl. ophangmateriaal en bureausteun'],
    options: { label: 'Kleur', values: ['Warm geel', 'Ice blue', 'Pink'] }
  },
  {
    id: 'galaxy-projector', name: 'GALAXY sterrenprojector', category: 'setup',
    price: 39.95, compareAt: 49.95, rating: 4.7, reviews: 389, badge: 'Sale', featured: true, bestseller: true, stock: 19,
    images: ['galaxy-projector-1', 'galaxy-projector-2', 'galaxy-projector-3'],
    short: 'Projecteert een bewegende sterrenhemel en nevel op je plafond. Met timer en bluetooth-speaker.',
    description: 'Lig op je bed en kijk naar een bewegende galaxy op je plafond. De projector combineert sterren met een kleurrijke nevel die langzaam verschuift. Kies kleuren en snelheid via de afstandsbediening, zet een timer of speel muziek af via de ingebouwde speaker.',
    details: ['Sterren + nevel, 10+ kleurcombinaties', 'Instelbare rotatie en helderheid', 'Ingebouwde bluetooth-speaker', 'Timer 1–2 uur', 'Incl. afstandsbediening'],
    options: { label: 'Kleur', values: ['Zwart'] }
  },
  {
    id: 'xl-deskmat', name: 'XL desk mat', category: 'setup',
    price: 22.95, rating: 4.8, reviews: 274, stock: 38,
    images: ['xl-deskmat-1', 'xl-deskmat-2', 'xl-deskmat-3'],
    short: 'Extra grote bureaumat met antislip-onderkant en gestikte randen.',
    description: 'Een desk mat maakt je setup direct strakker. Hij beschermt je bureau, geeft je muis een soepel glijvlak en houdt je keyboard op zijn plek. De gestikte randen rafelen niet en het oppervlak is waterafstotend.',
    details: ['Glad micro-weave oppervlak', 'Antislip rubberen onderkant', 'Gestikte randen', 'Waterafstotend'],
    options: { label: 'Maat', values: ['90 × 40 cm', '120 × 60 cm'] },
    priceByOption: { '90 × 40 cm': 22.95, '120 × 60 cm': 32.95 }
  },
  {
    id: 'sunset-lamp', name: 'Sunset projectielamp', category: 'setup',
    price: 27.95, rating: 4.6, reviews: 211, featured: false, bestseller: false, stock: 27,
    images: ['sunset-lamp-1', 'sunset-lamp-2', 'sunset-lamp-3'],
    short: 'Projecteert een warme zonsondergang-gloed op je muur. Dé lamp voor foto’s en TikToks.',
    description: 'De sunset lamp tovert elke muur om in een golden hour-achtergrond. Draai de kop in elke richting, kies uit meerdere kleuren en maak de vibe compleet. Perfect voor sfeerlicht, selfies en video’s.',
    details: ['180° draaibare kop', '16 kleuren via afstandsbediening', 'USB-gevoed', 'Hoogte verstelbaar 30–45 cm'],
    options: { label: 'Kleur', values: ['Sunset', 'Rainbow'] }
  }
];

/* Demo-reviews: vervang door echte klantbeoordelingen voordat je live gaat. */
window.TESTIMONIALS = [
  { name: 'Daan (17)', place: 'Rotterdam', rating: 5, text: 'De VOID hoodie is echt dik en valt precies goed oversized. Binnen twee dagen in huis, verpakking was ook clean.' },
  { name: 'Sara (16)', place: 'Utrecht', rating: 5, text: 'Mijn kamer ziet er compleet anders uit met de LED-strip en de galaxy projector. Iedereen vraagt waar ik het heb gekocht.' },
  { name: 'Milan (18)', place: 'Antwerpen', rating: 5, text: 'Keyboard klinkt zo goed. Had een vraag over switches en kreeg dezelfde dag antwoord via Instagram.' }
];

window.PRODUCT_REVIEWS = [
  { title: 'Beter dan verwacht', name: 'Jayden M.', rating: 5, text: 'Kwaliteit is echt top en het ziet er precies zo uit als op de foto’s. Snel geleverd.' },
  { title: 'Fit is perfect', name: 'Lina K.', rating: 5, text: 'Ik heb mijn normale maat besteld en het valt lekker ruim. Ga zeker nog meer bestellen.' },
  { title: 'Goede prijs', name: 'Noah S.', rating: 4, text: 'Voor deze prijs echt een goede deal. Levering duurde één dag langer dan verwacht, verder prima.' },
  { title: 'Aanrader', name: 'Fenna V.', rating: 5, text: 'Als cadeau gekocht voor mijn broertje en hij is er super blij mee. Klantenservice reageerde snel.' }
];
