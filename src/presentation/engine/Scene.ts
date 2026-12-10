import type { ExperienceProgressService } from '@application/experience/ExperienceProgressService';
import type { SubmitRsvp } from '@application/rsvp/SubmitRsvp';
import type { SceneId } from '@domain/experience/SceneFlow';
import type { Invitation } from '@domain/invitation/Invitation';
import type { AudioPlayer, SoundtrackBed } from '@domain/ports/AudioPlayer';
import type { CalendarLinkProvider } from '@domain/ports/CalendarLinkProvider';
import type { MapsLinkProvider } from '@domain/ports/MapsLinkProvider';

export interface Transition {
  cover(): Promise<void>;
  reveal(): Promise<void>;
}

/** Capabilities injected from `main.ts`, so scenes never depend on concrete implementations. */
export interface SceneServices {
  readonly audio: AudioPlayer;
  readonly soundtrack: SoundtrackBed;
  readonly calendar: CalendarLinkProvider;
  readonly maps: MapsLinkProvider;
  readonly progress: ExperienceProgressService;
  readonly submitRsvp: SubmitRsvp;
}

export interface SceneContext {
  readonly invitation: Invitation;
  readonly guestName: string | null;
  readonly services: SceneServices;
  /** Flash used between scenes, also available inside a scene (e.g. before opening a card). */
  readonly flash: Transition;
  /** Ends the current scene and moves to the next one with a flash transition. */
  next(): void;
  /** Jumps to any scene of the flow (e.g. from the summary back to the start). */
  goTo(id: SceneId): void;
}

export interface Scene {
  readonly id: SceneId;
  mount(root: HTMLElement, context: SceneContext): void;
  unmount(): void;
}
