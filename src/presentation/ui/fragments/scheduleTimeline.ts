import type { ScheduleItemData } from '@domain/invitation/InvitationData';
import { escapeHtml } from '../html';
import './scheduleTimeline.css';

export function scheduleTimeline(schedule: ScheduleItemData[]): string {
  return `
    <ol class="schedule">
      ${schedule
        .map(
          (item) => `
        <li class="schedule__item">
          <span class="schedule__time">${escapeHtml(item.time)}</span>
          <span class="schedule__text">
            <span class="schedule__title">${escapeHtml(item.title)}</span>
            ${item.description ? `<span class="schedule__description">${escapeHtml(item.description)}</span>` : ''}
          </span>
        </li>`,
        )
        .join('')}
    </ol>
  `;
}
