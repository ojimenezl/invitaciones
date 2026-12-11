import {
  amanecerPajaritos,
  armarioAbrirPuerta,
  calendarioPasarHoja,
  casaCerrarPuerta,
} from '@assets/efectos-de-sonido';
import type { SoundHandle } from '@domain/ports/AudioPlayer';
import type { SceneContext } from '@presentation/engine/Scene';
import { ExplorableScene } from '@presentation/engine/scene-types/ExplorableScene';
import type { CardOptions } from '@presentation/ui/Card';
import { calendarCard } from './cards/calendarCard';
import { dressCodeCard } from './cards/dressCodeCard';
import { dormitorioConfig } from './dormitorio.config';
import './dormitorio.css';

const BIRDS_FADE_MS = 1800;

export class DormitorioScene extends ExplorableScene {
  readonly id = 'dormitorio';
  protected readonly config = dormitorioConfig;
  private birds: SoundHandle | null = null;

  unmount(): void {
    this.birds?.stop();
    this.birds = null;
    super.unmount();
  }

  protected async onEnter(_root: HTMLElement, { services }: SceneContext): Promise<void> {
    this.birds = services.audio.play(amanecerPajaritos, { loop: true, volume: 0.55, fadeInMs: 400 });
    window.setTimeout(() => this.birds?.stop(BIRDS_FADE_MS), 2200);
  }

  protected onHotspotOpen(hotspotId: string, { services }: SceneContext): void {
    if (hotspotId === 'calendario') {
      services.audio.play(calendarioPasarHoja, { volume: 0.75 });
      return;
    }
    if (hotspotId === 'armario') {
      services.audio.play(armarioAbrirPuerta, { volume: 0.7 });
    }
  }

  protected onExit({ services }: SceneContext): void {
    // Track 1 ends when the guest leaves the house.
    services.soundtrack.stop(800);
    services.audio.play(casaCerrarPuerta, { volume: 0.75 });
  }

  protected createCard(hotspotId: string, { invitation, services }: SceneContext): CardOptions {
    switch (hotspotId) {
      case 'calendario':
        return calendarCard(invitation, services.calendar);
      case 'armario':
        return dressCodeCard(invitation);
      default:
        throw new Error(`El dormitorio no tiene tarjeta para "${hotspotId}"`);
    }
  }
}
