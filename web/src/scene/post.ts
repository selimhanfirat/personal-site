import {
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Texture,
} from 'three';

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = /* glsl */ `
uniform sampler2D tScene;
uniform float uLevels;
uniform float uDither;
uniform float uVignette;
uniform vec3 uShade;
varying vec2 vUv;

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  mat4 m = mat4( 0.0,  8.0,  2.0, 10.0,
                12.0,  4.0, 14.0,  6.0,
                 3.0, 11.0,  1.0,  9.0,
                15.0,  7.0, 13.0,  5.0);
  return (m[y][x] + 0.5) / 16.0;
}

void main() {
  vec3 c = texture2D(tScene, vUv).rgb;
  c = pow(max(c, 0.0), vec3(1.0 / 2.2));                     // linear -> display

  vec2 q = (vUv - vec2(0.5, 0.52)) * vec2(1.0, 1.25);
  c = mix(c, uShade, smoothstep(0.30, 0.85, length(q)) * uVignette);

  if (uDither > 0.5) {                                       // ordered dither + colour crush
    float d = bayer4(gl_FragCoord.xy) - 0.5;
    c = floor(c * uLevels + d + 0.5) / uLevels;
  }
  gl_FragColor = vec4(c, 1.0);
}
`;

/** Full-screen pass that turns the low-res scene render into the final, crunchy image. */
export class PostPass {
  readonly scene = new Scene();
  readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly material: ShaderMaterial;

  constructor(input: Texture) {
    this.material = new ShaderMaterial({
      uniforms: {
        tScene: { value: input },
        uLevels: { value: 20 },
        uDither: { value: 1 },
        uVignette: { value: 0 },
        uShade: { value: new Color(0x140a20) },
      },
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    this.scene.add(new Mesh(new PlaneGeometry(2, 2), this.material));
  }

  set(opts: { dither: boolean; levels: number; vignette: number }): void {
    const u = this.material.uniforms;
    (u.uDither as { value: number }).value = opts.dither ? 1 : 0;
    (u.uLevels as { value: number }).value = opts.levels;
    (u.uVignette as { value: number }).value = opts.vignette;
  }
}
