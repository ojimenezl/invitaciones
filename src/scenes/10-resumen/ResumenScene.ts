import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pareja01, pareja02, pareja03 } from '@assets/pareja';
import type { Scene, SceneContext } from '@presentation/engine/Scene';
import { mountCountdown } from '@presentation/ui/Countdown';
import { calendarButtons } from '@presentation/ui/fragments/calendarButtons';
import { dressCodeDetails } from '@presentation/ui/fragments/dressCodeDetails';
import { bindCopyButtons, giftAccountsHtml } from '@presentation/ui/fragments/giftAccounts';
import { menuDetails } from '@presentation/ui/fragments/menuDetails';
import { scheduleTimeline } from '@presentation/ui/fragments/scheduleTimeline';
import { formatLongDate } from '@presentation/ui/formatDate';
import { escapeHtml } from '@presentation/ui/html';
import { detailsBanner, floralCornerSvg, weddingRingsSvg } from '@presentation/ui/ornaments';
import { venueDetails } from '@presentation/ui/venueDetails';
import '@presentation/ui/ornaments.css';
import './resumen.css';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_PHOTOS = [pareja01, pareja02, pareja03];

/**
 * Editorial stationery motion (Amorette / New Chapter / Evergreen pattern):
 * one language — sheets settle into place as you scroll; scrub reverses on the way up.
 * No slide decks, no 3D flips, no blur punches.
 */
export class ResumenScene implements Scene {
  readonly id = 'resumen';
  private cleanups: Array<() => void> = [];
  private motion: gsap.core.Timeline | null = null;
  private loops: gsap.core.Tween[] = [];
  private triggers: ScrollTrigger[] = [];

  mount(root: HTMLElement, context: SceneContext): void {
    const { invitation, services } = context;
    services.progress.markExperienceCompleted();
    services.soundtrack.play('casa');

    const photos =
      invitation.media.couplePhotos && invitation.media.couplePhotos.length > 0
        ? invitation.media.couplePhotos
        : FALLBACK_PHOTOS;
    const show = photos.slice(0, 3);
    const { partnerA, partnerB } = invitation.couple;

    root.innerHTML = `
      <article class="summary">
        <header class="summary__hero" data-sheet="hero">
          <div class="summary__photos" aria-hidden="true">
            ${show
              .map(
                (src, i) => `
              <figure class="summary__polaroid summary__polaroid--${i + 1}">
                <img src="${src}" alt="" />
              </figure>`,
              )
              .join('')}
          </div>
          <p class="summary__eyebrow summary__reveal">Nuestra boda</p>
          <h1 class="summary__reveal">
            <span class="summary__name">${escapeHtml(partnerA)}</span>
            <span class="summary__amp">&amp;</span>
            <span class="summary__name">${escapeHtml(partnerB)}</span>
          </h1>
          <div class="summary__rings summary__reveal" data-rings>${weddingRingsSvg()}</div>
          <p class="summary__date summary__reveal">${formatLongDate(invitation.date.start, invitation.timezone)}</p>
          <div class="summary__countdown paper summary__panel summary__reveal"></div>
          <div class="summary__reveal">${calendarButtons(invitation, services.calendar)}</div>
        </header>

        <section class="summary__story paper summary__panel" data-sheet="gallery">
          ${floralCornerSvg('summary__story-floral summary__story-floral--tl')}
          ${floralCornerSvg('summary__story-floral summary__story-floral--br')}
          <p class="summary__eyebrow summary__reveal">Our love story</p>
          <h2 class="summary__story-title summary__reveal">Momentos juntos</h2>
          <div class="summary__story-strip">
            ${show
              .map(
                (src, i) => `
              <figure class="summary__story-frame summary__story-frame--${i + 1}" data-photo="${i}">
                <img src="${src}" alt="" />
              </figure>`,
              )
              .join('')}
          </div>
        </section>

        <div data-sheet="rule">${detailsBanner('detalles')}</div>

        <section class="summary__section paper summary__panel" data-sheet="detail">
          <p class="summary__eyebrow summary__reveal">Ceremonia</p>
          <div class="summary__reveal">${venueDetails(invitation.ceremony, services.maps)}</div>
        </section>

        <section class="summary__section paper summary__panel" data-sheet="detail">
          <p class="summary__eyebrow summary__reveal">Celebración</p>
          <div class="summary__reveal">${venueDetails(invitation.reception, services.maps)}</div>
        </section>

        <section class="summary__section paper summary__panel" data-sheet="detail">
          <p class="summary__eyebrow summary__reveal">Código de vestimenta</p>
          <div class="summary__reveal">${dressCodeDetails(invitation.dressCode)}</div>
        </section>

        <section class="summary__section paper summary__panel" data-sheet="detail">
          <p class="summary__eyebrow summary__reveal">Menú</p>
          <div class="summary__reveal">${menuDetails(invitation.menu)}</div>
        </section>

        <section class="summary__section paper summary__panel" data-sheet="detail">
          <p class="summary__eyebrow summary__reveal">Regalos</p>
          <p class="summary__reveal">${escapeHtml(invitation.gifts.message)}</p>
          <div class="summary__reveal">${giftAccountsHtml(invitation.gifts.accounts)}</div>
        </section>

        <section class="summary__section paper summary__panel" data-sheet="timeline">
          <p class="summary__eyebrow summary__reveal">Horario</p>
          ${scheduleTimeline(invitation.schedule)}
        </section>

        <section class="summary__section summary__section--cta paper summary__panel" data-sheet="cta">
          <p class="summary__eyebrow summary__reveal">Confirmación</p>
          <h2 class="summary__reveal">¿Bailas con nosotros?</h2>
          <button class="summary__rsvp summary__reveal" type="button">Confirmar asistencia</button>
        </section>

        <footer class="summary__footer paper summary__panel" data-sheet="footer">
          <p class="summary__reveal">¿Quieres volver a vivir la experiencia?</p>
          <button class="summary__replay summary__reveal" type="button">Volver a vivirlo</button>
        </footer>
      </article>
    `;

    this.cleanups.push(mountCountdown(root.querySelector('.summary__countdown')!, invitation.date));
    this.cleanups.push(bindCopyButtons(root, invitation.gifts.accounts));

    root.querySelectorAll('.summary__replay').forEach((button) => {
      button.addEventListener('click', () => context.goTo('intro'));
    });
    root.querySelector('.summary__rsvp')?.addEventListener('click', () => context.goTo('rsvp'));

    this.playMotion(root);
  }

