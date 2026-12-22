import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshLambertMaterial,
  LinearMipmapLinearFilter,
  NearestFilter,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  type Scene,
} from 'three';
import type { Dials } from '../config';
import { withVertexSnap } from './snap';

/**
 * Coarse random-noise floor texture. `shimmer` leaves it unfiltered, so the distance sparkles
 * (jittery, tiring to look at); without it, distant texels are averaged by mipmaps while close
 * ones stay chunky.
 */
function noiseTexture(canvas: HTMLCanvasElement, shimmer: boolean): CanvasTexture {
  const tex = new CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(240, 240);
  tex.magFilter = NearestFilter;
  tex.minFilter = shimmer ? NearestFilter : LinearMipmapLinearFilter;
  tex.generateMipmaps = !shimmer;
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function noiseCanvas(size = 32): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2d canvas unavailable');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 150 + Math.random() * 60;
    img.data.set([v, v * 0.94, Math.min(255, v * 1.08), 255], i * 4);
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Everything around the word: sky, fog, floor and lights. */
export class World {
  private readonly background = new Color();
  private readonly fog = new Fog(0, 1, 2);
  private readonly noise = noiseCanvas();
  private readonly floorShimmer = noiseTexture(this.noise, true);
  private readonly floorCalm = noiseTexture(this.noise, false);
  private readonly floorMaterial = withVertexSnap(new MeshLambertMaterial());
  private readonly floor = new Mesh(new PlaneGeometry(9000, 9000, 64, 64), this.floorMaterial);
  private readonly ambient = new HemisphereLight(0xc4b8de, 0x231a30, 1);
  private readonly key = new DirectionalLight(0xe2d6ff, 1);
  private keyIntensity = 1;

  constructor(private readonly scene: Scene) {
    scene.background = this.background;
    this.floor.rotation.x = -Math.PI / 2;
    scene.add(this.floor, this.ambient, this.key);
  }

  apply(d: Dials): void {
    this.background.set(d.skyColor);
    this.fog.color.set(d.fogColor);
    this.fog.near = d.fogNear;
    this.fog.far = Math.max(d.fogFar, d.fogNear + 1);
    this.scene.fog = d.fog ? this.fog : null;

    this.floor.visible = d.floor;
    this.floorMaterial.color.set(d.floorColor);
    const map = d.floorTexture ? (d.floorShimmer ? this.floorShimmer : this.floorCalm) : null;
    if (this.floorMaterial.map !== map) {
      this.floorMaterial.map = map;
      this.floorMaterial.needsUpdate = true;
    }

    this.ambient.intensity = d.ambient;
    this.keyIntensity = d.keyLight;
    const az = MathUtils.degToRad(d.keyAzimuth);
    const el = MathUtils.degToRad(d.keyElevation);
    this.key.position.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
  }

  /** Called every frame. With flicker on, the main light briefly dims now and then. */
  update(seconds: number, flicker: boolean): void {
    let k = this.keyIntensity;
    if (flicker) {
      const blip = Math.abs((Math.sin(Math.floor(seconds * 9) * 12.9898) * 43758.5453) % 1);
      if (blip > 0.96) k *= 0.4;
    }
    this.key.intensity = k;
  }
}
