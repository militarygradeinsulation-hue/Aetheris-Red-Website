import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
test('referral offer uses exact tracked URL and clear eligibility disclosure', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const referral = app.match(/<aside aria-label="Lovable referral offer"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(referral);
  for (const value of ['https://lovable.dev/invite/NRXRILN', 'https://docs.lovable.dev/introduction/referral-program', 'Eligible new Lovable users receive 10 bonus build/chat credits when signing up through this invite. Aetheris may earn referral rewards. Terms and limits apply.', 'Claim 10 bonus Lovable credits', 'rel="noopener noreferrer"']) assert.ok(referral.includes(value), value);
  assert.ok(app.indexOf(referral) < app.indexOf('<CredentialMarquee />'));
});
