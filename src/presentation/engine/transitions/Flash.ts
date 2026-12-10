import gsap from 'gsap';
import './flash.css';

export class Flash {
  private readonly overlay: HTMLDivElement;

  constructor(host: HTMLElement) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'flash-overlay';
    host.appendChild(this.overlay);
  }

  cover(duration = 0.45): Promise<void> {
    return new Promise((resolve) => {
      gsap.to(this.overlay, { opacity: 1, duration, ease: 'power2.in', onComplete: resolve });
    });
  }

  /** Stay on white so the guest feels something is about to happen. */
  hold(duration = 0.75): Promise<void> {
    return new Promise((resolve) => {
      gsap.delayedCall(duration, resolve);
    });
  }

  reveal(duration = 1.05): Promise<void> {
    return new Promise((resolve) => {
      gsap.to(this.overlay, { opacity: 0, duration, ease: 'power2.out', onComplete: resolve });
    });
  }
}
