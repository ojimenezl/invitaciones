import gsap from 'gsap';
import type { Attendance, RsvpInput } from '@domain/rsvp/Rsvp';
import { DomainError } from '@domain/shared/DomainError';
import { CONFETTI, ParticleField } from '@presentation/engine/particles/ParticleField';
import type { Scene, SceneContext } from '@presentation/engine/Scene';
import { formatDayMonthYear } from '@presentation/ui/formatDate';
import { askStep, closedStep, doneStep, formStep } from './rsvpTemplate';
import './rsvp.css';

type Step = 'ask' | 'form' | 'done' | 'closed';

const NETWORK_ERROR = 'No pudimos enviar tu respuesta. Revisa tu conexión e inténtalo de nuevo.';

/** "¿Bailas con nosotros?": attendance answer sent to the couple's spreadsheet. */
export class RsvpScene implements Scene {
  readonly id = 'rsvp';
  private root: HTMLElement | null = null;
  private confetti: ParticleField | null = null;
  private attendance: Attendance = 'Sí';
  private mounted = false;

  mount(root: HTMLElement, context: SceneContext): void {
    this.root = root;
    this.mounted = true;
    const { invitation, guestName, services } = context;
    services.soundtrack.stop(900);
    const data = {
      deadline: formatDayMonthYear(invitation.rsvp.deadline, invitation.timezone),
      guestName,
      previousAnswer: services.progress.rsvpAttendance(),
      maxCompanions: invitation.rsvp.maxCompanions,
      question: invitation.rsvp.question,
      yesLabel: invitation.rsvp.yesLabel,
      noLabel: invitation.rsvp.noLabel,
      lead: invitation.rsvp.lead,
      extraQuestion: invitation.rsvp.extraQuestion,
    };

    const steps = services.submitRsvp.isOpen()
      ? askStep(data) + formStep(data) + doneStep()
      : closedStep();
    root.innerHTML = `<div class="rsvp"><div class="rsvp__panel">${steps}</div></div>`;
    gsap.from(root.querySelector('.rsvp__panel'), { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' });

    root.addEventListener('click', (event) => {
      const target = (event.target as Element).closest<HTMLElement>('[data-choice], [data-action]');
      if (!target) return;
      if (target.dataset.choice) this.openForm(target.dataset.choice as Attendance);
      if (target.dataset.action === 'later') context.next();
      if (target.dataset.action === 'summary') context.goTo('resumen');
      if (target.dataset.action === 'back') this.show('ask');
    });

    const form = root.querySelector<HTMLFormElement>('.rsvp__form');
    if (!form) return;
    form.querySelector<HTMLSelectElement>('[name="companions"]')?.addEventListener('change', () => {
      this.syncCompanionNameFields(form);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.submit(form, context);
    });
  }

  unmount(): void {
    this.mounted = false;
    this.confetti?.destroy();
    this.confetti = null;
    this.root = null;
  }

  private openForm(attendance: Attendance): void {
    this.attendance = attendance;
    const root = this.root!;
    root.querySelector('[data-role="form-title"]')!.textContent =
      attendance === 'Sí' ? '¡Qué alegría! Cuéntanos un poco más' : 'Te echaremos de menos';
    root.querySelectorAll<HTMLElement>('[data-only="Sí"]').forEach((element) => {
      element.hidden = attendance !== 'Sí';
    });
    const form = root.querySelector<HTMLFormElement>('.rsvp__form');
    if (form && attendance === 'Sí') this.syncCompanionNameFields(form);
    this.setError(null);
    this.show('form');
  }

  /** Shows one name input per companion when the guest picks "Yo + N". */
  private syncCompanionNameFields(form: HTMLFormElement): void {
    const companions = Number((form.elements.namedItem('companions') as HTMLSelectElement).value);
    const host = this.root!.querySelector<HTMLElement>('[data-role="companion-names"]')!;
    const previous = Array.from(host.querySelectorAll<HTMLInputElement>('input')).map((input) => input.value);

    if (companions === 0) {
      host.hidden = true;
      host.replaceChildren();
      return;
    }

    host.hidden = false;
    host.innerHTML = Array.from({ length: companions }, (_, index) => {
      const n = index + 1;
      const value = previous[index] ?? '';
      return `
        <label class="rsvp__field">
          <span>Nombre del acompañante ${n}</span>
          <input name="companionName${n}" type="text" required maxlength="80" value="${escapeAttr(value)}" />
        </label>
      `;
    }).join('');
  }

  private collectCompanionNames(form: HTMLFormElement, companions: number): string {
    if (companions <= 0) return '';
    return Array.from({ length: companions }, (_, index) => {
      const field = form.elements.namedItem(`companionName${index + 1}`) as HTMLInputElement | null;
      return (field?.value ?? '').trim();
    })
      .filter(Boolean)
      .join(', ');
  }

  private async submit(form: HTMLFormElement, { services }: SceneContext): Promise<void> {
    const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? '';

    // Bots fill every field, people never see this one.
    if (value('website')) {
      this.showDone();
      return;
    }

    const companions = this.attendance === 'Sí' ? Number(value('companions') || 0) : 0;
    const input: RsvpInput = {
      name: value('name'),
      attendance: this.attendance,
      companions,
      companionNames: this.collectCompanionNames(form, companions),
      phone: value('phone'),
      allergies: value('allergies'),
      song: value('song'),
      message: value('message'),
    };

    const button = form.querySelector<HTMLButtonElement>('.rsvp__submit')!;
    button.disabled = true;
    button.textContent = 'Enviando…';
    this.setError(null);

    try {
      await services.submitRsvp.execute(input);
      if (this.mounted) this.showDone();
    } catch (error) {
      if (!this.mounted) return;
      this.setError(error instanceof DomainError ? error.message : NETWORK_ERROR);
      if (!(error instanceof DomainError)) console.error('Error al enviar la confirmación', error);
    } finally {
      button.disabled = false;
      button.textContent = 'Enviar respuesta';
    }
  }

  private showDone(): void {
    const root = this.root!;
    const attends = this.attendance === 'Sí';
    root.querySelector('[data-role="done-title"]')!.textContent = attends
      ? '¡Nos vemos en la pista!'
      : 'Gracias por avisarnos';
    root.querySelector('[data-role="done-text"]')!.textContent = attends
      ? 'Hemos recibido tu confirmación. ¡Qué ganas de celebrarlo contigo!'
      : 'Hemos recibido tu respuesta. Te tendremos muy presente ese día.';
    this.show('done');
    if (attends) this.confetti = new ParticleField(root, CONFETTI);
  }

  private setError(message: string | null): void {
    const error = this.root!.querySelector<HTMLElement>('.rsvp__error');
    if (!error) return;
    error.textContent = message ?? '';
    error.hidden = !message;
  }

  private show(step: Step): void {
    this.root!.querySelectorAll<HTMLElement>('.rsvp__step').forEach((element) => {
      element.hidden = element.dataset.step !== step;
    });
    this.root!.querySelector('.rsvp')!.scrollTop = 0;
  }
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
