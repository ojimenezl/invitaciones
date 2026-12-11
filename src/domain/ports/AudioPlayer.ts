export interface SoundHandle {
  stop(fadeOutMs?: number): void;
  setVolume(volume: number): void;
}

export interface PlayOptions {
  loop?: boolean;
  volume?: number;
  fadeInMs?: number;
}

export interface AudioPlayer {
  /** Must be called from a user gesture: browsers block sound until then. */
  unlock(): void;
  /** Fetch/decode ahead of play so scene changes start instantly. */
  preload(url: string): Promise<void>;
  play(url: string, options?: PlayOptions): SoundHandle;
  /** Mute/unmute every voice: music beds and SFX. */
  setMuted(muted: boolean): void;
  readonly muted: boolean;
}

export type MusicPhase = 'casa' | 'banquete' | 'pista';

/** Cross-scene music beds the guest can mute from the corner control. */
export interface SoundtrackBed {
  preload(priority?: MusicPhase): Promise<void>;
  play(phase: MusicPhase): void;
  stop(fadeOutMs?: number): void;
  toggleMute(): boolean;
  readonly muted: boolean;
}
