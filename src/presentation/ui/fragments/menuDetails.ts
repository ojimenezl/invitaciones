import type { InvitationData } from '@domain/invitation/InvitationData';
import { escapeHtml } from '../html';
import './menuDetails.css';

export function menuDetails({ courses, allergyNote }: InvitationData['menu']): string {
  return `
    <ol class="menu-details">
      ${courses
        .map(
          (course) => `
        <li class="menu-details__course">
          <span class="menu-details__name">${escapeHtml(course.name)}</span>
          <span class="menu-details__description">${escapeHtml(course.description)}</span>
        </li>`,
        )
        .join('')}
    </ol>
    <p class="menu-details__allergies">${escapeHtml(allergyNote)}</p>
  `;
}
