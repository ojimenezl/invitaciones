import type { SceneContext } from '@presentation/engine/Scene';
import { ExplorableScene } from '@presentation/engine/scene-types/ExplorableScene';
import type { CardOptions } from '@presentation/ui/Card';
import { scheduleCard } from './cards/scheduleCard';
import { DiscoLights } from './DiscoLights';
import { DANCE_FLOOR_GAZE_MS, pistaBaileConfig } from './pistaBaile.config';

/** On the dance floor with lights: the disco ball reveals the party schedule. */
export class PistaBaileScene extends ExplorableScene {
  readonly id = 'pista-baile';
  protected readonly config = pistaBaileConfig;
  private lights: DiscoLights | null = null;

  mount(root: HTMLElement, context: SceneContext): void {
    super.mount(root, context);
    context.services.soundtrack.play('pista');
    this.lights = new DiscoLights(root);
  }

  unmount(): void {
    this.lights?.destroy();
    this.lights = null;
    super.unmount();
  }

  protected onEnter(): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, DANCE_FLOOR_GAZE_MS));
  }

  protected createCard(hotspotId: string, { invitation }: SceneContext): CardOptions {
    if (hotspotId === 'bola') return scheduleCard(invitation);
    throw new Error(`La pista de baile no tiene tarjeta para "${hotspotId}"`);
  }
}
