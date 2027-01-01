export const OFFER_KEY = 'aetheris.review-offer.v1';
export const OFFER_DURATION_MS = 10000;
export type OfferChoice = 'own' | 'competitor';
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
export type OfferClaim = { choice: OfferChoice; claimedAt: number; expiresAt: number };
type OfferRecord = { expiresAt: number; claim?: OfferClaim };

function read(storage: StorageLike): OfferRecord | null {
  const raw = storage.getItem(OFFER_KEY);
  return raw === null ? null : JSON.parse(raw);
}

// Consume the opportunity immediately when displayed, not when closed.
export function startOffer(storage: StorageLike, now = Date.now()): number | null {
  try {
    if (storage.getItem(OFFER_KEY) !== null) return null;
    const expiresAt = now + OFFER_DURATION_MS;
    storage.setItem(OFFER_KEY, JSON.stringify({ expiresAt }));
    return expiresAt;
  } catch { return null; } // No persistent storage: don't advertise a repeatable offer.
}

export function claimOffer(storage: StorageLike, expiresAt: number, choice: OfferChoice, now = Date.now()): OfferClaim | null {
  try {
    const record = read(storage);
    if (!record || record.expiresAt !== expiresAt || record.claim || now >= expiresAt || now < expiresAt - OFFER_DURATION_MS) return null;
    const claim = { choice, claimedAt: now, expiresAt };
    storage.setItem(OFFER_KEY, JSON.stringify({ expiresAt, claim }));
    return claim;
  } catch { return null; }
}

export function offerSeconds(expiresAt: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((expiresAt - now) / 1000));
}
