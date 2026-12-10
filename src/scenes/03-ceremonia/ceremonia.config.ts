import type { ExplorableSceneConfig } from '@presentation/engine/scene-types/ExplorableScene';
import { ceremoniaPanorama as panorama } from '@assets/escenas';

/**
 * Seated in the church: start looking at the couple, then the camera lowers to the program.
 * Positions are fractions of the image (0 = left/top, 1 = right/bottom).
 */
export const ceremoniaConfig: ExplorableSceneConfig = {
  image: { src: panorama, width: 3840, height: 2160 },
  start: { x: 0.5, y: 0.32 },
  startZoom: 1.15,
  entranceSweep: 'top-to-bottom',
  entranceSweepMs: 3000,
  hotspots: [
    {
      id: 'programa',
      label: 'Programa',
      area: { x: 0.4, y: 0.7, w: 0.2, h: 0.22 },
      zoom: 1.25,
    },
  ],
};

/** Time the guest looks at the couple before the camera lowers to the program. */
export const ALTAR_GAZE_MS = 2500;
