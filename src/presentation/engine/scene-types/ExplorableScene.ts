import type { CardOptions } from '@presentation/ui/Card';
import type { Scene, SceneContext } from '../Scene';
import { ExplorableRuntime, type ExplorableSceneConfig } from './ExplorableRuntime';

export type { ExplorableSceneConfig } from './ExplorableRuntime';

/**
 * Base for scenes where the guest looks around a large image and taps objects.
 * A concrete scene only declares its config and the card each hotspot opens.
 */
export abstract class ExplorableScene implements Scene {
  abstract readonly id: string;
  protected abstract readonly config: ExplorableSceneConfig;
  private runtime: ExplorableRuntime | null = null;

  protected abstract createCard(hotspotId: string, context: SceneContext): CardOptions;

  /** Runs once before the camera tour starts (e.g. the waking-up blink). */
  protected onEnter(_root: HTMLElement, _context: SceneContext): Promise<void> {
    return Promise.resolve();
  }

  /** One-shot SFX when a hotspot card opens. */
  protected onHotspotOpen(_hotspotId: string, _context: SceneContext): void {}

  /** One-shot SFX when the exit hotspot is chosen. */
  protected onExit(_context: SceneContext): void {}

  mount(root: HTMLElement, context: SceneContext): void {
    this.runtime = new ExplorableRuntime(root, context, this.config, {
      createCard: (hotspotId) => this.createCard(hotspotId, context),
      onEnter: () => this.onEnter(root, context),
      onHotspotOpen: (hotspotId) => this.onHotspotOpen(hotspotId, context),
      onExit: () => this.onExit(context),
    });
    void this.runtime.start();
  }

  unmount(): void {
    this.runtime?.destroy();
    this.runtime = null;
  }
}
