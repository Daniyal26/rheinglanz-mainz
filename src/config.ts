// ─── Central business details ── edit here, the whole site updates ───
export const site = {
  name: 'Rheinglanz Mainz',
  street: 'Schönbornstraße 6',
  zip: '55116',
  city: 'Mainz',
  phone: '+49 152 11263058',      // displayed
  phoneRaw: '+4915211263058',     // used for tel: links
  whatsapp: '4915211263058',      // used for wa.me links
  email: 'xyz',                   // TODO: replace with real email
  hours: '08:00 – 18:00',
  owner: '[Name des Inhabers]',   // TODO: required for the Impressum
  vatId: '',                      // TODO: USt-IdNr. if available
  // Web3Forms access key (free at https://web3forms.com). While empty,
  // the contact form sends the enquiry via WhatsApp instead.
  web3formsKey: '',
};

export const languages = ['de', 'en'] as const;
export type Lang = (typeof languages)[number];
