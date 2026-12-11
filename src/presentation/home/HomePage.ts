import {
  previewBabyShower,
  previewBautizo,
  previewBoda,
  previewCumpleanos,
  previewQuinceanos,
} from '@assets/home';
import { escapeHtml } from '@presentation/ui/html';
import './home.css';

interface ShowcaseItem {
  label: string;
  image: string;
  href?: string;
  soon?: boolean;
}

const SHOWCASE: ShowcaseItem[] = [
  { label: 'Cumpleaños', image: previewCumpleanos, soon: true },
  { label: 'Bautizo', image: previewBautizo, soon: true },
  { label: 'Boda', image: previewBoda, href: '/mobile-boda' },
  { label: 'Baby shower', image: previewBabyShower, soon: true },
  { label: 'Quinceaños', image: previewQuinceanos, soon: true },
];

/** Marketing home for the invitations studio at `/`. */
export function mountHome(host: HTMLElement): void {
  document.title = 'CIOMA · Invitaciones digitales';

  const startIndex = SHOWCASE.findIndex((item) => Boolean(item.href));
  let active = startIndex >= 0 ? startIndex : 0;

  host.innerHTML = `
    <main class="home">
      <div class="home__glow" aria-hidden="true"></div>

      <section class="home__hero">
        <div class="home__copy">
          <h1 class="home__brand">CIOMA<span>Invitaciones digitales</span></h1>
          <p class="home__lead">Experiencias que se abren en el móvil y se recuerdan.</p>
          <p class="home__support">
            Diseñamos invitaciones interactivas para bodas y celebraciones: historia, detalles y confirmación en un solo enlace.
          </p>
          <div class="home__cta">
            <a class="home__button home__button--primary" href="/mobile-boda">Ver en el móvil</a>
            <a class="home__button home__button--ghost" href="#ejemplos">Ver vitrina</a>
          </div>
        </div>

        <div class="home__carousel" id="ejemplos" tabindex="0">
          <button class="home__nav home__nav--prev" type="button" aria-label="Ejemplo anterior">
            <span aria-hidden="true">‹</span>
          </button>

          <div class="home__stage" aria-live="polite">
            ${SHOWCASE.map((item, index) => phoneMarkup(item, index)).join('')}
          </div>

          <button class="home__nav home__nav--next" type="button" aria-label="Siguiente ejemplo">
            <span aria-hidden="true">›</span>
          </button>

          <p class="home__carousel-label" data-role="label"></p>
        </div>
      </section>

      <p class="home__foot">Bodas · cumpleaños · bautizos · baby shower · quinceaños</p>
    </main>
  `;

  const stage = host.querySelector<HTMLElement>('.home__stage')!;
  const phones = Array.from(host.querySelectorAll<HTMLElement>('.home__phone'));
  const label = host.querySelector<HTMLElement>('[data-role="label"]')!;
  const prev = host.querySelector<HTMLButtonElement>('.home__nav--prev')!;
  const next = host.querySelector<HTMLButtonElement>('.home__nav--next')!;

  const render = (): void => {
    const count = SHOWCASE.length;
    phones.forEach((phone, index) => {
      const offset = circularOffset(index, active, count);
      phone.dataset.offset = String(offset);
      phone.setAttribute('aria-hidden', offset === 0 ? 'false' : 'true');
      const link = phone.querySelector<HTMLAnchorElement>('a.home__phone-frame');
      if (link) link.tabIndex = offset === 0 ? 0 : -1;
    });

    const current = SHOWCASE[active];
    label.textContent = current.soon ? `${current.label} · próximamente` : current.label;
  };

  const go = (delta: number): void => {
    active = (active + delta + SHOWCASE.length) % SHOWCASE.length;
    render();
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  host.querySelector('.home__carousel')!.addEventListener('keydown', (event) => {
    if (!(event instanceof KeyboardEvent)) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    }
  });

  let pointerX: number | null = null;
  stage.addEventListener('pointerdown', (event) => {
    pointerX = event.clientX;
  });
  stage.addEventListener('pointerup', (event) => {
    if (pointerX === null) return;
    const delta = event.clientX - pointerX;
    pointerX = null;
    if (Math.abs(delta) < 40) return;
    go(delta < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => {
    pointerX = null;
  });

  phones.forEach((phone) => {
    phone.addEventListener('click', (event) => {
      const offset = Number(phone.dataset.offset ?? 0);
      if (offset === 0) return;
      event.preventDefault();
      go(offset);
    });
  });

  render();
}

function circularOffset(index: number, active: number, count: number): number {
  let offset = ((index - active) % count + count) % count;
  if (offset > count / 2) offset -= count;
  return offset;
}

function phoneMarkup(item: ShowcaseItem, index: number): string {
  const badge = item.soon
    ? `<span class="home__phone-badge home__phone-badge--soon">${escapeHtml(item.label)} · pronto</span>`
    : `<span class="home__phone-badge">${escapeHtml(item.label)}</span>`;

  const screen = `
    <span class="home__phone-notch" aria-hidden="true"></span>
    <span class="home__phone-screen">
      <img src="${item.image}" alt="" width="720" height="1280" draggable="false" />
      <span class="home__phone-veil" aria-hidden="true"></span>
      ${badge}
    </span>
  `;

  const body = item.href
    ? `<a class="home__phone-frame" href="${escapeHtml(item.href)}" aria-label="Abrir ejemplo de ${escapeHtml(item.label)}">${screen}</a>`
    : `<div class="home__phone-frame" aria-label="${escapeHtml(item.label)}, próximamente">${screen}</div>`;

  return `<article class="home__phone" data-index="${index}">${body}</article>`;
}
