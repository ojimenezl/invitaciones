import type { SoundtrackBed } from '@domain/ports/AudioPlayer';
import './musicToggle.css';

export type MusicToggleVariant = 'icon' | 'vinyl';

/**
 * Mute control:
 * - `icon` during the tour
 * - `vinyl` only on the summary
 */
export class MusicToggle {
  private readonly button: HTMLButtonElement;
  private variant: MusicToggleVariant = 'icon';

  constructor(host: HTMLElement, private readonly soundtrack: SoundtrackBed) {
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'music-toggle';
    this.button.hidden = true;
    this.button.addEventListener('click', () => {
      const muted = this.soundtrack.toggleMute();
      this.render(muted);
    });
    host.appendChild(this.button);
    this.render(this.soundtrack.muted);
  }

  setVisible(visible: boolean, variant: MusicToggleVariant = 'icon'): void {
    this.variant = variant;
    this.button.hidden = !visible;
    this.button.dataset.variant = variant;
    this.render(this.soundtrack.muted);
  }

  private render(muted: boolean): void {
    this.button.setAttribute('aria-label', muted ? 'Activar música' : 'Silenciar música');
    this.button.dataset.muted = muted ? 'true' : 'false';
    this.button.dataset.variant = this.variant;

    if (this.variant === 'vinyl') {
      this.button.innerHTML = `
        <span class="music-toggle__disc" aria-hidden="true">
          <span class="music-toggle__grooves"></span>
          <span class="music-toggle__label">
            <span class="music-toggle__note">${muted ? '❚❚' : '♪'}</span>
          </span>
        </span>
      `;
      return;
    }

    this.button.innerHTML = muted
      ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h3l4 4V5L7 9H4zm11.5 3a3.5 3.5 0 0 0-1.8-3.05v2.24l1.66 1.66c.09-.27.14-.55.14-.85zm3.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A6.95 6.95 0 0 0 21 12c0-3.04-1.73-5.64-4.2-6.93v2.2A4.99 4.99 0 0 1 19 12zM3.27 2.5 2 3.77l5.26 5.26H4v6h3l4 4v-5.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.76-1.66L19.73 21 21 19.73 3.27 2.5zM12 5l-.7.7L12 7.41V5z"/></svg>`
      : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h3l4 4V5L7 9H4zm9.5 3A3.5 3.5 0 0 0 11.7 8.95v6.1A3.5 3.5 0 0 0 13.5 12zM12 4v2.06c2.89.86 5 3.54 5 6.94s-2.11 6.08-5 6.94V22c4.01-.91 7-4.49 7-8.94S16.01 4.91 12 4z"/></svg>`;
  }
}
