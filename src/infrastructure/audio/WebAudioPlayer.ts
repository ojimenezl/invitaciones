import type { AudioPlayer, PlayOptions, SoundHandle } from '@domain/ports/AudioPlayer';

const SILENT: SoundHandle = {
  stop: () => undefined,
  setVolume: () => undefined,
};

interface SheetsFilePayload {
  ok: boolean;
  mimeType?: string;
  data?: string;
  error?: string;
}

/**
 * Local SFX → WebAudio buffers.
 * Remote / Sheet music → one HTMLAudioElement unlocked on the seal tap.
 * Preloaded blob URLs are played synchronously inside the user gesture.
 */
export class WebAudioPlayer implements AudioPlayer {
  private context: AudioContext | null = null;
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();
  private readonly playablePromises = new Map<string, Promise<string>>();
  /** Sync cache so play() can start inside the click handler (not in a microtask). */
  private readonly readyPlayables = new Map<string, string>();
  private bed: HTMLAudioElement | null = null;
  private bedSession = 0;

  unlock(): void {
    if (!this.context) {
      const AudioContextClass =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
    }
    void this.context.resume();

    // Unlock WebAudio only — do NOT touch the music bed src here.
    // Soundtrack.play() sets the real track in the same gesture.
    const silence = this.context.createBufferSource();
    silence.buffer = this.context.createBuffer(1, 1, 22050);
    silence.connect(this.context.destination);
    silence.start(0);
  }

  async preload(url: string): Promise<void> {
    if (isSheetsFileProxy(url) || isRemoteUrl(url)) {
      const playable = await this.resolvePlayable(url);
      this.readyPlayables.set(url, playable);
      return;
    }
    const context = this.ensureContext();
    if (!context) return;
    await this.loadBuffer(context, url);
  }

  play(url: string, options: PlayOptions = {}): SoundHandle {
    if (isSheetsFileProxy(url) || isRemoteUrl(url)) return this.playBed(url, options);
    return this.playBuffer(url, options);
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context;
    const AudioContextClass =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    this.context = new AudioContextClass();
    return this.context;
  }

  private ensureBed(): HTMLAudioElement {
    if (!this.bed) {
      this.bed = new Audio();
      this.bed.preload = 'auto';
      this.bed.setAttribute('playsinline', 'true');
    }
    return this.bed;
  }

  private resolvePlayable(url: string): Promise<string> {
    let pending = this.playablePromises.get(url);
    if (!pending) {
      pending = (isSheetsFileProxy(url) ? fetchSheetFileAsObjectUrl(url) : Promise.resolve(url))
        .then((playable) => {
          this.readyPlayables.set(url, playable);
          return playable;
        })
        .catch((error) => {
          this.playablePromises.delete(url);
          this.readyPlayables.delete(url);
          throw error;
        });
      this.playablePromises.set(url, pending);
    }
    return pending;
  }

