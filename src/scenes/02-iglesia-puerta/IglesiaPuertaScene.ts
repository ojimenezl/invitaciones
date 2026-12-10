import { iglesiaCallePajaros } from '@assets/efectos-de-sonido';
import type { SoundHandle } from '@domain/ports/AudioPlayer';
import type { SceneContext } from '@presentation/engine/Scene';
import { ExplorableScene } from '@presentation/engine/scene-types/ExplorableScene';
import type { CardOptions } from '@presentation/ui/Card';
import { iglesiaPuertaConfig } from './iglesiaPuerta.config';

/** Arrival at the church: street birds and people; the door is the only exit. */
export class IglesiaPuertaScene extends ExplorableScene {
  readonly id = 'iglesia-puerta';
  protected readonly config = iglesiaPuertaConfig;
  private ambient: SoundHandle | null = null;

  protected async onEnter(_root: HTMLElement, { services }: SceneContext): Promise<void> {
    this.ambient = services.audio.play(iglesiaCallePajaros, {
      loop: true,
      volume: 0.45,
      fadeInMs: 700,
    });
  }

  unmount(): void {
    this.ambient?.stop(600);
    this.ambient = null;
    super.unmount();
  }

  protected createCard(hotspotId: string): CardOptions {
    throw new Error(`La puerta de la iglesia no tiene tarjeta para "${hotspotId}"`);
  }
}
