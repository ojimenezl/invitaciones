import gsap from 'gsap';
import './camera.css';

/** Position inside the image, normalized: (0, 0) top-left, (1, 1) bottom-right. */
export interface Point {
  x: number;
  y: number;
}

export interface PanoramaImage {
  src: string;
  width: number;
  height: number;
}

export type Direction = 'left' | 'right' | 'up' | 'down';

export interface LookOptions {
  zoom?: number;
  duration?: number;
  ease?: string;
}

const OVERSCAN = 1.03;
/** Extra pixels kept inside the image on each side so breathing never reveals an edge. */
const EDGE_MARGIN = 10;

/**
 * First-person camera over a large image: keeps a focus point centered on screen,
 * clamps to the image edges and adds a subtle breathing motion.
 */
export class PanoramaCamera {
  readonly world: HTMLDivElement;
  private readonly img: HTMLImageElement;
  private readonly view = { x: 0.5, y: 0.5, zoom: 1 };
  private readonly breath = { x: 0, y: 0, scale: 0 };
  private baseScale = 1;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private tween: gsap.core.Tween | null = null;
  private readonly resizeObserver: ResizeObserver;

  constructor(
    private readonly viewport: HTMLElement,
    private readonly image: PanoramaImage,
    start: Point,
  ) {
    this.world = document.createElement('div');
    this.world.className = 'camera-world';
    this.world.style.width = `${image.width}px`;
    this.world.style.height = `${image.height}px`;

    this.img = document.createElement('img');
    this.img.className = 'camera-world__image';
    this.img.src = image.src;
    this.img.alt = '';
    this.img.draggable = false;
    this.img.decoding = 'async';
    this.world.appendChild(this.img);
    viewport.appendChild(this.world);

    this.view.x = start.x;
    this.view.y = start.y;

    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(viewport);
    this.measure();
    gsap.ticker.add(this.tick);
  }

  ready(): Promise<void> {
    return this.img.decode().catch(() => undefined);
  }

  lookAt(point: Point, { zoom = 1, duration = 2, ease = 'power2.inOut' }: LookOptions = {}): Promise<void> {
    this.tween?.kill();
    const target = this.clamp(point, zoom);

    if (duration <= 0) {
      Object.assign(this.view, target, { zoom });
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.tween = gsap.to(this.view, {
        x: target.x,
        y: target.y,
        zoom,
        duration,
        ease,
        onComplete: resolve,
        onInterrupt: resolve,
      });
    });
  }

  /** Moves the view by a screen-pixel delta, as when dragging with a finger. */
  panBy(dx: number, dy: number): void {
    this.tween?.kill();
    const scale = this.scale;
    const next = {
      x: this.view.x - dx / (this.image.width * scale),
      y: this.view.y - dy / (this.image.height * scale),
    };
    Object.assign(this.view, this.clamp(next, this.view.zoom));
  }

  screenPosition(point: Point): Point {
    const scale = this.scale;
    return {
      x: this.viewportWidth / 2 + (point.x - this.view.x) * this.image.width * scale,
      y: this.viewportHeight / 2 + (point.y - this.view.y) * this.image.height * scale,
    };
  }

  isVisible(point: Point, margin = 40): boolean {
    const { x, y } = this.screenPosition(point);
    return x >= margin && x <= this.viewportWidth - margin && y >= margin && y <= this.viewportHeight - margin;
  }

  directionTo(point: Point): Direction {
    const { x, y } = this.screenPosition(point);
    const dx = x - this.viewportWidth / 2;
    const dy = y - this.viewportHeight / 2;
    if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
    return dy < 0 ? 'up' : 'down';
  }

  destroy(): void {
    gsap.ticker.remove(this.tick);
    this.tween?.kill();
    this.resizeObserver.disconnect();
    this.world.remove();
  }

  private get scale(): number {
    return this.baseScale * this.view.zoom;
  }

  private readonly tick = (time: number): void => {
    this.breath.x = Math.sin(time * 0.45) * 3;
    this.breath.y = Math.sin(time * 0.7) * 4;
    this.breath.scale = Math.sin(time * 0.35) * 0.004;
    this.render();
  };

  private measure(): void {
    this.viewportWidth = this.viewport.clientWidth;
    this.viewportHeight = this.viewport.clientHeight;
    this.baseScale =
      Math.max(this.viewportWidth / this.image.width, this.viewportHeight / this.image.height) * OVERSCAN;
    Object.assign(this.view, this.clamp(this.view, this.view.zoom));
    this.render();
  }

  private clamp(point: Point, zoom: number): Point {
    const scale = this.baseScale * zoom;
    const halfWidth = (this.viewportWidth + EDGE_MARGIN * 2) / (2 * this.image.width * scale);
    const halfHeight = (this.viewportHeight + EDGE_MARGIN * 2) / (2 * this.image.height * scale);
    return {
      x: halfWidth >= 0.5 ? 0.5 : clampNumber(point.x, halfWidth, 1 - halfWidth),
      y: halfHeight >= 0.5 ? 0.5 : clampNumber(point.y, halfHeight, 1 - halfHeight),
    };
  }

  private render(): void {
    const scale = this.scale * (1 + this.breath.scale);
    const tx = this.viewportWidth / 2 - this.view.x * this.image.width * scale + this.breath.x;
    const ty = this.viewportHeight / 2 - this.view.y * this.image.height * scale + this.breath.y;
    this.world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
  }
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
