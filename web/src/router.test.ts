import { describe, expect, it } from 'vitest';
import { routeFromPath } from './router';

describe('routeFromPath', () => {
  it('maps known paths', () => {
    expect(routeFromPath('/').id).toBe('home');
    expect(routeFromPath('/projects').id).toBe('projects');
    expect(routeFromPath('/about').id).toBe('about');
    expect(routeFromPath('/contact').id).toBe('contact');
  });

  it('ignores trailing slashes and case', () => {
    expect(routeFromPath('/projects/').id).toBe('projects');
    expect(routeFromPath('//About//').id).toBe('about');
    expect(routeFromPath('').id).toBe('home');
  });

  it('sends anything else to lost', () => {
    expect(routeFromPath('/nope').id).toBe('lost');
    expect(routeFromPath('/projects/deeper').id).toBe('lost');
  });
});
