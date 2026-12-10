import type { Invitation } from '@domain/invitation/Invitation';
import type { MapsLinkProvider } from '@domain/ports/MapsLinkProvider';
import type { CardOptions } from '@presentation/ui/Card';
import { escapeHtml } from '@presentation/ui/html';
import { venueDetails } from '@presentation/ui/venueDetails';

export function programCard(invitation: Invitation, maps: MapsLinkProvider): CardOptions {
  return {
    className: 'card--program',
    content: `
      <p class="card__eyebrow">Ceremonia</p>
      <p class="program-card__couple">${escapeHtml(invitation.coupleNames)}</p>
      <div class="program-card__divider"></div>
      ${venueDetails(invitation.ceremony, maps)}
    `,
  };
}
