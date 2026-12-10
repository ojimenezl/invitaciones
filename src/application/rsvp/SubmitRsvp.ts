import type { Invitation } from '@domain/invitation/Invitation';
import type { RsvpRepository } from '@domain/ports/RsvpRepository';
import { Rsvp, type RsvpInput } from '@domain/rsvp/Rsvp';
import { DomainError } from '@domain/shared/DomainError';
import type { ExperienceProgressService } from '../experience/ExperienceProgressService';

export class SubmitRsvp {
  constructor(
    private readonly invitation: Invitation,
    private readonly repository: RsvpRepository,
    private readonly progress: ExperienceProgressService,
    private readonly now: () => Date = () => new Date(),
  ) {}

  isOpen(): boolean {
    return this.invitation.isRsvpOpen(this.now());
  }

  /** Throws `DomainError` for invalid input and any other error when the answer could not be sent. */
  async execute(input: RsvpInput): Promise<Rsvp> {
    if (!this.isOpen()) throw new DomainError('El plazo para confirmar asistencia ya terminó');
    const rsvp = Rsvp.create(this.invitation.id, input, this.invitation.rsvp.maxCompanions);
    await this.repository.submit(rsvp);
    this.progress.recordRsvp(rsvp.attendance);
    return rsvp;
  }
}
