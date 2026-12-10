/**
 * Canciones locales de respaldo — solo suenan si el Sheet no trae URL.
 * Si el Sheet tiene "URL música casa/banquete/pista", esa gana siempre.
 *
 * Archivos en esta carpeta (fallback):
 * - 01-casa.wav      → sello / dormitorio / iglesia (si no hay URL en Sheet)
 * - 02-banquete.wav  → banquete / brindis / regalos
 * - 03-pista.wav     → pista de baile
 */

export { default as musicaCasa } from './01-casa.wav';
export { default as musicaBanquete } from './02-banquete.wav';
export { default as musicaPista } from './03-pista.wav';
