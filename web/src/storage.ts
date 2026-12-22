import { DIAL_DEFAULTS, FONTS, type Dials } from './config';

const KEY = 'selimhan.dials';

/**
 * Builds a full Dials object from something read out of storage: unknown keys are dropped, and
 * any value whose type doesn't match the default falls back to the default.
 */
export function mergeDials(saved: unknown): Dials {
  const out: Dials = { ...DIAL_DEFAULTS };
  if (saved && typeof saved === 'object') {
    const src = saved as Record<string, unknown>;
    const dst = out as unknown as Record<string, unknown>;
    for (const key of Object.keys(out)) {
      if (typeof src[key] === typeof dst[key]) dst[key] = src[key];
    }
  }
  if (!(Object.values(FONTS) as string[]).includes(out.font)) out.font = DIAL_DEFAULTS.font;
  return out;
}

export function loadDials(): Dials {
  try {
    return mergeDials(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return { ...DIAL_DEFAULTS };
  }
}

/** Owned by the colour dial in the edit box (saved separately by ui/toy.ts), so never saved here. */
const DIAL_OWNED = ['skyColor', 'fogColor', 'floorColor'] as const;

export function saveDials(dials: Dials): void {
  const saved: Partial<Dials> = { ...dials };
  for (const key of DIAL_OWNED) delete saved[key];
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // storage full or disabled: tuning just won't survive a reload
  }
}

export function clearDials(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
