import type { SoundHandle } from '@domain/ports/AudioPlayer';
import type { SceneContext } from '@presentation/engine/Scene';
import { ParticleField, PETALS } from '@presentation/engine/particles/ParticleField';
import { MomentScene, type MomentSceneConfig } from '@presentation/engine/scene-types/MomentScene';
import { salidaIglesiaFiesta } from '@assets/efectos-de-sonido';
import { salidaIglesia as exitImage } from '@assets/escenas';

/** Short moment: the couple leaves the church among petals, bells and applause. */
export class SalidaIglesiaScene extends MomentScene {
  readonly id = 'salida-iglesia';
  protected readonly config: MomentSceneConfig = {
    image: { src: exitImage, width: 3840, height: 2160 },
    from: { point: { x: 0.5, y: 0.48 }, zoom: 1.05 },
    to: { point: { x: 0.5, y: 0.55 }, zoom: 1.2 },
    durationMs: 4000,
  };
  private petals: ParticleField | null = null;
  private sound: SoundHandle | null = null;

  protected onPlay(root: HTMLElement, { services }: SceneContext): void {
    this.petals = new ParticleField(root, PETALS);
    this.sound = services.audio.play(salidaIglesiaFiesta, { volume: 0.8 });
  }

  protected onStop(): void {
    this.petals?.destroy();
    this.sound?.stop(600);
    this.petals = null;
    this.sound = null;
  }
}
