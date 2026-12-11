import './mobileBoda.css';

const DEMO_INVITE = '/ana-luis';
/** Logical CSS width of a typical phone — keeps invitation layout honest. */
const PHONE_WIDTH = 390;
const PHONE_RATIO = 19.2 / 9;

/** Desktop preview: CSS phone with the real invitation running inside. */
export function mountMobileBoda(host: HTMLElement): void {
  document.title = 'Vista móvil · Boda';

  host.innerHTML = `
    <main class="mobile-boda">
      <div class="mobile-boda__glow" aria-hidden="true"></div>

      <header class="mobile-boda__header">
        <div class="mobile-boda__intro">
          <p class="mobile-boda__eyebrow">Vista previa</p>
          <h1 class="mobile-boda__title">Así se ve en el móvil</h1>
        </div>
        <div class="mobile-boda__header-actions">
          <a class="mobile-boda__link" href="/">Volver a CIOMA</a>
          <a class="mobile-boda__link mobile-boda__link--solid" href="${DEMO_INVITE}">Abrir a pantalla completa</a>
        </div>
      </header>

      <div class="mobile-boda__stage">
        <div class="mobile-boda__scaler">
          <div
            class="mobile-boda__phone"
            role="presentation"
            style="width:${PHONE_WIDTH}px;height:${PHONE_WIDTH * PHONE_RATIO}px"
          >
            <div class="mobile-boda__bezel">
              <div class="mobile-boda__notch" aria-hidden="true"></div>
              <div class="mobile-boda__screen">
                <iframe
                  class="mobile-boda__frame"
                  src="${DEMO_INVITE}"
                  title="Invitación de boda en vista móvil"
                  loading="eager"
                  allow="autoplay; clipboard-write"
                ></iframe>
              </div>
              <div class="mobile-boda__home" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  `;

  const stage = host.querySelector<HTMLElement>('.mobile-boda__stage');
  const scaler = host.querySelector<HTMLElement>('.mobile-boda__scaler');
  const phone = host.querySelector<HTMLElement>('.mobile-boda__phone');
  if (!stage || !scaler || !phone) return;

  const fit = (): void => {
    const phoneW = PHONE_WIDTH;
    const phoneH = PHONE_WIDTH * PHONE_RATIO;
    const scale = Math.min(stage.clientWidth / phoneW, stage.clientHeight / phoneH, 1.35);
    // Layout box matches the visual size so the phone never covers the header.
    scaler.style.width = `${phoneW * scale}px`;
    scaler.style.height = `${phoneH * scale}px`;
    phone.style.transform = `scale(${scale})`;
  };

  fit();
  new ResizeObserver(fit).observe(stage);
}
