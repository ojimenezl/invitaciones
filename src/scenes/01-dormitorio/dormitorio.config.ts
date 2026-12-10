import type { ExplorableSceneConfig } from '@presentation/engine/scene-types/ExplorableScene';
import { dormitorioPanorama as panorama } from '@assets/escenas';

/**
 * Pencil-sketch wedding stationery bedroom.
 * Tour order: window start → calendar → wardrobe → door (exit).
 * Positions are fractions of the image (0 = left/top, 1 = right/bottom).
 */
export const dormitorioConfig: ExplorableSceneConfig = {
  image: { src: panorama, width: 3840, height: 2160 },
  // Soft start on the morning window (center).
  start: { x: 0.5, y: 0.42 },
  startZoom: 1.15,
  entranceSweep: 'left-to-right',
  entranceSweepMs: 3000,
  hotspots: [
    {
      id: 'calendario',
      label: 'Calendario',
      area: { x: 0.84, y: 0.48, w: 0.08, h: 0.18 },
      zoom: 1.25,
    },
    {
      id: 'armario',
      label: 'Armario',
      area: { x: 0.02, y: 0.18, w: 0.22, h: 0.62 },
      zoom: 1.2,
    },
  ],
  exit: {
    id: 'puerta',
    label: 'Salir de casa',
    area: { x: 0.28, y: 0.22, w: 0.1, h: 0.55 },
    zoom: 1.2,
  },
};
