/** Resolves a public invitation slug to that wedding's Google Sheets /exec URL. */
export interface WeddingRegistry {
  resolve(slug: string): Promise<string>;
}
