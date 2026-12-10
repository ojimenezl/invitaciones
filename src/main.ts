import './presentation/styles/theme.css';
import './presentation/styles/paper.css';
import './presentation/styles/base.css';

import { invitationConfig } from '@content/invitation.config';
import { MASTER_ENDPOINT } from '@content/master.endpoint';
import { SHEETS_ENDPOINT } from '@content/sheets.endpoint';
import { ExperienceProgressService } from '@application/experience/ExperienceProgressService';
import { SubmitRsvp } from '@application/rsvp/SubmitRsvp';
import { Invitation } from '@domain/invitation/Invitation';
import type { InvitationData } from '@domain/invitation/InvitationData';
import { SceneFlow } from '@domain/experience/SceneFlow';
import { Soundtrack } from '@infrastructure/audio/Soundtrack';
import { WebAudioPlayer } from '@infrastructure/audio/WebAudioPlayer';
import { musicaBanquete, musicaCasa, musicaPista } from '@assets/musica';
import { CalendarLinks } from '@infrastructure/calendar/CalendarLinks';
import { GoogleMapsLinks } from '@infrastructure/maps/GoogleMapsLinks';
import { ConsoleRsvpRepository } from '@infrastructure/rsvp/ConsoleRsvpRepository';
import { GoogleSheetsRsvpRepository } from '@infrastructure/rsvp/GoogleSheetsRsvpRepository';
import { GoogleSheetsContentSource } from '@infrastructure/sheets/GoogleSheetsContentSource';
import { GoogleSheetsWeddingRegistry } from '@infrastructure/sheets/GoogleSheetsWeddingRegistry';
import { LocalStorageProgressRepository } from '@infrastructure/storage/LocalStorageProgressRepository';
import { readGuestName } from '@infrastructure/url/readGuestName';
import { readInvitationSlug } from '@infrastructure/url/readInvitationSlug';
import { extractDriveFileId, sheetsMediaFileUrl } from '@infrastructure/url/driveFileId';
import { InvitationBoot } from '@presentation/boot/InvitationBoot';
import { SceneDirector } from '@presentation/engine/SceneDirector';
import { mountHome } from '@presentation/home/HomePage';
import { escapeHtml } from '@presentation/ui/html';
import { createScenes } from '@scenes/index';

/** Temporary local map used only until the master Sheet /exec is configured. */
const DEV_SLUG_FALLBACK: Record<string, string> = {
  'ana-luis': SHEETS_ENDPOINT,
};

const stage = document.getElementById('app')!;

boot().catch((error) => {
  console.error(error);
  showBootError(stage, error instanceof Error ? error.message : 'No pudimos cargar la invitación.');
});

async function boot(): Promise<void> {
  const slug = readInvitationSlug();
  if (!slug) {
    mountHome(stage);
    return;
  }

  const audio = new WebAudioPlayer();
  // Sheet + only the opening music bed (full preload blocks phones on Wi‑Fi).
  const ready = loadWedding(slug).then(async ({ invitation, sheetsEndpoint }) => {
    const tracks = {
      casa: resolveMusicTrack(sheetsEndpoint, invitation.media.music?.casa, musicaCasa),
      banquete: resolveMusicTrack(sheetsEndpoint, invitation.media.music?.banquete, musicaBanquete),
      pista: resolveMusicTrack(sheetsEndpoint, invitation.media.music?.pista, musicaPista),
    };
    const soundtrack = new Soundtrack(audio, tracks);
    await soundtrack.preload('casa');
    return { invitation, sheetsEndpoint, soundtrack };
  });

  await InvitationBoot.play(stage, ready);
  const { invitation, sheetsEndpoint, soundtrack } = await ready;

  document.title = `${invitation.coupleNames} · Nuestra boda`;

  const scenes = createScenes();
  const flow = SceneFlow.create(scenes.map((scene) => scene.id));
  const progress = new ExperienceProgressService(invitation.id, new LocalStorageProgressRepository());
  const rsvpRepository = sheetsEndpoint
    ? new GoogleSheetsRsvpRepository(sheetsEndpoint)
    : invitation.rsvp.endpoint
      ? new GoogleSheetsRsvpRepository(invitation.rsvp.endpoint)
      : new ConsoleRsvpRepository();

  stage.replaceChildren();

  new SceneDirector(stage, flow, scenes, {
    invitation,
    guestName: readGuestName(),
    services: {
      audio,
      soundtrack,
      calendar: new CalendarLinks(),
      maps: new GoogleMapsLinks(),
      progress,
      submitRsvp: new SubmitRsvp(invitation, rsvpRepository, progress),
    },
  }).start(progress.hasCompletedExperience() ? 'resumen' : flow.first);
}

/** Drive download links work in a tab, but browsers block them inside audio elements; proxy via /exec. */
function resolveMusicTrack(endpoint: string, remote: string | undefined, fallback: string): string {
  const url = remote?.trim();
  if (!url) return fallback;
  if (extractDriveFileId(url)) return sheetsMediaFileUrl(endpoint, url);
  return url;
}

async function loadWedding(slug: string): Promise<{ invitation: Invitation; sheetsEndpoint: string }> {
  const sheetsEndpoint = await resolveWeddingEndpoint(slug);
  const data = await loadInvitationData(sheetsEndpoint);
  return { invitation: Invitation.fromData(data), sheetsEndpoint };
}

async function resolveWeddingEndpoint(slug: string): Promise<string> {
  if (MASTER_ENDPOINT) {
    return new GoogleSheetsWeddingRegistry(MASTER_ENDPOINT).resolve(slug);
  }

  const fallback = DEV_SLUG_FALLBACK[slug];
  if (fallback) {
    console.warn('MASTER_ENDPOINT vacío: usando mapa local de desarrollo para', slug);
    return fallback;
  }

  throw new Error(
    `No está configurado el Sheet maestro y no hay boda local para "${slug}". Despliega el maestro y pega su /exec en master.endpoint.ts.`,
  );
}

async function loadInvitationData(sheetsEndpoint: string): Promise<InvitationData> {
  const localFallback = (): InvitationData => ({
    ...invitationConfig,
    rsvp: { ...invitationConfig.rsvp, endpoint: sheetsEndpoint },
  });

  try {
    // Don't freeze the phone if Google Apps Script is slow / unreachable on Wi‑Fi.
    const SHEET_TIMEOUT_MS = 4500;
    const data = await Promise.race([
      new GoogleSheetsContentSource(sheetsEndpoint).load(),
      new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(new Error('Sheet timeout')), SHEET_TIMEOUT_MS);
      }),
    ]);
    return data;
  } catch (error) {
    console.warn('No se pudo leer el Sheet de la boda; usando datos locales de respaldo.', error);
    return localFallback();
  }
}

function showBootError(host: HTMLElement, message: string): void {
  host.innerHTML = `
    <div class="boot-error">
      <p>No pudimos cargar la invitación.</p>
      <p class="boot-error__hint">${escapeHtml(message)}</p>
      <button type="button" onclick="location.reload()">Reintentar</button>
    </div>
  `;
}
