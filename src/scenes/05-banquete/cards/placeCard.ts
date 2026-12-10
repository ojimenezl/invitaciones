import type { Invitation } from '@domain/invitation/Invitation';
import type { MapsLinkProvider } from '@domain/ports/MapsLinkProvider';
import type { CardOptions } from '@presentation/ui/Card';
import { escapeHtml } from '@presentation/ui/html';
import { venueDetails } from '@presentation/ui/venueDetails';

export function placeCard(invitation: Invitation, guestName: string | null, maps: MapsLinkProvider): CardOptions {
  const nameTag = guestName
    ? `<p class="place-card__name">${escapeHtml(guestName)}</p>`
    : `<p class="place-card__name">Tu lugar</p>`;

  return {
    className: 'card--place',
    content: `
      ${nameTag}
      <p class="card__eyebrow">Celebración</p>
      ${venueDetails(invitation.reception, maps)}
    `,
  };
}
