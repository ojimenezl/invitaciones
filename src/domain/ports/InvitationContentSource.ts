import type { InvitationData } from '../invitation/InvitationData';

/** Loads the editable invitation texts (typically from the couple's Google Sheet). */
export interface InvitationContentSource {
  load(): Promise<InvitationData>;
}
