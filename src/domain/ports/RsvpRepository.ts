import type { Rsvp } from '../rsvp/Rsvp';

export interface RsvpRepository {
  submit(rsvp: Rsvp): Promise<void>;
}
