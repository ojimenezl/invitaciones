export interface MapsLinkProvider {
  /** Link that opens the place in a maps app, ready to get directions. */
  placeUrl(query: string): string;
}
