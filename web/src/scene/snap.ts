import { Vector2, type Material } from 'three';

/**
 * Shared uniforms for the low-fi vertex snap. `uSnapRes` is the internal render size; vertices
 * are rounded to that pixel grid (divided by `uSnapAmount`, so bigger = coarser = more wobble).
 */
export const vertexSnap = {
  uSnapRes: { value: new Vector2(1, 1) },
  uSnapOn: { value: 1 },
  uSnapAmount: { value: 1 },
};

const SNAP_DECLARATIONS = /* glsl */ `
uniform vec2 uSnapRes;
uniform float uSnapOn;
uniform float uSnapAmount;
`;

const SNAP_AFTER_PROJECTION = /* glsl */ `
#include <project_vertex>
if (uSnapOn > 0.5) {
  vec2 grid = uSnapRes * 0.5 / uSnapAmount;
  vec2 ndc = gl_Position.xy / gl_Position.w;
  gl_Position.xy = floor(ndc * grid + 0.5) / grid * gl_Position.w;
}
`;

/** Patches a built-in three.js material so its vertices snap to the screen's pixel grid. */
export function withVertexSnap<T extends Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, vertexSnap);
    shader.vertexShader =
      SNAP_DECLARATIONS +
      shader.vertexShader.replace('#include <project_vertex>', SNAP_AFTER_PROJECTION);
  };
  return material;
}
