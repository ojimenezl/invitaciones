/**
 * Canciones locales de respaldo — solo suenan si el Sheet no trae URL.
 * Si el Sheet tiene URL, esa gana siempre.
 *
 * Fases:
 * - 01-casa.wav      → sello hasta salir del dormitorio
 * - 02-banquete.wav  → solo durante el brindis
 * - 03-pista.wav     → pista de baile
 */

export { default as musicaCasa } from './01-casa.wav';
export { default as musicaBanquete } from './02-banquete.wav';
export { default as musicaPista } from './03-pista.wav';
