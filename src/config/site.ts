/**
 * Single source of truth for contact data and shared links.
 * Packages, contents and prices live in src/data/packages.ts.
 *
 * `whatsappNumber` and `email` stay null until the owner confirms the sales
 * line and the mailbox works. While null, nothing on the site shows them.
 */
export const site: {
  name: string;
  url: string;
  whatsappNumber: string | null; // digits only, with country code
  email: string | null;
} = {
  name: 'Cabo Hosted',
  url: 'https://www.cabohosted.com',
  whatsappNumber: null,
  email: null,
};

/** Keep every page out of search engines until launch. */
export const INDEXABLE = false;

export const siblings = {
  celebrations: 'https://www.cabosurprise.com',
  health: 'https://www.rmcpharmacy.com',
};
