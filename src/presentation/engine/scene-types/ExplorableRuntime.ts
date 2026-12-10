import { HotspotChecklist } from '@domain/experience/HotspotChecklist';
import { Card, type CardOptions } from '@presentation/ui/Card';
import { DragController } from '../camera/DragController';
import { PanoramaCamera, type PanoramaImage, type Point } from '../camera/PanoramaCamera';
import { DirectionArrow } from '../hints/DirectionArrow';
import { HintToast } from '../hints/HintToast';
import { areaCenter, HotspotLayer, type HotspotDefinition } from '../hotspots/HotspotLayer';
import type { SceneContext } from '../Scene';

/** Camera pan that reveals the illustration before focusing the first interactive object. */
export type EntranceSweep = 'left-to-right' | 'right-to-left' | 'top-to-bottom' | 'bottom-to-top';

export interface ExplorableSceneConfig {
  image: PanoramaImage;
  start: Point;
  /** Zoom above 1 leaves room to look up and down, not only to the sides. */
  startZoom?: number;
  /** Optional reveal pan when the scene begins. */
  entranceSweep?: EntranceSweep;
  /** Duration of the entrance pan in milliseconds. */
  entranceSweepMs?: number;
  /** Optional toast; leave empty — hotspot labels are enough. */
  hint?: string;
  /** Hotspots the guest must open, in the order the camera tour visits them. */
  hotspots: HotspotDefinition[];
  /**
   * Appears only after every hotspot was opened; tapping it ends the scene.
   * Without an exit, the scene ends right after the last card is closed.
   */
  exit?: HotspotDefinition;
  idleArrowDelayMs?: number;
  /**
   * Only the current hotspot (and already opened ones) stay visible.
   * Useful when hotspots overlap, e.g. plate then place card.
   */
  sequentialHotspots?: boolean;
}

export interface ExplorableHooks {
  createCard(hotspotId: string): CardOptions;
  onEnter(): Promise<void>;
  /** Fired when the guest opens a hotspot card (not the exit). */
  onHotspotOpen?(hotspotId: string): void;
  /** Fired when the guest taps the exit hotspot, just before leaving the scene. */
  onExit?(): void;
}

/** Keep approach modest so illustrated art stays sharp when zooming in. */
const APPROACH_ZOOM = 1.35;
const TOUR_DURATION = 2.2;
const DEFAULT_SWEEP_MS = 2800;

/** Behaviour of an explorable scene while it is on screen: camera tour, drag, hotspots and cards. */
export class ExplorableRuntime {
  private readonly camera: PanoramaCamera;
  private readonly hotspots: HotspotLayer;
  private readonly drag: DragController;
  private readonly arrow: DirectionArrow;
  private readonly hint: HintToast;
  private readonly checklist: HotspotChecklist;
  private readonly all: HotspotDefinition[];
  private idleTimer: number | undefined;
  private busy = true;
  private destroyed = false;

  constructor(
    private readonly root: HTMLElement,
    private readonly context: SceneContext,
    private readonly config: ExplorableSceneConfig,
    private readonly hooks: ExplorableHooks,
  ) {
    root.classList.add('explorable');
    const viewport = document.createElement('div');
    viewport.className = 'camera-viewport';
    root.appendChild(viewport);

    this.all = config.exit ? [...config.hotspots, config.exit] : [...config.hotspots];
    this.checklist = new HotspotChecklist(config.hotspots.map((hotspot) => hotspot.id));
    // Checklist must exist before sweepOrigin/target — otherwise mount crashes and the room stays blank.
    const initial = this.sweepOrigin() ?? config.start;
    this.camera = new PanoramaCamera(viewport, config.image, initial);
    void this.camera.lookAt(initial, { zoom: config.startZoom ?? 1, duration: 0 });
    this.hotspots = new HotspotLayer(this.camera.world, this.all, (id) => {
      void this.select(id);
    });
    if (config.exit && !this.checklist.isComplete) this.hotspots.hide(config.exit.id);
    this.applySequentialHotspots();

    this.drag = new DragController(viewport, this.camera, () => this.onUserLook());
    this.arrow = new DirectionArrow(root, () => this.focusTarget());
    this.hint = new HintToast(root);
  }

  async start(): Promise<void> {
    await this.camera.ready();
    await this.hooks.onEnter();
    if (this.destroyed) return;

    if (this.config.entranceSweep) {
      await this.playEntranceSweep();
      if (this.destroyed) return;
      const target = this.target;
      if (target) this.hotspots.setActive(target.id);
      this.busy = false;
      this.showHint();
      this.scheduleArrow();
      return;
    }

    this.busy = false;
    this.showHint();
    this.focusTarget();
  }

