import type { Scene } from '@presentation/engine/Scene';
import { IntroScene } from './00-intro/IntroScene';
import { DormitorioScene } from './01-dormitorio/DormitorioScene';
import { IglesiaPuertaScene } from './02-iglesia-puerta/IglesiaPuertaScene';
import { CeremoniaScene } from './03-ceremonia/CeremoniaScene';
import { SalidaIglesiaScene } from './04-salida-iglesia/SalidaIglesiaScene';
import { BanqueteScene } from './05-banquete/BanqueteScene';
import { BrindisScene } from './06-brindis/BrindisScene';
import { RegalosScene } from './07-regalos/RegalosScene';
import { PistaBaileScene } from './08-pista-baile/PistaBaileScene';
import { RsvpScene } from './09-rsvp/RsvpScene';
import { ResumenScene } from './10-resumen/ResumenScene';

/** Order of the experience. Adding, removing or reordering scenes is done here. */
export function createScenes(): Scene[] {
  return [
    new IntroScene(),
    new DormitorioScene(),
    new IglesiaPuertaScene(),
    new CeremoniaScene(),
    new SalidaIglesiaScene(),
    new BanqueteScene(),
    new BrindisScene(),
    new RegalosScene(),
    new PistaBaileScene(),
    new RsvpScene(),
    new ResumenScene(),
  ];
}
