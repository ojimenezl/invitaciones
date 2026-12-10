import { DomainError, requireText } from '../shared/DomainError';

export const DEFAULT_MAX_COMPANIONS = 10;

export type Attendance = 'Sí' | 'No';

export interface RsvpInput {
  name: string;
  attendance: Attendance;
  companions?: number;
  companionNames?: string;
  phone?: string;
  allergies?: string;
  song?: string;
  message?: string;
}

export class Rsvp {
  private constructor(
    readonly invitationId: string,
    readonly name: string,
    readonly attendance: Attendance,
    readonly companions: number,
    readonly companionNames: string,
    readonly phone: string,
    readonly allergies: string,
    readonly song: string,
    readonly message: string,
  ) {}

  static create(
    invitationId: string,
    input: RsvpInput,
    maxCompanions: number = DEFAULT_MAX_COMPANIONS,
  ): Rsvp {
    const name = requireText(input.name, 'nombre');
    const attends = input.attendance === 'Sí';
    const companions = attends ? Math.trunc(input.companions ?? 0) : 0;
    if (companions < 0 || companions > maxCompanions) {
      throw new DomainError(`El número de acompañantes debe estar entre 0 y ${maxCompanions}`);
    }

    return new Rsvp(
      invitationId,
      name,
      input.attendance,
      companions,
      attends ? (input.companionNames ?? '').trim() : '',
      (input.phone ?? '').trim(),
      attends ? (input.allergies ?? '').trim() : '',
      attends ? (input.song ?? '').trim() : '',
      (input.message ?? '').trim(),
    );
  }

  get attends(): boolean {
    return this.attendance === 'Sí';
  }
}
