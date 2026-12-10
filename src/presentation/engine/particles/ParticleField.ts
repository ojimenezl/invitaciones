import gsap from 'gsap';
import './particles.css';

export type ParticleShape = 'petal' | 'dot' | 'bubble';

export interface ParticlePreset {
  shape: ParticleShape;
  colors: string[];
  count: number;
  /** Size range in CSS pixels. */
  size: [number, number];
  /** Vertical speed range in CSS pixels per second. */
  speed: [number, number];
  direction: 'fall' | 'rise';
  /** Horizontal sway amplitude in CSS pixels per second. */
  sway: number;
}

export const PETALS: ParticlePreset = {
  shape: 'petal',
  colors: ['#f7c6cf', '#f4a7b6', '#ffffff', '#fbe3e8'],
  count: 70,
  size: [7, 13],
  speed: [60, 130],
  direction: 'fall',
  sway: 40,
};

export const CONFETTI: ParticlePreset = {
  shape: 'petal',
  colors: ['#ff3fa4', '#2fd8ff', '#ffc53d', '#9b5cff', '#ffffff'],
  count: 80,
  size: [4, 8],
  speed: [90, 170],
  direction: 'fall',
  sway: 30,
};

export const BUBBLES: ParticlePreset = {
  shape: 'bubble',
  colors: ['rgba(255, 236, 190, 0.85)', 'rgba(255, 255, 255, 0.8)'],
  count: 45,
  size: [2, 6],
  speed: [40, 110],
  direction: 'rise',
  sway: 12,
};

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  color: string;
  phase: number;
  angle: number;
  spin: number;
}

/** Lightweight canvas particles drawn over a scene (petals, rice, bubbles). */
export class ParticleField {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;
  private particles: Particle[] = [];
  private width = 0;
  private height = 0;

  constructor(
    host: HTMLElement,
    private readonly preset: ParticlePreset,
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'particle-field';
    host.appendChild(this.canvas);
    this.context = this.canvas.getContext('2d')!;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.resize();
    this.particles = Array.from({ length: preset.count }, () => this.spawn(true));
    gsap.ticker.add(this.tick);
  }

  destroy(): void {
    gsap.ticker.remove(this.tick);
    this.resizeObserver.disconnect();
    this.canvas.remove();
  }

  private resize(): void {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  /** `anywhere` scatters particles over the whole screen so the first frame is not empty. */
  private spawn(anywhere: boolean): Particle {
    const { size, speed, colors, direction } = this.preset;
    const edgeY = direction === 'fall' ? -20 : this.height + 20;
    return {
      x: Math.random() * this.width,
      y: anywhere ? Math.random() * this.height : edgeY,
      size: random(size[0], size[1]),
      speed: random(speed[0], speed[1]),
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: random(-2.5, 2.5),
    };
  }

  private readonly tick = (time: number, deltaMs: number): void => {
    const dt = Math.min(deltaMs / 1000, 0.05);
    const { direction, sway } = this.preset;
    const ctx = this.context;
    ctx.clearRect(0, 0, this.width, this.height);

    this.particles = this.particles.map((p) => {
      p.y += (direction === 'fall' ? 1 : -1) * p.speed * dt;
      p.x += Math.sin(time * 1.6 + p.phase) * sway * dt;
      p.angle += p.spin * dt;
      const gone = direction === 'fall' ? p.y > this.height + 20 : p.y < -20;
      const particle = gone ? this.spawn(false) : p;
      this.draw(particle, time);
      return particle;
    });
  };

  private draw(p: Particle, time: number): void {
    const ctx = this.context;
    switch (this.preset.shape) {
      case 'petal': {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, Math.abs(Math.cos(time * 2 + p.phase)) * 0.7 + 0.3);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'dot':
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.5, p.angle, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'bubble':
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x - p.size * 0.35, p.y - p.size * 0.35, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        break;
    }
  }
}

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
