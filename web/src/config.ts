/** Built-in fonts: label shown in the dev panel → file in public/fonts (without .typeface.json). */
export const FONTS = {
  'helvetiker bold': 'helvetiker_bold',
  helvetiker: 'helvetiker_regular',
  'optimer bold': 'optimer_bold',
  optimer: 'optimer_regular',
  'gentilis bold': 'gentilis_bold',
  'droid sans bold': 'droid_sans_bold',
  'droid serif bold': 'droid_serif_bold',
  'droid sans mono': 'droid_sans_mono_regular',
} as const;
export type FontId = (typeof FONTS)[keyof typeof FONTS];

/** Every tunable value in the scene. The dev panel (press `) edits these live. */
export interface Dials {
  font: FontId;
  size: number;
  depth: number;
  roundness: number;
  spacing: number;
  wrongness: number;
  letterColor: string;
  fov: number;
  tilt: number;
  skyColor: string;
  fog: boolean;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  floor: boolean;
  floorTexture: boolean;
  floorColor: string;
  ambient: number;
  keyLight: number;
  keyAzimuth: number;
  keyElevation: number;
  flicker: boolean;
  resolution: number;
  smooth: boolean;
  wobble: boolean;
  wobbleAmount: number;
  dither: boolean;
  colorLevels: number;
  vignette: number;
}

/** A colour scheme for the scene plus the ink/paper used by the HTML on top of it. */
export interface Palette {
  letters: string;
  sky: string;
  floor: string;
  ink: string;
  paper: string;
}

export const PALETTES = {
  dusk: { letters: '#2b1240', sky: '#8f86a6', floor: '#6a6080', ink: '#2b1240', paper: '#8f86a6' },
  bone: { letters: '#161616', sky: '#d8d3c6', floor: '#aaa496', ink: '#161616', paper: '#d8d3c6' },
  night: { letters: '#c9b8ff', sky: '#120c1c', floor: '#221a33', ink: '#c9b8ff', paper: '#120c1c' },
  rust: { letters: '#2a0f06', sky: '#c98a5c', floor: '#7d4f36', ink: '#2a0f06', paper: '#c98a5c' },
  day: { letters: '#ffffff', sky: '#4f93e3', floor: '#3c9a2c', ink: '#0b2a5a', paper: '#bcd8f5' },
} as const satisfies Record<string, Palette>;
export type PaletteName = keyof typeof PALETTES;

export const DIAL_DEFAULTS: Readonly<Dials> = {
  font: 'helvetiker_bold',
  size: 100,
  depth: 22,
  roundness: 2,
  spacing: 4,
  wrongness: 0,
  letterColor: PALETTES.day.letters,
  fov: 70,
  tilt: 0,
  skyColor: PALETTES.day.sky,
  fog: true,
  fogColor: PALETTES.day.sky,
  fogNear: 230,
  fogFar: 900,
  floor: true,
  floorTexture: true,
  floorColor: PALETTES.day.floor,
  ambient: 1.6,
  keyLight: 1.3,
  keyAzimuth: 153,
  keyElevation: 36,
  flicker: false,
  resolution: 200,
  smooth: false,
  wobble: true,
  wobbleAmount: 1,
  dither: true,
  colorLevels: 20,
  vignette: 0,
};

/** What a visitor controls from the "play with it" panel on the home page. */
export interface ToyState {
  x: number;
  y: number;
  z: number;
  turn: number;
  tip: number;
  roll: number;
  spin: boolean;
  spinSpeed: number;
  palette: PaletteName;
}

export const TOY_DEFAULTS: Readonly<ToyState> = {
  x: 0,
  y: 30,
  z: 0,
  turn: 0,
  tip: 0,
  roll: 0,
  spin: true,
  spinSpeed: 0.4,
  palette: 'day',
};

/** Starting view: low at the bottom right, looking up-left at the word. */
export const CAMERA = {
  position: [215, 3, 360],
  target: [-5, 120, 0],
  /** Narrow (portrait) screens widen the lens until at least this many degrees fit horizontally. */
  minHorizontalFov: 88,
} as const;
