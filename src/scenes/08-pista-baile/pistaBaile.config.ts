import type { ExplorableSceneConfig } from '@presentation/engine/scene-types/ExplorableScene';
import { pistaBailePanorama as panorama } from '@assets/escenas';

/** Dance floor: start looking at the floor, then the camera rises to the disco ball. */
export const pistaBaileConfig: ExplorableSceneConfig = {
  image: { src: panorama, width: 3840, height: 2160 },
  start: { x: 0.5, y: 0.72 },
  startZoom: 1.2,
  entranceSweep: 'bottom-to-top',
  entranceSweepMs: 3200,
  hotspots: [
    {
      id: 'bola',
      label: 'Bola de disco',
      // Centered on the disco ball in the current night panorama.
      area: { x: 0.531, y: 0.073, w: 0.09, h: 0.15 },
      zoom: 1.25,
    },
  ],
};

/** Time the guest watches the dance floor before the camera looks up to the disco ball. */
export const DANCE_FLOOR_GAZE_MS = 2000;
