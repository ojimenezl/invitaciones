/** Pulls a Google Drive file id from common share / download / thumbnail URLs. */
export function extractDriveFileId(url: string | undefined | null): string | null {
  if (!url) return null;
  const text = url.trim();
  if (!text) return null;

  const match =
    text.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    text.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    text.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];

  if (/^[a-zA-Z0-9_-]{25,}$/.test(text)) return text;
  return null;
}

/** Apps Script proxy that bypasses Drive's cross-site block on HTML audio. */
export function sheetsMediaFileUrl(endpoint: string, driveUrl: string): string {
  const id = extractDriveFileId(driveUrl);
  if (!id) return driveUrl;
  const base = endpoint.replace(/\?.*$/, '').replace(/\/$/, '');
  return `${base}?action=file&id=${encodeURIComponent(id)}`;
}
