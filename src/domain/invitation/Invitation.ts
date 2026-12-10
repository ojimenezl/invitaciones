import { DomainError, requireText } from '../shared/DomainError';
import type { CalendarEvent } from './CalendarEvent';
import { EventDate } from './EventDate';
import type {
  BankAccountData,
  DressCodeData,
  InvitationData,
  InvitationMediaData,
  MenuCourseData,
  ScheduleItemData,
  VenueData,
} from './InvitationData';

const DEFAULT_MAX_COMPANIONS = 10;
const DEFAULT_QUESTION = '¿Bailas con nosotros?';
const DEFAULT_YES = '¡Sí, allí estaré!';
const DEFAULT_NO = 'No podré ir';
const DEFAULT_EXTRA_QUESTION = 'La canción que no puede faltar';

export class Invitation {
  private constructor(
    readonly id: string,
    readonly couple: { partnerA: string; partnerB: string },
    readonly date: EventDate,
    readonly timezone: string,
    readonly ceremony: VenueData,
    readonly reception: VenueData,
    readonly dressCode: DressCodeData,
    readonly menu: { courses: MenuCourseData[]; allergyNote: string },
    readonly gifts: { message: string; accounts: BankAccountData[] },
    readonly schedule: ScheduleItemData[],
    readonly rsvp: {
      deadline: Date;
      endpoint: string;
      maxCompanions: number;
      question: string;
      yesLabel: string;
      noLabel: string;
      lead: string;
      extraQuestion: string;
    },
    readonly media: InvitationMediaData,
  ) {}

  static fromData(data: InvitationData): Invitation {
    const deadline = new Date(data.rsvp.deadline);
    if (Number.isNaN(deadline.getTime())) throw new DomainError('Fecha límite de confirmación inválida');
    if (data.schedule.length === 0) throw new DomainError('El cronograma no puede estar vacío');

    const maxCompanions = Math.trunc(data.rsvp.maxCompanions ?? DEFAULT_MAX_COMPANIONS);
    if (maxCompanions < 0 || maxCompanions > 20) {
      throw new DomainError('El máximo de acompañantes debe estar entre 0 y 20');
    }

    return new Invitation(
      requireText(data.id, 'id'),
      {
        partnerA: requireText(data.couple.partnerA, 'couple.partnerA'),
        partnerB: requireText(data.couple.partnerB, 'couple.partnerB'),
      },
      EventDate.create(data.date.start, data.date.end),
      requireText(data.date.timezone, 'date.timezone'),
      validateVenue(data.ceremony, 'ceremony'),
      validateVenue(data.reception, 'reception'),
      validateDressCode(data.dressCode),
      data.menu,
      data.gifts,
      data.schedule,
      {
        deadline,
        endpoint: (data.rsvp.endpoint ?? '').trim(),
        maxCompanions,
        question: (data.rsvp.question ?? DEFAULT_QUESTION).trim() || DEFAULT_QUESTION,
        yesLabel: (data.rsvp.yesLabel ?? DEFAULT_YES).trim() || DEFAULT_YES,
        noLabel: (data.rsvp.noLabel ?? DEFAULT_NO).trim() || DEFAULT_NO,
        lead: (data.rsvp.lead ?? '').trim(),
        extraQuestion: (data.rsvp.extraQuestion ?? DEFAULT_EXTRA_QUESTION).trim(),
      },
      normalizeMedia(data.media),
    );
  }

  get coupleNames(): string {
    return `${this.couple.partnerA} & ${this.couple.partnerB}`;
  }

  get calendarEvent(): CalendarEvent {
    return {
      uid: this.id,
      title: `Boda de ${this.coupleNames}`,
      description: `Ceremonia: ${this.ceremony.time} en ${this.ceremony.name}. Celebración: ${this.reception.time} en ${this.reception.name}.`,
      location: `${this.ceremony.name}, ${this.ceremony.address}`,
      start: this.date.start,
      end: this.date.end,
    };
  }

  isRsvpOpen(now: Date): boolean {
    return now <= this.rsvp.deadline;
  }
}

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function validateDressCode(dressCode: DressCodeData): DressCodeData {
  requireText(dressCode.title, 'dressCode.title');
  const invalid = (dressCode.suggestedPalette ?? []).find((color) => !HEX_COLOR.test(color));
  if (invalid) throw new DomainError(`Color de la paleta inválido: ${invalid} (usa formato #rrggbb)`);
  return dressCode;
}

function validateVenue(venue: VenueData, field: string): VenueData {
  requireText(venue.name, `${field}.name`);
  requireText(venue.address, `${field}.address`);
  requireText(venue.time, `${field}.time`);
  return venue;
}

function normalizeMedia(media: InvitationMediaData | undefined): InvitationMediaData {
  const music = media?.music ?? {};
  return {
    music: {
      casa: (music.casa ?? '').trim() || undefined,
      banquete: (music.banquete ?? '').trim() || undefined,
      pista: (music.pista ?? '').trim() || undefined,
    },
    couplePhotos: (media?.couplePhotos ?? []).map((url) => url.trim()).filter(Boolean),
  };
}
