import type { InvitationData } from '@domain/invitation/InvitationData';
import type { InvitationContentSource } from '@domain/ports/InvitationContentSource';

interface SheetsContentResponse {
  ok: boolean;
  content?: InvitationData & {
    rsvp: InvitationData['rsvp'] & {
      maxCompanions?: number;
      question?: string;
      yesLabel?: string;
      noLabel?: string;
      lead?: string;
      extraQuestion?: string;
    };
  };
  error?: string;
}

const TIMEOUT_MS = 12000;

/** Reads invitation texts from the Apps Script web app attached to the couple's Sheet. */
export class GoogleSheetsContentSource implements InvitationContentSource {
  constructor(private readonly endpoint: string) {}

  async load(): Promise<InvitationData> {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(this.endpoint, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as SheetsContentResponse;
      if (!payload.ok || !payload.content) {
        throw new Error(payload.error ?? 'El Sheet no devolvió contenido');
      }

      // The Sheet owns the texts; this same /exec URL is the RSVP endpoint.
      return {
        ...payload.content,
        rsvp: {
          ...payload.content.rsvp,
          endpoint: this.endpoint,
        },
      };
    } finally {
      window.clearTimeout(timeout);
    }
  }
}
