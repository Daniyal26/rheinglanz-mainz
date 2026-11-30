// Language-independent service definitions. The ids are shared by the
// service cards, the quote form dropdown, deep links (?leistung=<id>) and
// both translation files, so cards and form always stay in sync.
export const services = [
  { id: 'office', icon: 'office', recurring: true },
  { id: 'windows', icon: 'window', recurring: true },
  { id: 'stairwell', icon: 'stairs', recurring: true },
  { id: 'deep', icon: 'sparkle', recurring: false },
  { id: 'construction', icon: 'build', recurring: false },
  { id: 'medical', icon: 'medical', recurring: true },
] as const;

export type ServiceId = (typeof services)[number]['id'];

/** Pseudo-service for enquiries that fit no card. Shows the frequency field. */
export const OTHER = 'other';

export const frequencies = ['daily', 'several-weekly', 'weekly', 'biweekly', 'monthly', 'unsure'] as const;
