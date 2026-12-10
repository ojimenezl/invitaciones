import type { RsvpRepository } from '@domain/ports/RsvpRepository';
import type { Rsvp } from '@domain/rsvp/Rsvp';

/** Test mode used when no endpoint is configured: nothing is sent anywhere. */
export class ConsoleRsvpRepository implements RsvpRepository {
  async submit(rsvp: Rsvp): Promise<void> {
    console.info('[Modo prueba] Confirmación no enviada:', rsvp);
  }
}
