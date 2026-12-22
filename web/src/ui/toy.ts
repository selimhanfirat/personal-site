import { sceneColours } from '../colour';
import { TOY_DEFAULTS, type ToyState } from '../config';
import type { Stage } from '../scene/stage';

type NumericToyKey = {
  [K in keyof ToyState]: ToyState[K] extends number ? K : never;
}[keyof ToyState];

const COLOUR_KEY = 'selimhan.colour';

/** Pushes the colour dial (toy.hue, toy.dark) into the scene's sky, fog and floor. */
function applyColour(stage: Stage): void {
  const { sky, floor } = sceneColours(stage.toy.hue, stage.toy.dark);
  Object.assign(stage.dials, { skyColor: sky, fogColor: sky, floorColor: floor });
  stage.applyDials();
}

function loadColour(toy: ToyState): void {
  try {
    const saved = JSON.parse(localStorage.getItem(COLOUR_KEY) ?? 'null') as unknown;
    if (saved && typeof saved === 'object') {
      const { hue, dark } = saved as Partial<ToyState>;
      if (typeof hue === 'number' && hue >= 0 && hue < 360) toy.hue = hue;
      if (typeof dark === 'boolean') toy.dark = dark;
    }
  } catch {
    // nothing saved, or storage disabled
  }
}

function saveColour(toy: ToyState): void {
  try {
    if (toy.hue === TOY_DEFAULTS.hue && toy.dark === TOY_DEFAULTS.dark) {
      localStorage.removeItem(COLOUR_KEY);
    } else {
      localStorage.setItem(COLOUR_KEY, JSON.stringify({ hue: toy.hue, dark: toy.dark }));
    }
  } catch {
    // storage disabled: the colour just won't survive a reload
  }
}

/** The colour strip under the dial: what the sky looks like at each point of the wheel. */
function paintStrip(strip: HTMLElement | null, dark: boolean): void {
  if (!strip) return;
  const stops = Array.from({ length: 13 }, (_, i) => sceneColours(i * 30, dark).sky);
  strip.style.background = `linear-gradient(to right, ${stops.join(', ')})`;
}

/**
 * The "edit" box on the home page: move/rotate/spin the word and turn the scene's colours.
 * `onDialsChanged` fires when it changes scene dials, so the dev panel can refresh.
 */
export function mountToy(
  panel: HTMLElement,
  stage: Stage,
  onDialsChanged: () => void,
): { setVisible(visible: boolean): void } {
  const { toy } = stage;
  const sliders = [...panel.querySelectorAll<HTMLInputElement>('input[type=range][data-k]')];
  const spin = panel.querySelector<HTMLInputElement>('[data-spin]');
  const dark = panel.querySelector<HTMLInputElement>('[data-dark]');
  const strip = panel.querySelector<HTMLElement>('[data-hue-strip]');
  const reset = panel.querySelector<HTMLButtonElement>('[data-reset]');

  const colourChanged = (): void => {
    applyColour(stage);
    onDialsChanged();
  };

  const sync = (): void => {
    for (const s of sliders) s.value = String(toy[s.dataset.k as NumericToyKey]);
    if (spin) spin.checked = toy.spin;
    if (dark) dark.checked = toy.dark;
    paintStrip(strip, toy.dark);
  };

  for (const s of sliders) {
    s.addEventListener('input', () => {
      toy[s.dataset.k as NumericToyKey] = Number(s.value);
      if (s.dataset.k === 'hue') colourChanged();
    });
    // localStorage is synchronous: save once the slider is let go, not on every step
    if (s.dataset.k === 'hue') {
      s.addEventListener('change', () => {
        saveColour(toy);
      });
    }
  }
  spin?.addEventListener('change', () => {
    toy.spin = spin.checked;
  });
  dark?.addEventListener('change', () => {
    toy.dark = dark.checked;
    colourChanged();
    saveColour(toy);
    paintStrip(strip, toy.dark);
  });

  reset?.addEventListener('click', () => {
    Object.assign(toy, TOY_DEFAULTS);
    stage.resetSpin();
    stage.controls.reset();
    sync();
    colourChanged();
    saveColour(toy);
  });

  // The dial is the only source of sky, fog and floor colour, so apply it even at the default.
  loadColour(toy);
  applyColour(stage);
  sync();

  return {
    setVisible(visible) {
      panel.hidden = !visible;
    },
  };
}