  unmount(): void {
    this.triggers.forEach((trigger) => trigger.kill());
    this.triggers = [];
    this.motion?.kill();
    this.motion = null;
    this.loops.forEach((tween) => tween.kill());
    this.loops = [];
    this.cleanups.forEach((cleanup) => cleanup());
    this.cleanups = [];
  }

  private playMotion(root: HTMLElement): void {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hero = root.querySelector<HTMLElement>('[data-sheet="hero"]');
    const polaroids = root.querySelectorAll<HTMLElement>('.summary__polaroid');
    const rings = root.querySelector<HTMLElement>('[data-rings]');
    const sheets = Array.from(root.querySelectorAll<HTMLElement>('[data-sheet]')).filter(
      (el) => el.dataset.sheet !== 'hero',
    );

    const poses = [
      { xPercent: -92, yPercent: -52, rotation: -6 },
      { xPercent: -50, yPercent: -58, rotation: 1.5 },
      { xPercent: -8, yPercent: -48, rotation: 5.5 },
    ];

    // —— Hero entrance (once): soft settle, same curve as sheets ——
    if (hero) {
      const reveals = hero.querySelectorAll<HTMLElement>('.summary__reveal');
      gsap.set(reveals, { opacity: 0, y: 18 });
      polaroids.forEach((el, i) => {
        const pose = poses[i] ?? poses[0];
        gsap.set(el, {
          xPercent: pose.xPercent,
          yPercent: pose.yPercent + 12,
          rotation: pose.rotation,
          opacity: 0,
          scale: 0.96,
        });
      });

      if (reduce) {
        gsap.set([hero, ...reveals, ...polaroids], { clearProps: 'all' });
        polaroids.forEach((el, i) => {
          const pose = poses[i] ?? poses[0];
          gsap.set(el, { xPercent: pose.xPercent, yPercent: pose.yPercent, rotation: pose.rotation });
        });
      } else {
        this.motion = gsap
          .timeline()
          .to(reveals, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power2.out' })
          .to(
            polaroids,
            {
              opacity: 1,
              scale: 1,
              yPercent: (i) => poses[i]?.yPercent ?? -50,
              duration: 1,
              stagger: 0.1,
              ease: 'power2.out',
            },
            0.15,
          );

        polaroids.forEach((el, i) => {
          const pose = poses[i] ?? poses[0];
          const dir = i % 2 === 0 ? 1 : -1;
          this.loops.push(
            gsap.to(el, {
              yPercent: (pose.yPercent ?? -50) + dir * 1.1,
              duration: 3.6 + i * 0.4,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
              delay: 1.2 + i * 0.2,
            }),
          );
        });

        if (rings) {
          this.loops.push(
            gsap.to(rings, {
              opacity: 0.78,
              duration: 2.8,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
            }),
          );
        }

        // Soft parallax on hero as you leave it — restrained, editorial
        const heroScrub = gsap.timeline({
          scrollTrigger: {
            scroller: root,
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
        heroScrub.to(polaroids, { y: (i) => (i - 1) * 10, ease: 'none' }, 0);
        heroScrub.to(reveals, { y: -16, opacity: 0.72, ease: 'none' }, 0);
        if (heroScrub.scrollTrigger) this.triggers.push(heroScrub.scrollTrigger);
      }
    }

    if (reduce) {
      sheets.forEach((sheet) => gsap.set(sheet, { clearProps: 'all' }));
      return;
    }

    sheets.forEach((sheet) => this.attachSheet(root, sheet));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  /** One coherent sheet settle — scrubbed so scroll up/down reverses the same motion. */
  private attachSheet(scroller: HTMLElement, sheet: HTMLElement): void {
    const kind = sheet.dataset.sheet;
    const reveals = sheet.querySelectorAll<HTMLElement>('.summary__reveal');
    const photos = sheet.querySelectorAll<HTMLElement>('[data-photo]');
    const timelineRows = sheet.querySelectorAll<HTMLElement>('.schedule__item, .schedule li, .schedule__row');

    gsap.set(sheet, { opacity: 0.35, y: 36, scale: 0.985, transformOrigin: '50% 80%' });
    if (reveals.length) gsap.set(reveals, { opacity: 0, y: 14 });
    photos.forEach((photo, i) => {
      const tilt = i === 0 ? -5 : i === 1 ? 1 : 5;
      gsap.set(photo, { opacity: 0, y: 22, rotation: tilt * 1.4, scale: 0.94 });
    });
    if (timelineRows.length) gsap.set(timelineRows, { opacity: 0, y: 12 });

    // Last blocks: play once on enter (no scrub) so we never need empty scroll space.
    const isTail = kind === 'cta' || kind === 'footer';

    if (isTail) {
      gsap.set(sheet, { opacity: 0.4, y: 28, scale: 0.99 });
      if (reveals.length) gsap.set(reveals, { opacity: 0, y: 10 });
      const trigger = ScrollTrigger.create({
        scroller,
        trigger: sheet,
        start: 'top 92%',
        once: false,
        onEnter: () => {
          gsap.to(sheet, { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'power2.out', overwrite: 'auto' });
          if (reveals.length) {
            gsap.to(reveals, {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.06,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          }
        },
        onLeaveBack: () => {
          gsap.to(sheet, { opacity: 0.4, y: 28, scale: 0.99, duration: 0.45, ease: 'power2.in', overwrite: 'auto' });
          if (reveals.length) {
            gsap.to(reveals, { opacity: 0, y: 10, duration: 0.35, ease: 'power2.in', overwrite: 'auto' });
          }
        },
      });
      this.triggers.push(trigger);
      return;
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        scroller,
        trigger: sheet,
        start: 'top 88%',
        end: 'top 42%',
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
    if (tl.scrollTrigger) this.triggers.push(tl.scrollTrigger);

    tl.to(sheet, { opacity: 1, y: 0, scale: 1, ease: 'none' }, 0);

    if (reveals.length) {
      tl.to(reveals, { opacity: 1, y: 0, ease: 'none', stagger: 0.06 }, 0.12);
    }

    if (kind === 'gallery' && photos.length) {
      const ends = [
        { rotation: -5, y: 0 },
        { rotation: 1.5, y: -5 },
        { rotation: 5, y: 0 },
      ];
      photos.forEach((photo, i) => {
        const end = ends[i] ?? { rotation: 0, y: 0 };
        tl.to(photo, { opacity: 1, scale: 1, rotation: end.rotation, y: end.y, ease: 'none' }, 0.2 + i * 0.08);
      });
    }

    if (kind === 'timeline' && timelineRows.length) {
      tl.to(timelineRows, { opacity: 1, y: 0, ease: 'none', stagger: 0.05 }, 0.22);
    }
  }
}
