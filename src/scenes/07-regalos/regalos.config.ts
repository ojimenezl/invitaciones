import type { ExplorableSceneConfig } from '@presentation/engine/scene-types/ExplorableScene';
import { regalosPanorama as panorama } from '@assets/escenas';

/** Gift table: the central box opens the bank details card. */
export const regalosConfig: ExplorableSceneConfig = {
  image: { src: panorama, width: 3840, height: 2160 },
  start: { x: 0.5, y: 0.52 },
  startZoom: 1.1,
  entranceSweep: 'right-to-left',
  entranceSweepMs: 2800,
  hotspots: [
    {
      id: 'caja',
      label: 'Caja de regalos',
      area: { x: 0.38, y: 0.28, w: 0.24, h: 0.45 },
      zoom: 1.2,
    },
  ],
};
