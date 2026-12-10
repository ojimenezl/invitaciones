import type { Invitation } from '@domain/invitation/Invitation';
import type { CardOptions } from '@presentation/ui/Card';
import { bindCopyButtons, giftAccountsHtml } from '@presentation/ui/fragments/giftAccounts';
import { escapeHtml } from '@presentation/ui/html';

export function giftsCard(invitation: Invitation): CardOptions {
  const { message, accounts } = invitation.gifts;
  return {
    className: 'card--gifts',
    content: `
      <p class="card__eyebrow">Regalos</p>
      <h2>Mesa de regalos</h2>
      <p>${escapeHtml(message)}</p>
      ${giftAccountsHtml(accounts)}
    `,
    onMount: (body) => bindCopyButtons(body, accounts),
  };
}
