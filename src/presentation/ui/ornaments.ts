/** Shared CSS/SVG ornaments — no external image pack required. */

export function weddingRingsSvg(className = 'ornament-rings'): string {
  return `
    <svg class="${className}" viewBox="0 0 64 36" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <ellipse cx="24" cy="20" rx="14" ry="10" transform="rotate(-18 24 20)"/>
        <ellipse cx="40" cy="20" rx="14" ry="10" transform="rotate(18 40 20)"/>
        <path d="M24 12.5c1.2-3.2 3.4-5 6-5s4.8 1.8 6 5" opacity="0.85"/>
      </g>
    </svg>
  `;
}

export function detailsBanner(title = 'detalles'): string {
  return `
    <div class="details-banner" role="presentation">
      ${weddingRingsSvg('details-banner__rings')}
      <p class="details-banner__title">
        <span class="details-banner__script">Los</span>
        <span class="details-banner__serif">${escapePlain(title)}</span>
      </p>
      ${weddingRingsSvg('details-banner__rings')}
    </div>
  `;
}

export function floralCornerSvg(className = 'ornament-floral'): string {
  return `
    <svg class="${className}" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <g fill="currentColor" opacity="0.55">
        <path d="M12 68c8-18 22-28 40-32-14 6-24 18-28 32z"/>
        <path d="M48 18c-2 10 2 18 10 24 2-12-2-20-10-24z"/>
        <circle cx="58" cy="22" r="5"/>
        <circle cx="50" cy="28" r="3.5"/>
        <circle cx="62" cy="30" r="3"/>
        <path d="M20 40c10-2 18 4 22 12-10 0-18-4-22-12z" opacity="0.7"/>
      </g>
    </svg>
  `;
}

export function bowSvg(className = 'ornament-bow'): string {
  return `
    <svg class="${className}" viewBox="0 0 72 36" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M36 14c-2 0-4 1.2-4 3s2 3 4 3 4-1.2 4-3-2-3-4-3zm-6 3C22 8 10 6 8 14c6 2 12 6 16 12 2-4 4-7 6-9zm12 0c8-9 20-11 22-3-6 2-12 6-16 12-2-4-4-7-6-9z"/>
    </svg>
  `;
}

function escapePlain(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
