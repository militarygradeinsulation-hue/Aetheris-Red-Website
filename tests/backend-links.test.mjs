import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AETHERIS_PORTAL_URL, AETHERIS_CATALOG_URL } from '../src/lib/backendLinks.ts';

test('portal and catalog target the existing authenticated Aetheris backend', () => {
  const portal = new URL(AETHERIS_PORTAL_URL);
  const catalog = new URL(AETHERIS_CATALOG_URL);
  assert.equal(portal.origin, 'https://aetheristechnology.lovable.app');
  assert.equal(catalog.origin, portal.origin);
  assert.equal(portal.pathname, '/portal');
  assert.equal(catalog.pathname, '/portal');
  assert.equal(catalog.searchParams.get('tab'), 'catalog');
  for (const path of ['App.tsx', 'components/InteractiveModals.tsx', 'components/ShowcaseSections.tsx']) {
    const source = readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
    assert.ok(source.includes('href={AETHERIS_PORTAL_URL}'));
    assert.ok(!source.includes('href="/portal"'));
  }
});
