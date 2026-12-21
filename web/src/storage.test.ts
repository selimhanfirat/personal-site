import { describe, expect, it } from 'vitest';
import { DIAL_DEFAULTS } from './config';
import { mergeDials } from './storage';

describe('mergeDials', () => {
  it('returns defaults for nothing', () => {
    expect(mergeDials(null)).toEqual(DIAL_DEFAULTS);
    expect(mergeDials('garbage')).toEqual(DIAL_DEFAULTS);
  });

  it('keeps saved values of the right type', () => {
    const d = mergeDials({ size: 250, fog: false, skyColor: '#000000' });
    expect(d.size).toBe(250);
    expect(d.fog).toBe(false);
    expect(d.skyColor).toBe('#000000');
  });

  it('drops wrong types and unknown keys', () => {
    const d = mergeDials({ size: 'huge', nonsense: 1 });
    expect(d.size).toBe(DIAL_DEFAULTS.size);
    expect(d).not.toHaveProperty('nonsense');
  });

  it('rejects fonts that do not exist', () => {
    expect(mergeDials({ font: 'comic_sans' }).font).toBe(DIAL_DEFAULTS.font);
    expect(mergeDials({ font: 'optimer_bold' }).font).toBe('optimer_bold');
  });
});
