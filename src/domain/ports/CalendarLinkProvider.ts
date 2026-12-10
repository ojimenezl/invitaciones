import type { CalendarEvent } from '../invitation/CalendarEvent';

export interface CalendarLinkProvider {
  googleCalendarUrl(event: CalendarEvent): string;
  /** Link to an .ics file, used by Apple Calendar and Outlook. */
  icsFileUrl(event: CalendarEvent): string;
}
