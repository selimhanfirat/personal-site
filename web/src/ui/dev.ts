import GUI from 'lil-gui';
import { DIAL_DEFAULTS, FONTS } from '../config';
import type { Stage } from '../scene/stage';
import { clearDials, saveDials } from '../storage';
import { copyToClipboard } from './dom';

export interface DevPanel {
  toggle(): void;
  refresh(): void;
}

/**
 * The full dial set, for tuning. Loaded on demand (press `), so visitors never download it.
 * Changes are saved to localStorage; "copy settings" puts everything on the clipboard.
 */
export function mountDevPanel(stage: Stage): DevPanel {
  const d = stage.dials;
  const gui = new GUI({ title: 'dev dials · ` to hide' });

  const text = gui.addFolder('text');
  text.add(d, 'font', FONTS);
  text.add(d, 'size', 10, 400, 1);
  text.add(d, 'depth', 0.5, 200, 0.5).name('thickness');
  text.add(d, 'roundness', 1, 12, 1);
  text.add(d, 'spacing', -40, 120, 1);
  text.add(d, 'wrongness', 0, 3, 0.01);
  text.addColor(d, 'letterColor').name('colour');

  const camera = gui.addFolder('camera');
  camera.add(d, 'fov', 10, 140, 1).name('lens (fov)');
  camera.add(d, 'tilt', -30, 30, 0.1).name('tilt (deg)');

  const world = gui.addFolder('world');
  world.addColor(d, 'skyColor').name('sky');
  world.add(d, 'fog');
  world.addColor(d, 'fogColor').name('fog colour');
  world.add(d, 'fogNear', 0, 3000, 1).name('fog starts');
  world.add(d, 'fogFar', 1, 5000, 1).name('fog solid at');
  world.add(d, 'floor');
  world.add(d, 'floorTexture').name('floor texture');
  world.add(d, 'floorShimmer').name('floor shimmer');
  world.addColor(d, 'floorColor').name('floor colour');

  const light = gui.addFolder('light');
  light.add(d, 'ambient', 0, 5, 0.01);
  light.add(d, 'keyLight', 0, 5, 0.01).name('main light');
  light.add(d, 'keyAzimuth', 0, 360, 1).name('main light around');
  light.add(d, 'keyElevation', -90, 90, 1).name('main light height');
  light.add(d, 'flicker');

  const render = gui.addFolder('render');
  render.add(d, 'resolution', 60, 1440, 1).name('resolution (px tall)');
  render.add(d, 'smooth').name('smooth upscale');
  render.add(d, 'wobble').name('vertex wobble');
  render.add(d, 'wobbleAmount', 0.25, 10, 0.05).name('wobble amount');
  render.add(d, 'dither');
  render.add(d, 'colorLevels', 2, 64, 1).name('colour levels');
  render.add(d, 'vignette', 0, 1, 0.01);

  const refresh = (): void => {
    for (const c of gui.controllersRecursive()) c.updateDisplay();
  };

  const actions = {
    copy: () => {
      const r = (n: number): number => Math.round(n * 10) / 10;
      copyToClipboard(
        JSON.stringify(
          {
            dials: d,
            toy: stage.toy,
            camera: {
              position: stage.camera.position.toArray().map(r),
              target: stage.controls.target.toArray().map(r),
            },
          },
          null,
          2,
        ),
      );
      copyButton.name('copied ✓');
      setTimeout(() => copyButton.name('copy settings'), 1200);
    },
    reset: () => {
      Object.assign(d, DIAL_DEFAULTS);
      clearDials();
      stage.applyDials();
      refresh();
    },
  };
  const copyButton = gui.add(actions, 'copy').name('copy settings');
  gui.add(actions, 'reset').name('reset dev dials');
  for (const f of gui.folders) f.close();

  gui.onChange(() => {
    stage.applyDials();
    saveDials(d);
  });

  let visible = true;
  return {
    toggle() {
      visible = !visible;
      gui.show(visible);
    },
    refresh,
  };
}
