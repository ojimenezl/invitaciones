import { banqueteGenteRiendo, lugarPasarHoja, platoCubiertos } from '@assets/efectos-de-sonido';
import type { SoundHandle } from '@domain/ports/AudioPlayer';
import type { SceneContext } from '@presentation/engine/Scene';
import { ExplorableScene } from '@presentation/engine/scene-types/ExplorableScene';
import type { CardOptions } from '@presentation/ui/Card';
import { banqueteConfig } from './banquete.config';
import { menuCard } from './cards/menuCard';
import { placeCard } from './cards/placeCard';
import './banquete.css';

/** Seated at the banquet: crowd ambience; plate = cutlery, place card = paper. */
export class BanqueteScene extends ExplorableScene {
  readonly id = 'banquete';
  protected readonly config = banqueteConfig;
  private ambient: SoundHandle | null = null;

  protected async onEnter(_root: HTMLElement, { services }: SceneContext): Promise<void> {
    // Banquet ambient only — the “banquete” Sheet track plays during the toast.
    this.ambient = services.audio.play(banqueteGenteRiendo, {
      loop: true,
      volume: 0.28,
      fadeInMs: 800,
    });
  }

  unmount(): void {
    this.ambient?.stop(600);
    this.ambient = null;
    super.unmount();
  }

  protected onHotspotOpen(hotspotId: string, { services }: SceneContext): void {
    if (hotspotId === 'plato') {
      services.audio.play(platoCubiertos, { volume: 0.7 });
      return;
    }
    if (hotspotId === 'tarjeta') {
      services.audio.play(lugarPasarHoja, { volume: 0.7 });
    }
  }

  protected createCard(hotspotId: string, { invitation, guestName, services }: SceneContext): CardOptions {
    switch (hotspotId) {
      case 'plato':
        return menuCard(invitation);
      case 'tarjeta':
        return placeCard(invitation, guestName, services.maps);
      default:
        throw new Error(`El banquete no tiene tarjeta para "${hotspotId}"`);
    }
  }
}
