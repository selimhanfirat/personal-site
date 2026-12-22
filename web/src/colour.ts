import { Color } from 'three';
import { SCENE_COLOURS } from './config';

export interface SceneColours {
  sky: string;
  floor: string;
}

const hsl = { h: 0, s: 0, l: 0 };

/** Rotates `hex` around the colour wheel by `hue` degrees; `dark` drops it to a night tone. */
function turn(hex: string, hue: number, dark: boolean, darkLightness: number): string {
  const c = new Color(hex);
  c.getHSL(hsl);
  const h = (((hsl.h + hue / 360) % 1) + 1) % 1;
  if (dark) c.setHSL(h, hsl.s * 0.55, darkLightness);
  else c.setHSL(h, hsl.s, hsl.l);
  return `#${c.getHexString()}`;
}

/**
 * The colour dial: sky (and fog) and floor turn around the colour wheel together, so every
 * position keeps the same relationship between them. Hue 0 in light mode is the default scene.
 * The letters are not touched.
 */
export function sceneColours(hue: number, dark: boolean): SceneColours {
  if (!dark && hue % 360 === 0) return { sky: SCENE_COLOURS.sky, floor: SCENE_COLOURS.floor };
  return {
    sky: turn(SCENE_COLOURS.sky, hue, dark, 0.12),
    floor: turn(SCENE_COLOURS.floor, hue, dark, 0.08),
  };
}
