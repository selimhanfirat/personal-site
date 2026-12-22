import { describe, expect, it } from 'vitest';
import { floorClearance } from './clearance';

/** How far below the camera the bottom edge of the near plane reaches, looking down at `pitch`. */
const nearPlaneDrop = (near: number, vFovDeg: number, pitchDeg: number): number => {
  const half = (vFovDeg * Math.PI) / 360;
  const pitch = (pitchDeg * Math.PI) / 180;
  return near * (Math.sin(pitch) + Math.tan(half) * Math.cos(pitch));
};

describe('floorClearance', () => {
  it('keeps the near plane above the floor for every lens and viewing angle', () => {
    for (let fov = 30; fov <= 170; fov += 5) {
      for (let pitch = -90; pitch <= 90; pitch += 2) {
        expect(nearPlaneDrop(1, fov, pitch)).toBeLessThan(floorClearance(1, fov));
      }
    }
  });

  it('needs more height for a wider lens', () => {
    expect(floorClearance(1, 140)).toBeGreaterThan(floorClearance(1, 70));
  });
});
