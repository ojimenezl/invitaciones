const MAX_NAME_LENGTH = 40;

/** Reads the guest name from links like `?invitado=Maria`. */
export function readGuestName(search: string = window.location.search): string | null {
  const name = new URLSearchParams(search).get('invitado')?.trim();
  return name ? name.slice(0, MAX_NAME_LENGTH) : null;
}
