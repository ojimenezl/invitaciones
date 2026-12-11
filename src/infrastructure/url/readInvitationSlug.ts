import { normalizeSlug } from '@infrastructure/sheets/GoogleSheetsWeddingRegistry';

/** Paths that are app pages, not invitation slugs. */
const RESERVED_PATHS = new Set(['assets', 'src', 'mobile-boda']);

/**
 * Public invitation path: /ana-luis or /ana-luis/
 * Root "/" and reserved pages have no slug.
 */
export function readInvitationSlug(pathname = window.location.pathname): string | null {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  if (RESERVED_PATHS.has(parts[0])) return null;
  return normalizeSlug(parts[0]) || null;
}

export function isMobileBodaPath(pathname = window.location.pathname): boolean {
  const parts = pathname.split('/').filter(Boolean);
  return parts.length === 1 && parts[0] === 'mobile-boda';
}
