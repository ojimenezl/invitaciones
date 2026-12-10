import type { PanoramaCamera } from './PanoramaCamera';

const DRAG_THRESHOLD = 8;
const CLICK_SUPPRESS_MS = 300;

/** Lets the guest look around by dragging; a drag never counts as a tap on a hotspot. */
export class DragController {
  enabled = true;
  private start: { x: number; y: number } | null = null;
  private last = { x: 0, y: 0 };
  private dragging = false;
  private suppressClicksUntil = 0;

  constructor(
    private readonly viewport: HTMLElement,
    private readonly camera: PanoramaCamera,
    private readonly onLook: () => void,
  ) {
    viewport.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
    viewport.addEventListener('click', this.onClickCapture, true);
  }

  destroy(): void {
    this.viewport.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
    this.viewport.removeEventListener('click', this.onClickCapture, true);
  }

  private readonly onDown = (event: PointerEvent): void => {
    if (!this.enabled || !event.isPrimary) return;
    this.start = { x: event.clientX, y: event.clientY };
    this.last = { ...this.start };
    this.dragging = false;
  };

  private readonly onMove = (event: PointerEvent): void => {
    if (!this.start || !event.isPrimary) return;
    if (!this.dragging) {
      const distance = Math.hypot(event.clientX - this.start.x, event.clientY - this.start.y);
      if (distance < DRAG_THRESHOLD) return;
      this.dragging = true;
      this.viewport.classList.add('is-dragging');
    }
    this.camera.panBy(event.clientX - this.last.x, event.clientY - this.last.y);
    this.last = { x: event.clientX, y: event.clientY };
    this.onLook();
  };

  private readonly onUp = (): void => {
    if (this.dragging) this.suppressClicksUntil = performance.now() + CLICK_SUPPRESS_MS;
    this.start = null;
    this.dragging = false;
    this.viewport.classList.remove('is-dragging');
  };

  private readonly onClickCapture = (event: MouseEvent): void => {
    if (performance.now() < this.suppressClicksUntil) {
      event.stopPropagation();
      event.preventDefault();
    }
  };
}
