import type { MapsLinkProvider } from '@domain/ports/MapsLinkProvider';

export class GoogleMapsLinks implements MapsLinkProvider {
  placeUrl(query: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
}
