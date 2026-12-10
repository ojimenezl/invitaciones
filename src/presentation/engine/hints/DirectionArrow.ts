import type { Direction } from '../camera/PanoramaCamera';
import './hints.css';

const ARROWS: Record<Direction, string> = { left: '‹', right: '›', up: '˄', down: '˅' };

/** Discreet arrow at the screen edge pointing to where the guest should look. Tapping it moves the camera there. */
export class DirectionArrow {
  private readonly button: HTMLButtonElement;

  constructor(host: HTMLElement, onClick: () => void) {
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'direction-arrow';
    this.button.setAttribute('aria-label', 'Mira hacia aquí');
    this.button.hidden = true;
    this.button.addEventListener('click', onClick);
    host.appendChild(this.button);
  }

  show(direction: Direction): void {
    this.button.dataset.direction = direction;
    this.button.textContent = ARROWS[direction];
    this.button.hidden = false;
  }

  hide(): void {
    this.button.hidden = true;
  }

  destroy(): void {
    this.button.remove();
  }
}
