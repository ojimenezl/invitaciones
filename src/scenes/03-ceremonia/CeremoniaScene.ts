import { ceremoniaIglesiaEco } from '@assets/efectos-de-sonido';
import type { SoundHandle } from '@domain/ports/AudioPlayer';
import type { SceneContext } from '@presentation/engine/Scene';
import { ExplorableScene } from '@presentation/engine/scene-types/ExplorableScene';
import type { CardOptions } from '@presentation/ui/Card';
import { programCard } from './cards/programCard';
import { ALTAR_GAZE_MS, ceremoniaConfig } from './ceremonia.config';
import './ceremonia.css';

/** Seated in the church; ceremony ambience with echo, program on the pew. */
export class CeremoniaScene extends ExplorableScene {
  readonly id = 'ceremonia';
  protected readonly config = ceremoniaConfig;
  private ambient: SoundHandle | null = null;

  protected async onEnter(_root: HTMLElement, { services }: SceneContext): Promise<void> {
    this.ambient = services.audio.play(ceremoniaIglesiaEco, {
      loop: true,
      volume: 0.5,
      fadeInMs: 900,
    });
    await new Promise<void>((resolve) => window.setTimeout(resolve, ALTAR_GAZE_MS));
  }

  unmount(): void {
    this.ambient?.stop(700);
    this.ambient = null;
    super.unmount();
  }

  protected createCard(hotspotId: string, { invitation, services }: SceneContext): CardOptions {
    if (hotspotId === 'programa') return programCard(invitation, services.maps);
    throw new Error(`La ceremonia no tiene tarjeta para "${hotspotId}"`);
  }
}
