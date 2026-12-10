import type { EventDate } from '@domain/invitation/EventDate';
import './countdown.css';

const UNITS = [
  { key: 'days', label: 'días' },
  { key: 'hours', label: 'horas' },
  { key: 'minutes', label: 'min' },
  { key: 'seconds', label: 'seg' },
] as const;

/** Live countdown to the event. Returns a cleanup function that stops the timer. */
export function mountCountdown(host: HTMLElement, date: EventDate, doneText = '¡Hoy es el gran día!'): () => void {
  host.classList.add('countdown');
  host.innerHTML = UNITS.map(
    ({ key, label }) => `
      <div class="countdown__unit">
        <span class="countdown__value" data-unit="${key}">00</span>
        <span class="countdown__label">${label}</span>
      </div>`,
  ).join('');

  const values = new Map(
    UNITS.map(({ key }) => [key, host.querySelector<HTMLSpanElement>(`[data-unit="${key}"]`)!]),
  );

  const update = () => {
    const countdown = date.countdownFrom(new Date());
    if (countdown.isOver) {
      host.classList.add('countdown--done');
      host.textContent = doneText;
      window.clearInterval(timer);
      return;
    }
    for (const { key } of UNITS) {
      values.get(key)!.textContent = String(countdown[key]).padStart(2, '0');
    }
  };

  const timer = window.setInterval(update, 1000);
  update();
  return () => window.clearInterval(timer);
}
