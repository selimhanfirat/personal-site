import { Box3, Group, MathUtils, Mesh, MeshPhongMaterial, Vector3 } from 'three';
import { FontLoader, type Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import type { Dials, FontId } from '../config';
import { withVertexSnap } from './snap';

const SHAPE_KEYS = ['size', 'depth', 'roundness', 'spacing', 'wrongness'] as const;
type Shape = Pick<Dials, (typeof SHAPE_KEYS)[number]>;

const SINK_SECONDS = 0.45;
const RISE_SECONDS = 0.7;

/** Small deterministic PRNG, so "wrongness" bends the same letters the same way every time. */
function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The big 3D word. `object` is what gets moved and rotated; its origin is the word's centre.
 * Changing the text sinks the old word into the floor and raises the new one.
 */
export class Word {
  readonly object = new Group();
  private readonly letters = new Group();
  private readonly material = withVertexSnap(
    new MeshPhongMaterial({ specular: 0x000000, shininess: 0, flatShading: true }),
  );
  private readonly fonts = new Map<FontId, Promise<Font>>();
  private font: Font | null = null;
  private wantedFont: FontId | null = null;
  private shape: Shape | null = null;
  private text = '';

  /** Distance from the word's centre to its lowest point. */
  lift = 50;
  /** Height of the word. */
  height = 100;

  private nextText: string | null = null;
  private phase: 'idle' | 'sinking' | 'rising' = 'idle';
  /** 0 = standing, 1 = fully under the floor. */
  private sinkProgress = 0;

  constructor() {
    this.object.rotation.order = 'YXZ'; // turn, then tip, then roll
    this.object.add(this.letters);
  }

  /** How far below its resting height the word currently is, eased. 0..1 */
  get sink(): number {
    return MathUtils.smoothstep(this.sinkProgress, 0, 1);
  }

  setColor(color: string): void {
    this.material.color.set(color);
  }

  async setFont(id: FontId): Promise<void> {
    if (id === this.wantedFont) return;
    this.wantedFont = id;
    let pending = this.fonts.get(id);
    if (!pending) {
      pending = new FontLoader().loadAsync(`${import.meta.env.BASE_URL}fonts/${id}.typeface.json`);
      this.fonts.set(id, pending);
    }
    const font = await pending;
    if (this.wantedFont !== id) return; // another font was picked while this one loaded
    this.font = font;
    this.rebuild();
  }

  /** Rebuilds the letters if any shape value changed. */
  setShape(d: Shape): void {
    const prev = this.shape;
    if (prev && SHAPE_KEYS.every((k) => prev[k] === d[k])) return;
    this.shape = Object.fromEntries(SHAPE_KEYS.map((k) => [k, d[k]])) as Shape;
    this.rebuild();
  }

  /** Changes the word. Animated unless `instant` (first load, reduced motion). */
  setText(text: string, instant = false): void {
    if (instant || !this.text) {
      this.text = text;
      this.nextText = null;
      this.phase = 'idle';
      this.sinkProgress = 0;
      this.rebuild();
      return;
    }
    if (text === this.text) {
      // Changed our mind mid-swap (e.g. a hover preview ended): rise back without rebuilding.
      this.nextText = null;
      if (this.phase === 'sinking') this.phase = 'rising';
      return;
    }
    this.nextText = text;
    this.phase = 'sinking';
  }

  update(dt: number): void {
    if (this.phase === 'sinking') {
      this.sinkProgress = Math.min(1, this.sinkProgress + dt / SINK_SECONDS);
      if (this.sinkProgress === 1 && this.nextText !== null) {
        this.text = this.nextText;
        this.nextText = null;
        this.rebuild();
        this.phase = 'rising';
      }
    } else if (this.phase === 'rising') {
      this.sinkProgress = Math.max(0, this.sinkProgress - dt / RISE_SECONDS);
      if (this.sinkProgress === 0) this.phase = 'idle';
    }
  }

  private rebuild(): void {
    const font = this.font;
    const shape = this.shape;
    if (!font || !shape) return;

    for (const child of this.letters.children) (child as Mesh).geometry.dispose();
    this.letters.clear();
    this.letters.position.set(0, 0, 0);

    const rand = rng(7);
    const scale = shape.size / font.data.resolution;
    let x = 0;
    for (const ch of this.text) {
      const r0 = rand();
      const r1 = rand();
      const r2 = rand();
      const glyph = font.data.glyphs[ch];
      if (glyph && ch.trim()) {
        const geometry = new TextGeometry(ch, {
          font,
          size: shape.size,
          depth: shape.depth,
          curveSegments: shape.roundness,
          bevelEnabled: false,
        });
        geometry.computeBoundingBox();
        const box = geometry.boundingBox;
        const cx = box ? (box.min.x + box.max.x) / 2 : 0;
        geometry.translate(-cx, 0, -shape.depth / 2); // pivot at the letter's foot
        geometry.computeBoundingBox();

        const mesh = new Mesh(geometry, this.material);
        mesh.position.set(x + cx, -r0 * 0.05 * shape.size * shape.wrongness, 0);
        mesh.rotation.y = (r1 - 0.5) * 0.1 * shape.wrongness;
        mesh.rotation.z = (r2 - 0.5) * 0.04 * shape.wrongness;
        this.letters.add(mesh);
      }
      x += (glyph ? glyph.ha : font.data.resolution * 0.5) * scale + shape.spacing;
    }

    // Centre the word on its own middle (measured in the letters' own space, so the word's
    // current pose doesn't leak in) so spinning and tipping pivot around the middle.
    const bounds = new Box3();
    for (const child of this.letters.children) {
      const mesh = child as Mesh;
      mesh.updateMatrix();
      if (mesh.geometry.boundingBox)
        bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
    }
    if (!bounds.isEmpty()) {
      const centre = bounds.getCenter(new Vector3());
      this.letters.position.set(-centre.x, -centre.y, 0);
      this.lift = centre.y - bounds.min.y;
      this.height = bounds.max.y - bounds.min.y;
    }
  }
}
