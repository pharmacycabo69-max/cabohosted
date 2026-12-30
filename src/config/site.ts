/**
 * Single source of truth for contact data and shared links.
 * Packages, contents and prices live in src/data/packages.ts.
 *
 * The WhatsApp line is Cabo On Demand's, shared for now by decision of the owner
 * (2026-12-29). Messages start with "Cabo Hosted" so the team can tell them apart.
 * `email` stays null until the mailbox works; while null, nothing shows it.
 */
export const site: {
  name: string;
  url: string;
  whatsappNumber: string | null; // digits only, with country code
  phoneDisplay: string | null;
  email: string | null;
} = {
  name: 'Cabo Hosted',
  url: 'https://www.cabohosted.com',
  whatsappNumber: '5216242172682',
  phoneDisplay: '+52 624 217 2682',
  email: null,
};

/** Keep every page out of search engines until launch. */
export const INDEXABLE = false;

/**
 * Where a guest can collect a package, confirmed by the owner on 2026-12-30. It is a store of
 * RMC Pharmacy, not our address: never use it in structured data or as Cabo Hosted's location.
 */
export const marinaPickup = { address: 'RMC Pharmacy, Mercado Marina 11, Cabo San Lucas', mapsUrl: 'https://maps.app.goo.gl/hC9a9RiRt451juuG6' };

export const siblings = {
  celebrations: 'https://www.cabosurprise.com',
  health: 'https://www.rmcpharmacy.com',
};
