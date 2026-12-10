import { DomainError } from '../shared/DomainError';

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isOver: boolean;
}

export class EventDate {
  private constructor(
    readonly start: Date,
    readonly end: Date,
  ) {}

  static create(startIso: string, endIso: string): EventDate {
    const start = new Date(startIso);
    const end = new Date(endIso);
    if (Number.isNaN(start.getTime())) throw new DomainError(`Fecha de inicio inválida: ${startIso}`);
    if (Number.isNaN(end.getTime())) throw new DomainError(`Fecha de fin inválida: ${endIso}`);
    if (end <= start) throw new DomainError('La fecha de fin debe ser posterior a la de inicio');
    return new EventDate(start, end);
  }

  countdownFrom(now: Date): Countdown {
    const diff = this.start.getTime() - now.getTime();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true };
    const totalSeconds = Math.floor(diff / 1000);
    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
      isOver: false,
    };
  }
}
