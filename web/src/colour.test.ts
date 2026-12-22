import { describe, expect, it } from 'vitest';
import { sceneColours } from './colour';
import { SCENE_COLOURS } from './config';

const lightness = (hex: string): number => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255);
};

describe('sceneColours', () => {
  it('is the default scene at hue 0 in light mode', () => {
    expect(sceneColours(0, false)).toEqual({ sky: SCENE_COLOURS.sky, floor: SCENE_COLOURS.floor });
  });

  it('comes back round after a full turn', () => {
    expect(sceneColours(360, false)).toEqual(sceneColours(0, false));
  });

  it('changes colour when turned', () => {
    expect(sceneColours(120, false).sky).not.toBe(SCENE_COLOURS.sky);
  });

  it('is darker in dark mode', () => {
    const light = sceneColours(40, false);
    const dark = sceneColours(40, true);
    expect(lightness(dark.sky)).toBeLessThan(lightness(light.sky));
    expect(lightness(dark.floor)).toBeLessThan(lightness(light.floor));
  });
});
