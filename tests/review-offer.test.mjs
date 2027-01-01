import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startOffer, claimOffer, offerSeconds, OFFER_KEY } from '../src/lib/reviewOffer.ts';

function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}
test('display starts one 10 second opportunity and blocks reloads', () => {
  const s = storage();
  assert.equal(startOffer(s, 100), 10100);
  assert.equal(offerSeconds(10100, 100), 10);
  assert.equal(startOffer(s, 101), null);
  assert.equal(startOffer(s, 50000), null);
});
test('selection before expiration is recorded once', () => {
  const s = storage();
  const end = startOffer(s, 100);
  assert.deepEqual(claimOffer(s, end, 'competitor', 10099), {choice:'competitor',claimedAt:10099,expiresAt:10100});
  assert.equal(claimOffer(s, end, 'own', 10099), null);
  assert.equal(startOffer(s, 50000), null);
});
test('expired and invalid opportunities cannot be claimed', () => {
  const s = storage();
  const end = startOffer(s, 100);
  assert.equal(offerSeconds(end, end), 0);
  assert.equal(claimOffer(s, end, 'own', end), null);
  assert.equal(claimOffer(s, end + 1, 'own', 101), null);
  assert.equal(claimOffer(s, end, 'own', 99), null);
});
test('storage failures and corrupt records fail closed', () => {
  const s = storage();
  s.setItem(OFFER_KEY, 'broken');
  assert.equal(startOffer(s, 100), null);
  assert.equal(claimOffer(s, 10100, 'own', 100), null);
  assert.equal(startOffer({getItem(){throw Error('blocked')},setItem(){}},100),null);
});
