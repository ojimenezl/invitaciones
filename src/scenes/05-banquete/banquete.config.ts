import type { ExplorableSceneConfig } from '@presentation/engine/scene-types/ExplorableScene';
import { banquetePanorama as panorama } from '@assets/escenas';

/** Seated at the banquet: the plate opens the menu; the place card opens the venue card. */
export const banqueteConfig: ExplorableSceneConfig = {
  image: { src: panorama, width: 3840, height: 2160 },
  start: { x: 0.48, y: 0.55 },
  startZoom: 1.15,
  entranceSweep: 'top-to-bottom',
  entranceSweepMs: 2800,
  sequentialHotspots: true,
  hotspots: [
    {
      id: 'plato',
      label: 'Menú',
      area: { x: 0.32, y: 0.55, w: 0.32, h: 0.4 },
      zoom: 1.2,
    },
    {
      // Folded place card sitting on the center of the plate.
      id: 'tarjeta',
      label: 'Tu lugar',
      area: { x: 0.43, y: 0.62, w: 0.12, h: 0.12 },
      zoom: 1.4,
    },
  ],
};
