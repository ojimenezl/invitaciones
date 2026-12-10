import type { Invitation } from '@domain/invitation/Invitation';
import type { CalendarLinkProvider } from '@domain/ports/CalendarLinkProvider';
import type { CardOptions } from '@presentation/ui/Card';
import { mountCountdown } from '@presentation/ui/Countdown';
import { dateParts } from '@presentation/ui/formatDate';
import { calendarButtons } from '@presentation/ui/fragments/calendarButtons';
import { escapeHtml } from '@presentation/ui/html';

export function calendarCard(invitation: Invitation, calendar: CalendarLinkProvider): CardOptions {
  const { weekday, day, month, year } = dateParts(invitation.date.start, invitation.timezone);

  return {
    className: 'card--calendar',
    content: `
      <div class="calendar-page">
        <div class="calendar-page__month">${escapeHtml(month)} ${escapeHtml(year)}</div>
        <div class="calendar-page__day">
          <span>${escapeHtml(day)}</span>
          <span class="calendar-page__heart" aria-hidden="true">♥</span>
        </div>
        <div class="calendar-page__weekday">${escapeHtml(weekday)}</div>
      </div>

      <p class="card__eyebrow">Reserva la fecha</p>
      <h2>${escapeHtml(invitation.coupleNames)}</h2>
      <p>Ceremonia a las ${escapeHtml(invitation.ceremony.time)}</p>

      <p class="calendar-card__countdown-title">Faltan</p>
      <div class="calendar-card__countdown"></div>

      ${calendarButtons(invitation, calendar)}
    `,
    onMount: (body) => mountCountdown(body.querySelector('.calendar-card__countdown')!, invitation.date),
  };
}
