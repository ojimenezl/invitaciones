import gsap from 'gsap';
import './hints.css';

export class HintToast {
  private readonly element: HTMLDivElement;
  private hideTimer: number | undefined;

  constructor(host: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'hint-toast';
    this.element.setAttribute('role', 'status');
    host.appendChild(this.element);
    gsap.set(this.element, { xPercent: -50, y: 10 });
  }

  show(text: string, durationMs = 3800): void {
    window.clearTimeout(this.hideTimer);
    this.element.textContent = text;
    gsap.to(this.element, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    this.hideTimer = window.setTimeout(() => this.hide(), durationMs);
  }

  hide(): void {
    window.clearTimeout(this.hideTimer);
    gsap.to(this.element, { opacity: 0, y: 10, duration: 0.4, ease: 'power2.in' });
  }

  destroy(): void {
    window.clearTimeout(this.hideTimer);
    gsap.killTweensOf(this.element);
    this.element.remove();
  }
}
