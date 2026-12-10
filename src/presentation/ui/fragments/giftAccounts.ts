import type { BankAccountData } from '@domain/invitation/InvitationData';
import { copyToClipboard } from '../copyToClipboard';
import { escapeHtml } from '../html';
import './giftAccounts.css';

const COPY_LABEL = 'Copiar número';
const COPIED_FEEDBACK_MS = 2000;

export function giftAccountsHtml(accounts: BankAccountData[]): string {
  return accounts
    .map(
      (account, index) => `
      <div class="gift-account">
        <p class="gift-account__bank">${escapeHtml(account.bank)}</p>
        <p class="gift-account__holder">${escapeHtml(account.holder)}</p>
        <p class="gift-account__number">${escapeHtml(account.number)}</p>
        ${account.alias ? `<p class="gift-account__alias">Alias: ${escapeHtml(account.alias)}</p>` : ''}
        <button class="gift-account__copy" type="button" data-account="${index}">${COPY_LABEL}</button>
      </div>`,
    )
    .join('');
}

/** Wires the copy buttons rendered by `giftAccountsHtml`. Returns a cleanup function. */
export function bindCopyButtons(root: HTMLElement, accounts: BankAccountData[]): () => void {
  const timers: number[] = [];
  root.querySelectorAll<HTMLButtonElement>('.gift-account__copy').forEach((button) => {
    button.addEventListener('click', async () => {
      const account = accounts[Number(button.dataset.account)];
      const copied = await copyToClipboard(account.number.replace(/\s+/g, ''));
      button.classList.toggle('is-copied', copied);
      if (copied) {
        button.textContent = '¡Copiado!';
      } else {
        selectText(button.parentElement!.querySelector('.gift-account__number')!);
        button.textContent = 'Mantén pulsado el número para copiarlo';
      }
      timers.push(
        window.setTimeout(() => {
          button.textContent = COPY_LABEL;
          button.classList.remove('is-copied');
        }, COPIED_FEEDBACK_MS),
      );
    });
  });
  return () => timers.forEach((timer) => window.clearTimeout(timer));
}

function selectText(element: Element): void {
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}
