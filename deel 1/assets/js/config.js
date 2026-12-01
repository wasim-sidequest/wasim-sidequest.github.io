/**
 * Winkelinstellingen — pas hier je merkgegevens aan.
 * Alle teksten met "(demo)" zijn voorbeeldgegevens die je kunt vervangen.
 */
window.STORE_CONFIG = {
  name: 'SIDEQUEST',
  tagline: 'Streetwear · Tech · Setup',
  description: 'Streetwear, tech en room-setup gear voor je daily fit en je kamer. Nieuwe drops elke maand.',
  url: 'https://www.sidequeststore.nl', // (demo) je eigen domein
  email: 'hey@sidequeststore.nl', // (demo)
  phone: '+31 10 123 45 67', // (demo)
  phoneHref: '+31101234567',
  hours: 'Ma–vr 9:00–17:30',
  address: { street: 'Witte de Withstraat 88', postal: '3012 BS', city: 'Rotterdam', country: 'Nederland' }, // (demo)
  kvk: '00000000 (demo)',
  vat: 'NL000000000B01 (demo)',
  locale: 'nl-NL',
  currency: 'EUR',

  shipping: {
    freeFrom: 50,
    methods: [
      { id: 'standaard', label: 'Standaard verzending', description: 'PostNL · 1–3 werkdagen', price: 4.95 },
      { id: 'express', label: 'Express', description: 'Vandaag besteld vóór 22:00, morgen in huis', price: 9.95 }
    ],
    countries: ['Nederland', 'België', 'Duitsland', 'Luxemburg']
  },

  social: {
    instagram: 'https://www.instagram.com/',
    youtube: 'https://www.youtube.com/',
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/'
  },

  /**
   * Betalingen: koppel hier later Stripe of Mollie.
   * provider: 'stripe' | 'mollie' | null
   * createPaymentUrl: jouw eigen server-endpoint (bijv. /api/create-payment) dat
   * met je geheime API-sleutel een betaling aanmaakt en { checkoutUrl } teruggeeft.
   * Zet NOOIT een geheime API-sleutel in deze browsercode.
   */
  payment: {
    provider: null,
    createPaymentUrl: '',
    methods: [
      { id: 'ideal', label: 'iDEAL', description: 'Direct betalen via je eigen bank' },
      { id: 'card', label: 'Creditcard', description: 'Visa, Mastercard, American Express' },
      { id: 'paypal', label: 'PayPal', description: 'Betaal met je PayPal-account' },
      { id: 'bancontact', label: 'Bancontact', description: 'Voor klanten in België' }
    ]
  },

  /**
   * Formulieren: vul een endpoint in (bijv. Formspree, Netlify Forms, je eigen API)
   * om berichten echt te versturen. Zonder endpoint opent het contactformulier
   * het e-mailprogramma van de bezoeker met het bericht alvast ingevuld.
   */
  forms: {
    contactEndpoint: '',
    newsletterEndpoint: ''
  }
};
