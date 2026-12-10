import gsap from 'gsap';
import './eyelids.css';

const BLUR = 10;

/** Closed eyes over the scene that open with a couple of sleepy blinks. */
export class Eyelids {
  private readonly container: HTMLDivElement;
  private readonly top: HTMLDivElement;
  private readonly bottom: HTMLDivElement;
  private timeline: gsap.core.Timeline | null = null;

  constructor(host: HTMLElement) {
    this.container = document.createElement('div');
    this.container.className = 'eyelids';
    this.container.innerHTML = '<div class="eyelids__lid eyelids__lid--top"></div><div class="eyelids__lid eyelids__lid--bottom"></div>';
    this.top = this.container.querySelector('.eyelids__lid--top')!;
    this.bottom = this.container.querySelector('.eyelids__lid--bottom')!;
    host.appendChild(this.container);
  }

  /** Opens the eyes; `blurTarget` starts out of focus and sharpens as the eyes wake up. */
  open(blurTarget: HTMLElement | null): Promise<void> {
    const focus = { blur: BLUR };
    const applyBlur = () => {
      if (blurTarget) blurTarget.style.filter = focus.blur > 0.1 ? `blur(${focus.blur}px)` : '';
    };
    applyBlur();

    const lids = (openness: number, duration: number, ease = 'power2.inOut') => [
      { target: this.top, vars: { yPercent: -100 * openness, duration, ease } },
      { target: this.bottom, vars: { yPercent: 100 * openness, duration, ease } },
    ];

    return new Promise((resolve) => {
      const timeline = gsap.timeline({ onComplete: resolve, onInterrupt: resolve });
      const step = (openness: number, duration: number, at?: string, ease?: string) => {
        const [top, bottom] = lids(openness, duration, ease);
        timeline.to(top.target, top.vars, at);
        timeline.to(bottom.target, bottom.vars, '<');
      };

      step(0.3, 0.7, '+=0.4', 'power1.out');
      step(0, 0.22, '+=0.35', 'power2.in');
      step(0.55, 0.55, '+=0.25');
      step(0.05, 0.2, '+=0.3', 'power2.in');
      step(1, 1.1, '+=0.2', 'power2.out');
      timeline.to(focus, { blur: 0, duration: 1.6, ease: 'power2.out', onUpdate: applyBlur }, '-=1.3');
      timeline.set(this.container, { display: 'none' });
      this.timeline = timeline;
    });
  }

  destroy(): void {
    this.timeline?.kill();
    this.container.remove();
  }
}
