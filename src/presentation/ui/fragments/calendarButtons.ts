import type { Invitation } from '@domain/invitation/Invitation';
import type { CalendarLinkProvider } from '@domain/ports/CalendarLinkProvider';
import { escapeHtml } from '../html';
import './calendarButtons.css';

export function calendarButtons(invitation: Invitation, calendar: CalendarLinkProvider): string {
  const event = invitation.calendarEvent;
  const fileName = `boda-${invitation.couple.partnerA}-${invitation.couple.partnerB}.ics`.toLowerCase();
  return `
    <div class="calendar-buttons">
      <a class="calendar-buttons__link" href="${escapeHtml(calendar.googleCalendarUrl(event))}" target="_blank" rel="noopener">
        Google Calendar
      </a>
      <a class="calendar-buttons__link" href="${escapeHtml(calendar.icsFileUrl(event))}" download="${escapeHtml(fileName)}">
        iPhone / Outlook
      </a>
    </div>
  `;
}
