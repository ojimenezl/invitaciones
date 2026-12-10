import { regalosAbrirCaja } from '@assets/efectos-de-sonido';
import type { SceneContext } from '@presentation/engine/Scene';
import { ExplorableScene } from '@presentation/engine/scene-types/ExplorableScene';
import type { CardOptions } from '@presentation/ui/Card';
import { giftsCard } from './cards/giftsCard';
import { regalosConfig } from './regalos.config';

/** In front of the gift box: it opens the bank details for gifts. */
export class RegalosScene extends ExplorableScene {
  readonly id = 'regalos';
  protected readonly config = regalosConfig;

  protected onHotspotOpen(hotspotId: string, { services }: SceneContext): void {
    if (hotspotId === 'caja') {
      services.audio.play(regalosAbrirCaja, { volume: 0.75 });
    }
  }

  protected createCard(hotspotId: string, { invitation }: SceneContext): CardOptions {
    if (hotspotId === 'caja') return giftsCard(invitation);
    throw new Error(`Los regalos no tienen tarjeta para "${hotspotId}"`);
  }
}
