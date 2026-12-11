import type { AudioPlayer, MusicPhase, SoundHandle, SoundtrackBed } from '@domain/ports/AudioPlayer';

const PHASE_VOLUME: Record<MusicPhase, number> = {
  casa: 0.38,
  banquete: 0.34,
  pista: 0.52,
};

/** One editable track per experience phase; mute silences music + every SFX. */
export class Soundtrack implements SoundtrackBed {
  private handle: SoundHandle | null = null;
  private mutedState = false;

  constructor(
    private readonly audio: AudioPlayer,
    private readonly tracks: Record<MusicPhase, string>,
  ) {}

  get muted(): boolean {
    return this.mutedState;
  }

  /**
   * Warm only the opening bed so mobile can enter fast.
   * Other phases preload in the background after the experience starts.
   */
  async preload(priority: MusicPhase = 'casa'): Promise<void> {
    await this.audio.preload(this.tracks[priority]).catch((error) => {
      console.warn(`No se pudo precargar ${this.tracks[priority]}`, error);
    });
    const rest = (Object.keys(this.tracks) as MusicPhase[]).filter((phase) => phase !== priority);
    void Promise.all(
      rest.map((phase) =>
        this.audio.preload(this.tracks[phase]).catch((error) => {
          console.warn(`No se pudo precargar ${this.tracks[phase]}`, error);
        }),
      ),
    );
  }

  play(phase: MusicPhase): void {
    // Always (re)start the bed so a seal tap after resumen / stop never no-ops.
    this.handle?.stop(0);
    this.handle = this.audio.play(this.tracks[phase], {
      loop: true,
      volume: PHASE_VOLUME[phase],
      fadeInMs: 700,
    });
  }

  stop(fadeOutMs = 900): void {
    this.handle?.stop(fadeOutMs);
    this.handle = null;
  }

  toggleMute(): boolean {
    this.mutedState = !this.mutedState;
    this.audio.setMuted(this.mutedState);
    return this.mutedState;
  }
}
