import type { Invitation } from '@domain/invitation/Invitation';
import type { CardOptions } from '@presentation/ui/Card';
import { menuDetails } from '@presentation/ui/fragments/menuDetails';

export function menuCard(invitation: Invitation): CardOptions {
  return {
    className: 'card--menu',
    content: `
      <p class="card__eyebrow">Menú</p>
      <h2>Banquete</h2>
      ${menuDetails(invitation.menu)}
    `,
  };
}
