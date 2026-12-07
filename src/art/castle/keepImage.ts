/**
 * Placement of keep stages that come from image files (docs/GRAFIK-AUSTAUSCHEN.md, section 7).
 *
 * The painted stages show the whole building with its own door at the lower right and fill the full
 * 300 x 660 box. Drawn at full size their wall would reach far onto the road, so they are drawn
 * smaller: the wall's right edge ends at the gate's outer face (WORLD.gateX) and the painted door
 * takes the place of the separate gate picture. The tower's left part stays beyond the screen edge,
 * as with the built-in keep. A slight extra height (scaleY) lifts the towers under the upper slots;
 * at 5 % it does not show in the drawing.
 *
 * Used by the keep in the fight (src/render/castleView.ts) and by the picture in the Keep Shop
 * (src/ui/screens/keep.ts). `cracksX`/`cracksY` move the crack overlay of the old gate onto the
 * painted door (bottom-left corner of the 74 x 150 crack picture).
 */
import { WORLD } from '../../config/field';

export const KEEP_IMAGE = { x: -70, footY: 640, scale: 0.9, scaleY: 0.95, cracksX: WORLD.gateX - 101, cracksY: 632 } as const;

/** The built-in keep: drawn at its own size from the same corner. */
export const KEEP_BUILT_IN = { x: -40, footY: 640, scale: 1, scaleY: 1 } as const;
