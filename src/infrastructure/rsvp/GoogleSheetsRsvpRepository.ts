import type { RsvpRepository } from '@domain/ports/RsvpRepository';
import type { Rsvp } from '@domain/rsvp/Rsvp';

const TIMEOUT_MS = 15000;

/**
 * Sends the answer to the Apps Script web app (see `integrations/google-sheets/Code.gs`).
 * `text/plain` keeps it a "simple" CORS request, which Apps Script accepts without a preflight.
 */
export class GoogleSheetsRsvpRepository implements RsvpRepository {
  constructor(private readonly endpoint: string) {}

  async submit(rsvp: Rsvp): Promise<void> {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          nombre: rsvp.name,
          asiste: rsvp.attendance,
          acompanantes: rsvp.companions,
          nombresAcompanantes: rsvp.companionNames,
          telefono: rsvp.phone,
          alergias: rsvp.allergies,
          cancion: rsvp.song,
          mensaje: rsvp.message,
          invitacion: rsvp.invitationId,
        }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!result.ok) throw new Error(result.error ?? 'Respuesta inválida del servidor');
    } finally {
      window.clearTimeout(timeout);
    }
  }
}
