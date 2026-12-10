import type { Point } from '../camera/PanoramaCamera';
import { escapeHtml } from '@presentation/ui/html';
import './hotspots.css';

/** Rectangle inside the image, normalized to the image size (0..1). */
export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HotspotDefinition {
  id: string;
  label: string;
  area: Area;
  /** Camera zoom used when the tour looks at this hotspot. */
  zoom?: number;
}

export function areaCenter(area: Area): Point {
  return { x: area.x + area.w / 2, y: area.y + area.h / 2 };
}

export class HotspotLayer {
  private readonly buttons = new Map<string, HTMLButtonElement>();

  constructor(world: HTMLElement, hotspots: HotspotDefinition[], onSelect: (id: string) => void) {
    for (const hotspot of hotspots) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hotspot';
      button.setAttribute('aria-label', hotspot.label);
      Object.assign(button.style, {
        left: `${hotspot.area.x * 100}%`,
        top: `${hotspot.area.y * 100}%`,
        width: `${hotspot.area.w * 100}%`,
        height: `${hotspot.area.h * 100}%`,
      });
      button.innerHTML = `
        <span class="hotspot__glow"></span>
        <span class="hotspot__label">${escapeHtml(hotspot.label)}</span>
      `;
      button.addEventListener('click', () => onSelect(hotspot.id));
      world.appendChild(button);
      this.buttons.set(hotspot.id, button);
    }
  }

  setActive(id: string): void {
    this.buttons.forEach((button, key) => button.classList.toggle('is-active', key === id));
  }

  markSeen(id: string): void {
    const button = this.get(id);
    button.classList.remove('is-active');
    button.classList.add('is-seen');
  }

  show(id: string): void {
    this.get(id).hidden = false;
  }

  hide(id: string): void {
    this.get(id).hidden = true;
  }

  private get(id: string): HTMLButtonElement {
    const button = this.buttons.get(id);
    if (!button) throw new Error(`No existe el objeto interactivo "${id}"`);
    return button;
  }
}
