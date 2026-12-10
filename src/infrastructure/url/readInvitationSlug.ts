import { normalizeSlug } from '@infrastructure/sheets/GoogleSheetsWeddingRegistry';

/**
 * Public invitation path: /ana-luis or /ana-luis/
 * Root "/" has no slug.
 */
export function readInvitationSlug(pathname = window.location.pathname): string | null {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  // Ignore asset-like first segments just in case.
  if (parts[0] === 'assets' || parts[0] === 'src') return null;
  return normalizeSlug(parts[0]) || null;
}
