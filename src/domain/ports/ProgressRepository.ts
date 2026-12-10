import type { ExperienceProgress } from '../experience/ExperienceProgress';

export interface ProgressRepository {
  load(invitationId: string): ExperienceProgress | null;
  save(progress: ExperienceProgress): void;
}
