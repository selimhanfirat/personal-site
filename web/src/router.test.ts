import { describe, expect, it } from 'vitest';
import { FEATURED } from './content';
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

  it('maps every featured project to its own page', () => {
    for (const p of FEATURED) {
      const route = routeFromPath(`/projects/${p.slug}`);
      expect(route.id).toBe('project');
      expect(route.slug).toBe(p.slug);
      expect(route.word).toBe((p.word ?? p.name).toLowerCase());
    }
  });

  it('sends anything else to lost', () => {
    expect(routeFromPath('/nope').id).toBe('lost');
    expect(routeFromPath('/projects/nope').id).toBe('lost');
    expect(routeFromPath('/projects/buddynet/deeper').id).toBe('lost');
  });
});
