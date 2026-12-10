import gsap from 'gsap';
import { selloLacre, sobreVerdePapel } from '@assets/textures';
import type { Scene, SceneContext } from '@presentation/engine/Scene';
import { escapeHtml } from '@presentation/ui/html';
import { floralCornerSvg } from '@presentation/ui/ornaments';
import '@presentation/ui/ornaments.css';
import './intro.css';

/** Closed envelope + wax seal; tap opens into the experience. */
export class IntroScene implements Scene {
  readonly id = 'intro';
  private timeline: gsap.core.Timeline | null = null;

  mount(root: HTMLElement, { invitation, guestName, services, next }: SceneContext): void {
    const { partnerA, partnerB } = invitation.couple;
    const dedication = guestName
      ? `<p class="intro__dedication">Para ${escapeHtml(guestName)}</p>`
      : '';
    const initials = `${escapeHtml(partnerA[0])}${escapeHtml(partnerB[0])}`;

    root.style.setProperty('--intro-sobre', `url(${sobreVerdePapel})`);
    root.style.setProperty('--intro-sello', `url(${selloLacre})`);

    root.innerHTML = `
      <div class="intro">
        ${floralCornerSvg('intro__floral intro__floral--tl')}
        ${floralCornerSvg('intro__floral intro__floral--br')}
        <p class="intro__kicker">A special invitation from</p>
        <h1 class="intro__hero-names">
          <span>${escapeHtml(partnerA)}</span>
          <span class="intro__hero-amp">&amp;</span>
          <span>${escapeHtml(partnerB)}</span>
        </h1>
        ${dedication}
        <div class="envelope" data-role="envelope">
          <div class="envelope__flap" data-role="flap" aria-hidden="true"></div>
          <div class="envelope__pocket">
            <div class="envelope__seal-slot">
              <button class="intro__seal" type="button" aria-label="Abrir la invitación">
                <span class="intro__seal-face" aria-hidden="true"></span>
                <span class="intro__seal-initials">${initials}</span>
              </button>
            </div>
          </div>
        </div>
        <p class="intro__cta">Abrir la invitación</p>
        <p class="intro__sound">Sube el volumen para acompañar el recorrido</p>
      </div>
    `;

    const envelope = root.querySelector<HTMLElement>('[data-role="envelope"]')!;
    const flap = root.querySelector<HTMLElement>('[data-role="flap"]')!;
    const seal = root.querySelector<HTMLButtonElement>('.intro__seal')!;
    let opened = false;

    const entrance = gsap.from(envelope, {
      opacity: 0,
      y: 32,
      scale: 0.94,
      duration: 1.15,
      ease: 'power3.out',
    });

    const open = (): void => {
      if (opened) return;
      opened = true;
      services.audio.unlock();
      services.soundtrack.play('casa');
      entrance.progress(1).kill();
      seal.classList.add('is-opening');
      envelope.classList.add('is-open');
      this.timeline = gsap
        .timeline({ onComplete: next })
        .to(seal, { scale: 0.82, duration: 0.14, ease: 'power2.in' })
        .to(seal, { scale: 1.45, opacity: 0, duration: 0.5, ease: 'power2.out' })
        .to(flap, { rotateX: 178, duration: 0.7, ease: 'power2.inOut' }, '-=0.35')
        .to(envelope, { opacity: 0, y: -24, duration: 0.5, ease: 'power2.in' }, '+=0.15');
    };

    envelope.addEventListener('click', open);
    seal.addEventListener('click', (event) => {
      event.stopPropagation();
      open();
    });
  }

  unmount(): void {
    this.timeline?.kill();
    this.timeline = null;
  }
}