  private showHint(): void {
    const text = this.config.hint?.trim();
    if (text) this.hint.show(text);
  }

  destroy(): void {
    this.destroyed = true;
    window.clearTimeout(this.idleTimer);
    this.drag.destroy();
    this.arrow.destroy();
    this.hint.destroy();
    this.camera.destroy();
  }

  private get target(): HotspotDefinition | null {
    const pendingId = this.checklist.pending[0];
    return pendingId ? this.find(pendingId) : (this.config.exit ?? null);
  }

  private async playEntranceSweep(): Promise<void> {
    if (!this.config.entranceSweep) return;
    const end = this.target ? areaCenter(this.target.area) : this.config.start;
    const zoom = this.target?.zoom ?? this.config.startZoom ?? 1;
    const duration = (this.config.entranceSweepMs ?? DEFAULT_SWEEP_MS) / 1000;
    await this.camera.lookAt(end, { zoom, duration, ease: 'power1.inOut' });
  }

  private sweepOrigin(): Point | null {
    const sweep = this.config.entranceSweep;
    if (!sweep) return null;
    const end = this.target ? areaCenter(this.target.area) : this.config.start;
    switch (sweep) {
      case 'left-to-right':
        return { x: Math.max(0.08, end.x - 0.42), y: end.y };
      case 'right-to-left':
        return { x: Math.min(0.92, end.x + 0.42), y: end.y };
      case 'top-to-bottom':
        return { x: end.x, y: Math.max(0.08, end.y - 0.38) };
      case 'bottom-to-top':
        return { x: end.x, y: Math.min(0.92, end.y + 0.38) };
    }
  }

  private focusTarget(): void {
    const target = this.target;
    if (!target) return;
    this.hotspots.setActive(target.id);
    this.arrow.hide();
    void this.camera.lookAt(areaCenter(target.area), { zoom: target.zoom ?? 1, duration: TOUR_DURATION });
    this.scheduleArrow();
  }

  private onUserLook(): void {
    this.arrow.hide();
    this.scheduleArrow();
  }

  private scheduleArrow(): void {
    window.clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      const target = this.target;
      if (!target || this.busy) return;
      const center = areaCenter(target.area);
      if (!this.camera.isVisible(center)) this.arrow.show(this.camera.directionTo(center));
    }, this.config.idleArrowDelayMs ?? 8000);
  }

  private async select(id: string): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    window.clearTimeout(this.idleTimer);
    this.arrow.hide();
    this.hint.hide();
    this.drag.enabled = false;

    const hotspot = this.find(id);
    const center = areaCenter(hotspot.area);
    const zoom = hotspot.zoom ?? 1;
    await this.camera.lookAt(center, { zoom: zoom * APPROACH_ZOOM, duration: 0.9, ease: 'power2.in' });
    // The guest may skip to another scene at any moment; touching the shared flash after that would hide it.
    if (this.destroyed) return;

    if (id === this.config.exit?.id) {
      this.hooks.onExit?.();
      this.context.next();
      return;
    }

    this.hooks.onHotspotOpen?.(id);
    await this.context.flash.cover();
    if (this.destroyed) return;
    const card = Card.open(this.root, this.hooks.createCard(id));
    await this.context.flash.reveal();
    await card.closed;

    await this.context.flash.cover();
    card.remove();
    if (this.destroyed) return;
    this.checklist.markSeen(id);
    this.hotspots.markSeen(id);
    this.applySequentialHotspots();

    if (this.checklist.isComplete && !this.config.exit) {
      this.context.next();
      return;
    }
    if (this.checklist.isComplete && this.config.exit) this.hotspots.show(this.config.exit.id);

    await this.camera.lookAt(center, { zoom, duration: 0 });
    await this.context.flash.reveal();

    if (this.destroyed) return;
    this.busy = false;
    this.drag.enabled = true;
    this.focusTarget();
  }

  private find(id: string): HotspotDefinition {
    const hotspot = this.all.find((candidate) => candidate.id === id);
    if (!hotspot) throw new Error(`No existe el objeto interactivo "${id}"`);
    return hotspot;
  }

  private applySequentialHotspots(): void {
    if (!this.config.sequentialHotspots) return;
    const currentId = this.checklist.pending[0];
    for (const hotspot of this.config.hotspots) {
      // Only the current step stays visible so overlapping areas (plate / place card) do not compete.
      if (hotspot.id === currentId) this.hotspots.show(hotspot.id);
      else this.hotspots.hide(hotspot.id);
    }
  }
}
