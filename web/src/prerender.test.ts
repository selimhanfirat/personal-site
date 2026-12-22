import { parseHTML } from 'linkedom';
import { describe, expect, it } from 'vitest';
import template from '../index.html?raw';
import { FEATURED, SITE } from './content';
import { renderSite } from './prerender';
import { sitePaths } from './router';

const files = renderSite(template);
const file = (path: string): string => {
  const found = files.find((f) => f.path === path);
  if (!found) throw new Error(`${path} was not generated`);
  return found.text;
};
const page = (path: string): Document =>
  (parseHTML(file(path)) as unknown as { document: Document }).document;

describe('renderSite', () => {
  it('writes one HTML file per page, titled with the full name', () => {
    for (const path of sitePaths()) {
      const doc = page(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`);
      expect(doc.title).toContain(SITE.name);
      expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
        `${SITE.url}${path}`,
      );
      expect(doc.querySelector('meta[property="og:image"]')).not.toBeNull();
    }
  });

  it("puts each page's text in the HTML itself, so crawlers don't need JavaScript", () => {
    const doc = page('projects/buddynet/index.html');
    const panel = doc.querySelector('#page');
    expect(doc.body.getAttribute('data-route')).toBe('project');
    expect(panel?.hasAttribute('inert')).toBe(false);
    expect(panel?.textContent).toContain(FEATURED[0]?.summary);
    expect(page('projects/index.html').querySelector('#page')?.textContent).toContain(
      FEATURED[0]?.oneLiner,
    );
    expect(page('about/index.html').querySelector('#page')?.textContent).toContain(SITE.name);
  });

  it('describes the person in structured data, under both spellings', () => {
    const script = page('index.html').querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(script?.textContent ?? '{}') as { '@graph': Record<string, unknown>[] };
    const person = data['@graph'].find((d) => d['@type'] === 'Person');
    expect(person?.name).toBe(SITE.name);
    expect(person?.alternateName).toContain(SITE.nameAscii);
    expect(person?.sameAs).toContain('https://github.com/selimhanfirat');
  });

  it('lists every page in the sitemap and points robots.txt at it', () => {
    const sitemap = file('sitemap.xml');
    for (const path of sitePaths()) expect(sitemap).toContain(`<loc>${SITE.url}${path}</loc>`);
    expect(file('robots.txt')).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
  });

  it('keeps the 404 page out of search results', () => {
    const doc = page('404.html');
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(doc.body.getAttribute('data-route')).toBe('lost');
  });

  it('summarises the site for AI tools', () => {
    const llms = file('llms.txt');
    expect(llms).toContain(`# ${SITE.name}`);
    for (const p of FEATURED) expect(llms).toContain(`${SITE.url}/projects/${p.slug}`);
  });
});
