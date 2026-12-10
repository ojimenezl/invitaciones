import type { Invitation } from '@domain/invitation/Invitation';
import type { CardOptions } from '@presentation/ui/Card';
import { scheduleTimeline } from '@presentation/ui/fragments/scheduleTimeline';

export function scheduleCard(invitation: Invitation): CardOptions {
  return {
    className: 'card--schedule',
    content: `
      <p class="card__eyebrow">La fiesta</p>
      <h2>Horario</h2>
      ${scheduleTimeline(invitation.schedule)}
    `,
  };
}
