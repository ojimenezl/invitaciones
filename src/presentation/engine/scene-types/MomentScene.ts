import { PanoramaCamera, type PanoramaImage, type Point } from '../camera/PanoramaCamera';
import type { Scene, SceneContext } from '../Scene';

export interface CameraShot {
  point: Point;
  zoom: number;
}

export interface MomentSceneConfig {
  image: PanoramaImage;
  from: CameraShot;
  to: CameraShot;
  durationMs: number;
}

/**
 * Base for short non-interactive moments (leaving the church, the toast):
 * a slow camera move over one image, then the next scene starts on its own.
 */
export abstract class MomentScene implements Scene {
  abstract readonly id: string;
  protected abstract readonly config: MomentSceneConfig;
  private camera: PanoramaCamera | null = null;
  private timer: number | undefined;

  /** Starts the scene effects (particles, sounds). */
  protected onPlay(_root: HTMLElement, _context: SceneContext): void {}

  /** Stops whatever `onPlay` started. */
  protected onStop(): void {}

  mount(root: HTMLElement, context: SceneContext): void {
    root.classList.add('moment');
    const viewport = document.createElement('div');
    viewport.className = 'camera-viewport';
    root.appendChild(viewport);

    const { image, from, to, durationMs } = this.config;
    const camera = new PanoramaCamera(viewport, image, from.point);
    this.camera = camera;
    void camera.lookAt(from.point, { zoom: from.zoom, duration: 0 });

    void camera.ready().then(() => {
      if (this.camera !== camera) return;
      this.onPlay(root, context);
      void camera.lookAt(to.point, { zoom: to.zoom, duration: durationMs / 1000, ease: 'sine.inOut' });
      this.timer = window.setTimeout(() => context.next(), durationMs);
    });
  }

  unmount(): void {
    window.clearTimeout(this.timer);
    this.onStop();
    this.camera?.destroy();
    this.camera = null;
  }
}
