// The Red frontend is separate from the existing Aetheris application.
// Always use the published authenticated application, not a relative SPA path.
export const AETHERIS_BACKEND_ORIGIN = 'https://aetheristechnology.lovable.app';
export const AETHERIS_PORTAL_URL = AETHERIS_BACKEND_ORIGIN + '/portal';
export const AETHERIS_CATALOG_URL = AETHERIS_PORTAL_URL + '?tab=catalog';
