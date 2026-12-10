import './skipButton.css';

/** Always-available shortcut for guests who prefer to go straight to the information. */
export class SkipButton {
  private readonly button: HTMLButtonElement;

  constructor(host: HTMLElement, onSkip: () => void, label = 'Saltar al resumen') {
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'skip-button';
    this.button.textContent = label;
    this.button.hidden = true;
    this.button.addEventListener('click', onSkip);
    host.appendChild(this.button);
  }

  setVisible(visible: boolean): void {
    this.button.hidden = !visible;
  }
}
