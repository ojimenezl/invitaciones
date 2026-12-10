import type { ExplorableSceneConfig } from '@presentation/engine/scene-types/ExplorableScene';
import { iglesiaPuertaPanorama as panorama } from '@assets/escenas';

/** Arrival at the church facade: the door is the only interactive exit. */
export const iglesiaPuertaConfig: ExplorableSceneConfig = {
  image: { src: panorama, width: 3840, height: 2160 },
  start: { x: 0.5, y: 0.55 },
  startZoom: 1.1,
  entranceSweep: 'left-to-right',
  entranceSweepMs: 3200,
  hotspots: [],
  exit: {
    id: 'puerta',
    label: 'Entrar a la iglesia',
    area: { x: 0.43, y: 0.42, w: 0.14, h: 0.45 },
    zoom: 1.2,
  },
};
