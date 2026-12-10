import gsap from 'gsap';
import './card.css';

export interface CardOptions {
  /** HTML string or element. Strings must already have user data escaped. */
  content: string | HTMLElement;
  actionLabel?: string;
  /** Extra class to style a specific card (e.g. `card--calendar`). */
  className?: string;
  /** Called once the card is in the page (e.g. to start a countdown). May return a cleanup function. */
  onMount?: (body: HTMLElement) => (() => void) | void;
}

/** Full-screen information card with a single "continue" action. */
export class Card {
  readonly closed: Promise<void>;
  private readonly overlay: HTMLDivElement;
  private readonly cleanup: (() => void) | void;

  private constructor(host: HTMLElement, { content, actionLabel = 'Continuar', className, onMount }: CardOptions) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'card-overlay';
    this.overlay.innerHTML = `
      <article class="card paper ${className ?? ''}" role="dialog" aria-modal="true">
        <span class="card__tooth" aria-hidden="true"></span>
        <span class="card__flourish" aria-hidden="true"></span>
        <div class="card__body"></div>
        <button class="card__action" type="button"></button>
      </article>
    `;

    const body = this.overlay.querySelector<HTMLDivElement>('.card__body')!;
    if (typeof content === 'string') body.innerHTML = content;
    else body.appendChild(content);

    const action = this.overlay.querySelector<HTMLButtonElement>('.card__action')!;
    action.textContent = actionLabel;

    host.appendChild(this.overlay);
    this.cleanup = onMount?.(body);
    gsap.from(this.overlay.querySelector('.card'), {
      y: 30,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.out',
    });

    this.closed = new Promise((resolve) => action.addEventListener('click', () => resolve(), { once: true }));
  }

  static open(host: HTMLElement, options: CardOptions): Card {
    return new Card(host, options);
  }

  remove(): void {
    this.cleanup?.();
    gsap.killTweensOf(this.overlay.querySelector('.card'));
    this.overlay.remove();
  }
}
