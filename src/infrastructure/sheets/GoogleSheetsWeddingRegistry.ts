import type { WeddingRegistry } from '@domain/ports/WeddingRegistry';

interface RegistryResponse {
  ok: boolean;
  slug?: string;
  endpoint?: string;
  error?: string;
}

const TIMEOUT_MS = 12000;

/** Looks up a wedding slug in your private master Sheet (via Apps Script). */
export class GoogleSheetsWeddingRegistry implements WeddingRegistry {
  constructor(private readonly masterEndpoint: string) {}

  async resolve(slug: string): Promise<string> {
    const normalized = normalizeSlug(slug);
    if (!normalized) throw new Error('Slug vacío');

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    const url = `${this.masterEndpoint}?slug=${encodeURIComponent(normalized)}`;

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as RegistryResponse;
      if (!payload.ok || !payload.endpoint) {
        throw new Error(payload.error ?? `No hay boda para "${normalized}"`);
      }
      return payload.endpoint.trim();
    } finally {
      window.clearTimeout(timeout);
    }
  }
}

export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}
