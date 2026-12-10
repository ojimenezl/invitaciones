import type { VenueData } from '@domain/invitation/InvitationData';
import type { MapsLinkProvider } from '@domain/ports/MapsLinkProvider';
import { escapeHtml } from './html';
import './venue.css';

/** Name, time, address and a "how to get there" button for a venue. Reused by any card or summary. */
export function venueDetails(venue: VenueData, maps: MapsLinkProvider): string {
  const mapsUrl = maps.placeUrl(venue.mapsQuery ?? `${venue.name}, ${venue.address}`);
  return `
    <div class="venue">
      <h2 class="venue__name">${escapeHtml(venue.name)}</h2>
      <p class="venue__time">${escapeHtml(venue.time)} h</p>
      <p class="venue__address">${escapeHtml(venue.address)}</p>
      ${venue.notes ? `<p class="venue__notes">${escapeHtml(venue.notes)}</p>` : ''}
      <a class="venue__maps" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener">Cómo llegar</a>
    </div>
  `;
}
