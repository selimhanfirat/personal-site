import {
  HalfFloatType,
  MathUtils,
  NearestFilter,
  PerspectiveCamera,
  Scene,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA, type Dials, type ToyState } from '../config';
import { floorClearance } from './clearance';
import { PostPass } from './post';
import { vertexSnap } from './snap';
import { Word } from './word';
import { World } from './world';

const SINK_MARGIN = 20;

/**
 * Owns the renderer and the frame loop. The scene is drawn into a small render target
 * (`dials.resolution` pixels tall), run through the post pass, and CSS scales the canvas up
 * without smoothing.
 */
export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(70, 1, 1, 6000);
  readonly controls: OrbitControls;
  readonly word = new Word();

  private readonly renderer: WebGLRenderer;
  private readonly target = new WebGLRenderTarget(1, 1, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    type: HalfFloatType,
  });
  private readonly post = new PostPass(this.target.texture);
  private readonly world = new World(this.scene);
  private readonly reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private spinAngle = 0;
  private lastFrame = 0;
  private resolution = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly dials: Dials,
    readonly toy: ToyState,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false });
    this.renderer.setPixelRatio(1);

    this.camera.position.set(...CAMERA.position);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(...CAMERA.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 40;
    this.controls.maxDistance = 2200;
    this.controls.maxPolarAngle = Math.PI * 0.62; // can look up from below, can't go under the floor
    this.controls.update();
    this.controls.saveState();
    canvas.addEventListener('dblclick', () => {
      this.controls.reset();
    });

    this.scene.add(this.word.object);
    // The canvas's CSS size can change without the window resizing (layouts, route changes).
    new ResizeObserver(() => {
      this.resize();
    }).observe(canvas);
  }

  /** Pushes the current `dials` into the scene. Cheap; call after any change. */
  applyDials(): void {
    const d = this.dials;
    if (d.resolution !== this.resolution) this.resize();

    this.world.apply(d);
    this.word.setColor(d.letterColor);
    this.word.setShape(d);
    void this.word.setFont(d.font);

    vertexSnap.uSnapOn.value = d.wobble ? 1 : 0;
    vertexSnap.uSnapAmount.value = d.wobbleAmount;
    this.post.set({ dither: d.dither, levels: d.colorLevels, vignette: d.vignette });
    this.canvas.style.imageRendering = d.smooth ? 'auto' : 'pixelated';
    this.updateLens();
  }

  resetSpin(): void {
    this.spinAngle = 0;
  }

  start(): void {
    requestAnimationFrame(this.frame);
  }

  /**
   * Sizes the render target to the canvas. `dials.resolution` is the pixel count for a full
   * window height, so a smaller canvas keeps the same chunky pixel size.
   */
  private resize(): void {
    this.resolution = this.dials.resolution;
    const cssW = this.canvas.clientWidth || innerWidth;
    const cssH = this.canvas.clientHeight || innerHeight;
    const h = Math.max(1, Math.round((this.resolution * cssH) / innerHeight));
    const w = Math.max(1, Math.round((h * cssW) / cssH));
    // The observer fires on every CSS size change (each frame of the slide, a drag); setting the
    // same size again would still clear and reallocate the buffers.
    if (w === this.target.width && h === this.target.height) return;
    this.renderer.setSize(w, h, false);
    this.target.setSize(w, h);
    vertexSnap.uSnapRes.value.set(w, h);
    this.camera.aspect = w / h;
    this.updateLens();
    // Resizing wipes the canvas. Redraw now, before the browser paints, or a resize (like the
    // home <-> page slide) shows a blank frame.
    this.draw();
  }

  /**
   * On narrower canvases (phones, the split layout, a dragged-wide page), widen the lens so the
   * word still fits side to side. The near end of the word is closer to the camera, so the
   * narrower the canvas, the more extra width it needs.
   */
  private updateLens(): void {
    const aspect = this.camera.aspect;
    const minH = Math.min(110, CAMERA.minHorizontalFov + Math.max(0, 1.5 - aspect) * 25);
    const halfH = MathUtils.degToRad(minH) / 2;
    const vFovForH = MathUtils.radToDeg(2 * Math.atan(Math.tan(halfH) / this.camera.aspect));
    this.camera.fov = Math.max(this.dials.fov, vFovForH);
    this.camera.updateProjectionMatrix();
  }

  private readonly frame = (now: number): void => {
    requestAnimationFrame(this.frame);
    const dt = this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 0.1) : 0;
    this.lastFrame = now;

    const { toy, word } = this;
    word.update(this.reduceMotion ? 1 : dt);
    if (toy.spin && !this.reduceMotion) this.spinAngle += dt * toy.spinSpeed;

    const sinkDepth = word.height + Math.max(0, toy.y) + SINK_MARGIN;
    word.object.position.set(toy.x, word.lift + toy.y - word.sink * sinkDepth, toy.z);
    word.object.rotation.set(
      MathUtils.degToRad(toy.tip),
      MathUtils.degToRad(toy.turn) + this.spinAngle,
      MathUtils.degToRad(toy.roll),
    );

    this.controls.update();
    const minY = floorClearance(this.camera.near, this.camera.fov);
    if (this.camera.position.y < minY) this.camera.position.y = minY;
    if (this.dials.tilt) this.camera.rotateZ(MathUtils.degToRad(-this.dials.tilt));

    this.world.update(now / 1000, this.dials.flicker);
    this.draw();
  };

  private draw(): void {
    this.renderer.setRenderTarget(this.target);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.post.scene, this.post.camera);
  }
}
