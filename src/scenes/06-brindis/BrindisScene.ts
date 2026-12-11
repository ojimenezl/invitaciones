import gsap from 'gsap';
import { brindisCopas } from '@assets/efectos-de-sonido';
import { pareja01, pareja02, pareja03 } from '@assets/pareja';
import { brindisImagen as toastImage } from '@assets/escenas';
import type { SoundHandle, SoundtrackBed } from '@domain/ports/AudioPlayer';
import type { Scene, SceneContext } from '@presentation/engine/Scene';
import { PanoramaCamera } from '@presentation/engine/camera/PanoramaCamera';
import { BUBBLES, ParticleField } from '@presentation/engine/particles/ParticleField';
import { escapeHtml } from '@presentation/ui/html';
import '@presentation/ui/card.css';
import './brindis.css';

const FALLBACK_COUPLE_PHOTOS = [pareja01, pareja02, pareja03];

/** Coverflow infinito + ¡Vivan! y un solo Continuar. */
export class BrindisScene implements Scene {
  readonly id = 'brindis';
  private camera: PanoramaCamera | null = null;
  private bubbles: ParticleField | null = null;
  private sound: SoundHandle | null = null;
  private soundtrack: SoundtrackBed | null = null;
  private panel: HTMLElement | null = null;
  private busy = false;

  mount(root: HTMLElement, context: SceneContext): void {
    root.classList.add('moment');
    this.soundtrack = context.services.soundtrack;
    const viewport = document.createElement('div');
    viewport.className = 'camera-viewport';
    root.appendChild(viewport);

    const camera = new PanoramaCamera(viewport, { src: toastImage, width: 3840, height: 2160 }, { x: 0.5, y: 0.58 });
    this.camera = camera;
    void camera.lookAt({ x: 0.5, y: 0.58 }, { zoom: 1.1, duration: 0 });

    void camera.ready().then(() => {
      if (this.camera !== camera) return;
      // Track 2 (Sheet “música banquete”) only for the toast moment.
      context.services.soundtrack.play('banquete');
      this.bubbles = new ParticleField(root, BUBBLES);
      this.sound = context.services.audio.play(brindisCopas, { volume: 0.8 });
      void camera.lookAt({ x: 0.5, y: 0.42 }, { zoom: 1.2, duration: 4, ease: 'sine.inOut' });
      this.mountCarousel(root, context);
    });
  }

  unmount(): void {
    this.bubbles?.destroy();
    this.sound?.stop(500);
    this.soundtrack?.stop(700);
    this.panel?.remove();
    this.camera?.destroy();
    this.bubbles = null;
    this.sound = null;
    this.soundtrack = null;
    this.panel = null;
    this.camera = null;
  }

  private mountCarousel(root: HTMLElement, context: SceneContext): void {
    const { partnerA, partnerB } = context.invitation.couple;
    const photos =
      context.invitation.media.couplePhotos && context.invitation.media.couplePhotos.length > 0
        ? context.invitation.media.couplePhotos
        : FALLBACK_COUPLE_PHOTOS;
    const total = photos.length;
    let index = 0;

    this.panel = document.createElement('div');
    this.panel.className = 'brindis__panel';
    this.panel.innerHTML = `
      <div class="brindis__stage" data-role="stage">
        <div class="brindis__coverflow" data-role="coverflow">
          <button class="brindis__slide brindis__slide--side" type="button" data-role="side-prev" aria-label="Foto anterior">
            <img data-role="img-prev" alt="" draggable="false" />
          </button>
          <div class="brindis__slide brindis__slide--center" data-role="center">
            <img data-role="img-center" alt="Foto de ${escapeHtml(partnerA)} y ${escapeHtml(partnerB)}" draggable="false" />
          </div>
          <button class="brindis__slide brindis__slide--side" type="button" data-role="side-next" aria-label="Foto siguiente">
            <img data-role="img-next" alt="" draggable="false" />
          </button>
        </div>
        <p class="brindis__cheer"><span>¡Vivan!</span><strong>${escapeHtml(partnerA)} y ${escapeHtml(partnerB)}</strong></p>
        <button class="card__action" type="button" data-role="continue">Continuar</button>
      </div>
    `;
    root.appendChild(this.panel);

    const stage = this.panel.querySelector<HTMLElement>('[data-role="stage"]')!;
    const coverflow = this.panel.querySelector<HTMLElement>('[data-role="coverflow"]')!;
    const imgPrev = this.panel.querySelector<HTMLImageElement>('[data-role="img-prev"]')!;
    const imgCenter = this.panel.querySelector<HTMLImageElement>('[data-role="img-center"]')!;
    const imgNext = this.panel.querySelector<HTMLImageElement>('[data-role="img-next"]')!;
    const sidePrev = this.panel.querySelector<HTMLButtonElement>('[data-role="side-prev"]')!;
    const sideNext = this.panel.querySelector<HTMLButtonElement>('[data-role="side-next"]')!;
    const continueBtn = this.panel.querySelector<HTMLButtonElement>('[data-role="continue"]')!;

    const wrap = (value: number): number => ((value % total) + total) % total;

    const paint = (): void => {
      imgPrev.src = photos[wrap(index - 1)];
      imgCenter.src = photos[wrap(index)];
      imgNext.src = photos[wrap(index + 1)];
    };

    const rotate = (direction: 1 | -1): void => {
      if (this.busy) return;
      this.busy = true;
      index = wrap(index + direction);

      const outbound = direction === 1 ? -1 : 1;
      gsap
        .timeline({
          defaults: { ease: 'power2.inOut' },
          onComplete: () => {
            paint();
            gsap.set([coverflow, imgPrev, imgCenter, imgNext], { x: 0, opacity: 1 });
            this.busy = false;
          },
        })
        .to(coverflow, { x: outbound * 56, duration: 0.42 })
        .to([imgPrev, imgCenter, imgNext], { opacity: 0.35, duration: 0.2 }, 0)
        .add(() => {
          paint();
          gsap.set(coverflow, { x: outbound * -56 });
        })
        .to(coverflow, { x: 0, duration: 0.5, ease: 'power3.out' })
        .to([imgPrev, imgCenter, imgNext], { opacity: 1, duration: 0.35 }, '-=0.35');
    };

    paint();
    gsap.from(stage, { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out' });

    sidePrev.addEventListener('click', () => rotate(-1));
    sideNext.addEventListener('click', () => rotate(1));

    let touchX = 0;
    coverflow.addEventListener(
      'touchstart',
      (event) => {
        touchX = event.changedTouches[0]?.clientX ?? 0;
      },
      { passive: true },
    );
    coverflow.addEventListener(
      'touchend',
      (event) => {
        const endX = event.changedTouches[0]?.clientX ?? touchX;
        const delta = endX - touchX;
        if (Math.abs(delta) < 40) return;
        rotate(delta < 0 ? 1 : -1);
      },
      { passive: true },
    );

    continueBtn.addEventListener('click', () => context.next(), { once: true });
  }
}