  private playBed(url: string, { loop = false, volume = 1, fadeInMs = 0 }: PlayOptions): SoundHandle {
    const bed = this.ensureBed();
    const session = ++this.bedSession;
    let currentVolume = volume;
    let stopped = false;
    let fadeTimer = 0;

    const stillMine = (): boolean => !stopped && session === this.bedSession;

    const startPlayback = (playable: string): void => {
      if (!stillMine()) return;
      bed.loop = loop;
      bed.volume = fadeInMs > 0 ? 0 : clamp(volume);

      if (absoluteUrl(bed.src) !== absoluteUrl(playable)) {
        bed.src = playable;
      }
      try {
        bed.currentTime = 0;
      } catch {
        /* ignore */
      }

      const start = bed.play();
      if (start) {
        start.catch((error) => console.warn(`No se pudo reproducir el sonido remoto ${url}`, error));
      }

      if (fadeInMs > 0) {
        const steps = 12;
        const stepMs = fadeInMs / steps;
        let step = 0;
        window.clearInterval(fadeTimer);
        fadeTimer = window.setInterval(() => {
          if (!stillMine()) {
            window.clearInterval(fadeTimer);
            return;
          }
          step += 1;
          bed.volume = clamp(currentVolume * (step / steps));
          if (step >= steps) window.clearInterval(fadeTimer);
        }, stepMs);
      }
    };

    const ready = this.readyPlayables.get(url);
    if (ready) {
      // Critical: same call stack as the seal click → browser allows audio.
      startPlayback(ready);
    } else {
      void this.resolvePlayable(url)
        .then(startPlayback)
        .catch((error) => console.warn(`No se pudo cargar el audio remoto ${url}`, error));
    }

    return {
      setVolume: (next) => {
        currentVolume = next;
        if (stillMine()) bed.volume = clamp(next);
      },
      stop: (fadeOutMs = 0) => {
        if (stopped) return;
        stopped = true;
        window.clearInterval(fadeTimer);
        if (session !== this.bedSession) return;
        if (fadeOutMs <= 0) {
          bed.pause();
          return;
        }
        const from = bed.volume;
        const steps = 10;
        const stepMs = fadeOutMs / steps;
        let step = 0;
        fadeTimer = window.setInterval(() => {
          if (session !== this.bedSession) {
            window.clearInterval(fadeTimer);
            return;
          }
          step += 1;
          bed.volume = clamp(from * (1 - step / steps));
          if (step >= steps) {
            window.clearInterval(fadeTimer);
            if (session === this.bedSession) bed.pause();
          }
        }, stepMs);
      },
    };
  }

  private playBuffer(url: string, { loop = false, volume = 1, fadeInMs = 0 }: PlayOptions): SoundHandle {
    const context = this.ensureContext();
    if (!context) return SILENT;
    void context.resume();

    const gain = context.createGain();
    let currentVolume = volume;
    gain.gain.value = fadeInMs > 0 ? 0 : volume;
    gain.connect(context.destination);

    let source: AudioBufferSourceNode | null = null;
    let stopped = false;

    this.loadBuffer(context, url)
      .then(async (buffer) => {
        if (stopped) return;
        if (context.state === 'suspended') await context.resume();
        if (stopped) return;
        source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = loop;
        source.connect(gain);
        source.start();
        if (fadeInMs > 0) gain.gain.linearRampToValueAtTime(currentVolume, context.currentTime + fadeInMs / 1000);
      })
      .catch((error) => console.warn(`No se pudo reproducir el sonido ${url}`, error));

    return {
      setVolume: (next) => {
        currentVolume = next;
        if (stopped) return;
        const now = context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(next, now);
      },
      stop: (fadeOutMs = 0) => {
        if (stopped) return;
        stopped = true;
        const now = context.currentTime;
        const end = now + fadeOutMs / 1000;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, end);
        try {
          source?.stop(end + 0.05);
        } catch {
          /* already stopped */
        }
      },
    };
  }

  private loadBuffer(context: AudioContext, url: string): Promise<AudioBuffer> {
    let buffer = this.buffers.get(url);
    if (!buffer) {
      buffer = fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.arrayBuffer();
        })
        .then((data) => context.decodeAudioData(data));
      this.buffers.set(url, buffer);
    }
    return buffer;
  }
}

async function fetchSheetFileAsObjectUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = (await response.json()) as SheetsFilePayload;
  if (!payload.ok || !payload.data) {
    throw new Error(payload.error ?? 'El Sheet no devolvió el archivo');
  }
  const binary = atob(payload.data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: payload.mimeType || 'audio/mpeg' });
  return URL.createObjectURL(blob);
}

function absoluteUrl(url: string): string {
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

function isRemoteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function isSheetsFileProxy(url: string): boolean {
  return /[?&]action=file(?:&|$)/i.test(url) && /script\.google\.com/i.test(url);
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}
