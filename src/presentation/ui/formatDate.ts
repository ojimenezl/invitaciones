export function formatLongDate(date: Date, timeZone: string): string {
  const text = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(date);
  return capitalize(text);
}

/** "15 de mayo de 2027" */
export function formatDayMonthYear(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(date);
}

export interface DateParts {
  weekday: string;
  day: string;
  month: string;
  year: string;
}

export function dateParts(date: Date, timeZone: string): DateParts {
  const parts = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    weekday: capitalize(part('weekday')),
    day: part('day'),
    month: capitalize(part('month')),
    year: part('year'),
  };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
