import { dormitorioArmarioAbierto as openWardrobe } from '@assets/escenas';
import type { Invitation } from '@domain/invitation/Invitation';
import type { CardOptions } from '@presentation/ui/Card';
import { dressCodeDetails } from '@presentation/ui/fragments/dressCodeDetails';

export function dressCodeCard(invitation: Invitation): CardOptions {
  return {
    className: 'card--dress-code',
    content: `
      <div class="dress-card__frame">
        <img src="${openWardrobe}" alt="Armario abierto" />
      </div>
      <p class="card__eyebrow">Código de vestimenta</p>
      ${dressCodeDetails(invitation.dressCode)}
    `,
  };
}
