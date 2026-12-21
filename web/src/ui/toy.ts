import { PALETTES, TOY_DEFAULTS, type PaletteName, type ToyState } from '../config';
import type { Stage } from '../scene/stage';
import { h } from './dom';

type NumericToyKey = {
  [K in keyof ToyState]: ToyState[K] extends number ? K : never;
}[keyof ToyState];

/** Sets the HTML ink/paper colours (menu, panels) from a named palette. */
function setUiColors(name: PaletteName): void {
  const root = document.documentElement.style;
  root.setProperty('--ink', PALETTES[name].ink);
  root.setProperty('--paper', PALETTES[name].paper);
}

/** Sets the scene colours and the HTML ink/paper from a named palette. */
export function applyPalette(stage: Stage, name: PaletteName): void {
  const p = PALETTES[name];
  stage.toy.palette = name;
  Object.assign(stage.dials, {
    letterColor: p.letters,
    skyColor: p.sky,
    fogColor: p.sky,
    floorColor: p.floor,
  });
  setUiColors(name);
  stage.applyDials();
}

/**
 * The toy panel on the home page: move/rotate/spin the word and pick colours.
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
  const swatches = panel.querySelector<HTMLElement>('[data-swatches]');
  const letterPicker = panel.querySelector<HTMLInputElement>('[data-letter-colour]');
  const reset = panel.querySelector<HTMLButtonElement>('[data-reset]');

  const markPalette = (): void => {
    for (const b of swatches?.querySelectorAll('button') ?? []) {
      b.setAttribute('aria-pressed', String(b.dataset.palette === toy.palette));
    }
    if (letterPicker) letterPicker.value = stage.dials.letterColor;
  };

  const sync = (): void => {
    for (const s of sliders) s.value = String(toy[s.dataset.k as NumericToyKey]);
    if (spin) spin.checked = toy.spin;
    markPalette();
  };

  for (const s of sliders) {
    s.addEventListener('input', () => {
      toy[s.dataset.k as NumericToyKey] = Number(s.value);
    });
  }
  spin?.addEventListener('change', () => {
    toy.spin = spin.checked;
  });

  for (const name of Object.keys(PALETTES) as PaletteName[]) {
    const p = PALETTES[name];
    const button = h('button', { class: 'swatch', title: name, 'data-palette': name });
    button.style.setProperty('--a', p.letters);
    button.style.setProperty('--b', p.sky);
    button.addEventListener('click', () => {
      applyPalette(stage, name);
      markPalette();
      onDialsChanged();
    });
    swatches?.insertBefore(button, letterPicker);
  }

  letterPicker?.addEventListener('input', () => {
    stage.dials.letterColor = letterPicker.value;
    stage.applyDials();
    onDialsChanged();
  });

  reset?.addEventListener('click', () => {
    Object.assign(toy, TOY_DEFAULTS);
    stage.resetSpin();
    stage.controls.reset();
    applyPalette(stage, toy.palette);
    sync();
    onDialsChanged();
  });

  setUiColors(toy.palette);
  sync();

  return {
    setVisible(visible) {
      panel.hidden = !visible;
    },
  };
}
