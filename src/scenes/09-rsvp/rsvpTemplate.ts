import type { Attendance } from '@domain/rsvp/Rsvp';
import { escapeHtml } from '@presentation/ui/html';

export interface RsvpTemplateData {
  deadline: string;
  guestName: string | null;
  previousAnswer: Attendance | null;
  maxCompanions: number;
  question: string;
  yesLabel: string;
  noLabel: string;
  lead: string;
  extraQuestion: string;
}

export function askStep({
  deadline,
  previousAnswer,
  question,
  yesLabel,
  noLabel,
  lead,
}: RsvpTemplateData): string {
  const previous = previousAnswer
    ? `<p class="rsvp__previous">Ya nos respondiste: <strong>${previousAnswer === 'Sí' ? 'asistirás' : 'no podrás venir'}</strong>. Puedes cambiar tu respuesta.</p>`
    : '';
  const leadText = lead || `Confírmanos antes del ${deadline}.`;
  return `
    <div class="rsvp__step" data-step="ask">
      <p class="rsvp__eyebrow">Confirmación de asistencia</p>
      <h2 class="rsvp__title">${escapeHtml(question)}</h2>
      <p class="rsvp__lead">${escapeHtml(leadText)}</p>
      ${previous}
      <div class="rsvp__choices">
        <button class="rsvp__choice rsvp__choice--yes" type="button" data-choice="Sí">${escapeHtml(yesLabel)}</button>
        <button class="rsvp__choice" type="button" data-choice="No">${escapeHtml(noLabel)}</button>
      </div>
      <button class="rsvp__summary" type="button" data-action="summary">Ver resumen</button>
      <button class="rsvp__link" type="button" data-action="later">Responder más tarde</button>
    </div>
  `;
}

export function closedStep(): string {
  return `
    <div class="rsvp__step" data-step="closed">
      <p class="rsvp__eyebrow">Confirmación de asistencia</p>
      <h2 class="rsvp__title">El plazo terminó</h2>
      <p class="rsvp__lead">Si necesitas avisarnos de algo, escríbenos directamente.</p>
      <button class="rsvp__submit" type="button" data-action="later">Ver resumen</button>
    </div>
  `;
}

export function formStep({ guestName, maxCompanions, extraQuestion }: RsvpTemplateData): string {
  const companionOptions = Array.from(
    { length: maxCompanions + 1 },
    (_, n) => `<option value="${n}">${n === 0 ? 'Solo yo' : `Yo + ${n}`}</option>`,
  ).join('');

  const extraField = extraQuestion
    ? `
      <label class="rsvp__field" data-only="Sí">
        <span>${escapeHtml(extraQuestion)}</span>
        <input name="song" type="text" maxlength="150" placeholder="Opcional" />
      </label>`
    : '';

  return `
    <form class="rsvp__step rsvp__form" data-step="form" hidden novalidate>
      <h2 class="rsvp__title rsvp__title--small" data-role="form-title"></h2>

      <label class="rsvp__field">
        <span>Tu nombre y apellido</span>
        <input name="name" type="text" autocomplete="name" required maxlength="80" value="${escapeHtml(guestName ?? '')}" />
      </label>

      <div data-only="Sí">
        <label class="rsvp__field">
          <span>¿Cuántos vienen?</span>
          <select name="companions">${companionOptions}</select>
        </label>
        <div class="rsvp__companions" data-role="companion-names" hidden></div>
        <label class="rsvp__field">
          <span>Alergias o restricciones de comida</span>
          <input name="allergies" type="text" maxlength="300" placeholder="Opcional" />
        </label>
      </div>

      <label class="rsvp__field">
        <span>Teléfono</span>
        <input name="phone" type="tel" autocomplete="tel" maxlength="30" placeholder="Opcional" />
      </label>
      ${extraField}
      <label class="rsvp__field">
        <span>Mensaje para los novios</span>
        <textarea name="message" rows="3" maxlength="500" placeholder="Opcional"></textarea>
      </label>

      <label class="rsvp__trap" aria-hidden="true">
        Sitio web <input name="website" type="text" tabindex="-1" autocomplete="off" />
      </label>

      <p class="rsvp__error" role="alert" hidden></p>
      <button class="rsvp__submit" type="submit">Enviar respuesta</button>
      <button class="rsvp__link" type="button" data-action="back">Volver</button>
    </form>
  `;
}

export function doneStep(): string {
  return `
    <div class="rsvp__step" data-step="done" hidden>
      <p class="rsvp__eyebrow">¡Gracias!</p>
      <h2 class="rsvp__title" data-role="done-title"></h2>
      <p class="rsvp__lead" data-role="done-text"></p>
      <button class="rsvp__submit" type="button" data-action="later">Ver resumen</button>
    </div>
  `;
}
