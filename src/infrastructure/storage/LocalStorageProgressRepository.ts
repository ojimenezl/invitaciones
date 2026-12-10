import type { ExperienceProgress } from '@domain/experience/ExperienceProgress';
import type { ProgressRepository } from '@domain/ports/ProgressRepository';

const key = (invitationId: string) => `invitacion:${invitationId}:progreso`;

/** Storage can be unavailable (private mode, in-app browsers): the experience then simply starts from the beginning. */
export class LocalStorageProgressRepository implements ProgressRepository {
  load(invitationId: string): ExperienceProgress | null {
    try {
      const raw = window.localStorage.getItem(key(invitationId));
      return raw ? (JSON.parse(raw) as ExperienceProgress) : null;
    } catch {
      return null;
    }
  }

  save(progress: ExperienceProgress): void {
    try {
      window.localStorage.setItem(key(progress.invitationId), JSON.stringify(progress));
    } catch {
      // Not being able to remember progress must never break the invitation.
    }
  }
}
