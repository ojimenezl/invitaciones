import type { Attendance } from '../rsvp/Rsvp';

export interface ExperienceProgress {
  invitationId: string;
  completed: boolean;
  completedAt?: string;
  rsvp?: { attendance: Attendance; submittedAt: string };
}
