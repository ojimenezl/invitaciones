import type { ExperienceProgress } from '@domain/experience/ExperienceProgress';
import type { ProgressRepository } from '@domain/ports/ProgressRepository';
import type { Attendance } from '@domain/rsvp/Rsvp';

/** Remembers on this device whether the guest already lived the experience and answered the RSVP. */
export class ExperienceProgressService {
  constructor(
    private readonly invitationId: string,
    private readonly repository: ProgressRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  hasCompletedExperience(): boolean {
    return this.load().completed;
  }

  markExperienceCompleted(): void {
    const progress = this.load();
    if (progress.completed) return;
    this.repository.save({ ...progress, completed: true, completedAt: this.now().toISOString() });
  }

  rsvpAttendance(): Attendance | null {
    return this.load().rsvp?.attendance ?? null;
  }

  recordRsvp(attendance: Attendance): void {
    this.repository.save({ ...this.load(), rsvp: { attendance, submittedAt: this.now().toISOString() } });
  }

  private load(): ExperienceProgress {
    return this.repository.load(this.invitationId) ?? { invitationId: this.invitationId, completed: false };
  }
}
