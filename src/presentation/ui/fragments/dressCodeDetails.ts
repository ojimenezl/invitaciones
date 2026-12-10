import type { DressCodeData } from '@domain/invitation/InvitationData';
import { escapeHtml } from '../html';
import './dressCodeDetails.css';

export function dressCodeDetails({ title, description, suggestedPalette = [], colorsToAvoid = [] }: DressCodeData): string {
  // Palette colors are validated as #rrggbb by the domain, so they are safe inside `style`.
  const palette = suggestedPalette.length
    ? `
      <p class="dress-code__subtitle">Paleta sugerida</p>
      <div class="dress-code__palette">
        ${suggestedPalette.map((color) => `<span class="dress-code__swatch" style="background:${color}"></span>`).join('')}
      </div>`
    : '';

  const avoid = colorsToAvoid.length
    ? `
      <p class="dress-code__subtitle">Por favor, evita</p>
      <div class="dress-code__avoid">
        ${colorsToAvoid.map((color) => `<span class="dress-code__chip">${escapeHtml(color)}</span>`).join('')}
      </div>`
    : '';

  return `
    <h2>${escapeHtml(title)}</h2>
    <p>${escapeHtml(description)}</p>
    ${palette}
    ${avoid}
  `;
}
