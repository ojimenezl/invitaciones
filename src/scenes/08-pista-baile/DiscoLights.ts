import './discoLights.css';

/** Colored moving spots and rotating sparkles over the dance floor, pure CSS. */
export class DiscoLights {
  private readonly element: HTMLDivElement;

  constructor(host: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'disco-lights';
    this.element.innerHTML = `
      <span class="disco-lights__spot disco-lights__spot--pink"></span>
      <span class="disco-lights__spot disco-lights__spot--cyan"></span>
      <span class="disco-lights__spot disco-lights__spot--gold"></span>
      <span class="disco-lights__spot disco-lights__spot--violet"></span>
      <span class="disco-lights__sparkles"></span>
    `;
    host.appendChild(this.element);
  }

  destroy(): void {
    this.element.remove();
  }
}
