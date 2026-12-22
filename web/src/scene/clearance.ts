/** Extra height above the strict minimum, in world units. */
const MARGIN = 1;

/**
 * How high above the floor the camera must stay so its near plane never dips below the floor.
 * Otherwise the floor right in front of the lens gets clipped away and the sky shows through.
 *
 * Looking down at angle θ, the bottom edge of the near plane sits
 * `near · (sin θ + tan(fov/2) · cos θ)` below the camera. Over all θ that is at most
 * `near / cos(fov/2)`, so staying above that (plus a margin) is safe for any viewing angle.
 */
export function floorClearance(near: number, vFovDeg: number): number {
  const half = (Math.min(vFovDeg, 179) * Math.PI) / 360;
  return near / Math.cos(half) + MARGIN;
}
