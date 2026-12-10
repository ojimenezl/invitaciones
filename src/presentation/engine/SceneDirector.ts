import type { SceneFlow, SceneId } from '@domain/experience/SceneFlow';
import { MusicToggle } from '@presentation/ui/MusicToggle';
import { SkipButton } from '@presentation/ui/SkipButton';
import type { Scene, SceneContext } from './Scene';
import { Flash } from './transitions/Flash';

type BaseContext = Omit<SceneContext, 'next' | 'goTo' | 'flash'>;

const NO_SKIP = new Set(['resumen', 'rsvp', 'brindis']);
/** No mute control on the toast moment (photos + cheer). */
const NO_MUSIC_TOGGLE = new Set(['brindis']);

/** Mounts scenes in the order defined by the flow and joins them with flash transitions. */
export class SceneDirector {
  private readonly scenes = new Map<SceneId, Scene>();
  private readonly flash: Flash;
  private readonly skip: SkipButton;
  private readonly musicToggle: MusicToggle;
  private current: { scene: Scene; root: HTMLElement } | null = null;
  private transitioning = false;

  constructor(
    private readonly stage: HTMLElement,
    private readonly flow: SceneFlow,
    scenes: Scene[],
    private readonly baseContext: BaseContext,
    private readonly onSceneChange: (id: SceneId) => void = () => undefined,
  ) {
    scenes.forEach((scene) => this.scenes.set(scene.id, scene));
    this.flash = new Flash(stage);
    this.skip = new SkipButton(stage, () => void this.goTo('resumen'));
    this.musicToggle = new MusicToggle(stage, baseContext.services.soundtrack);
  }

  start(id: SceneId = this.flow.first): void {
    this.show(id);
  }

  async goTo(id: SceneId): Promise<void> {
    if (this.transitioning || this.current?.scene.id === id) return;
    this.transitioning = true;
    // Entering the room after the envelope: longer white beat before the reveal.
    const openingExperience = id === 'dormitorio';
    await this.flash.cover(openingExperience ? 0.55 : 0.35);
    this.show(id);
    await this.flash.hold(openingExperience ? 1.05 : 0.18);
    await this.flash.reveal(openingExperience ? 1.25 : 0.75);
    this.transitioning = false;
  }

  private goNext(): void {
    if (!this.current) return;
    const nextId = this.flow.next(this.current.scene.id);
    if (nextId) void this.goTo(nextId);
  }

  private show(id: SceneId): void {
    const scene = this.scenes.get(id);
    if (!scene) throw new Error(`No hay ninguna escena registrada con el id "${id}"`);

    if (this.current) {
      this.current.scene.unmount();
      this.current.root.remove();
    }

    const root = document.createElement('section');
    root.className = `scene scene--${id}`;
    this.stage.appendChild(root);
    this.current = { scene, root };

    scene.mount(root, {
      ...this.baseContext,
      flash: this.flash,
      next: () => this.goNext(),
      goTo: (target) => void this.goTo(target),
    });
    this.skip.setVisible(!NO_SKIP.has(id));
    if (NO_MUSIC_TOGGLE.has(id)) {
      this.musicToggle.setVisible(false);
    } else if (id === 'resumen') {
      this.musicToggle.setVisible(true, 'vinyl');
    } else {
      this.musicToggle.setVisible(true, 'icon');
    }
    this.onSceneChange(id);
  }
}
