/**
 * Build-time HTML. After `vite build`, scripts/prerender.js calls `renderSite` with the built
 * index.html and writes one HTML file per page. Each file already holds its page's text, title,
 * description, canonical link, link-preview tags and structured data, so search engines, AI
 * crawlers and link previews see real content without running JavaScript. In the browser, the
 * app then takes over exactly as before.
 *
 * Runs in Node, with linkedom standing in for the browser's DOM.
 */
import { parseHTML } from 'linkedom';
import { ABOUT, CONTACT, FEATURED, SITE, SMALL, SSH_COMMAND, TAGLINE, TIMELINE } from './content';
import { LOST_ROUTE, routeFromPath, sitePaths, type Route } from './router';
import { renderContent } from './ui/page';

/** The link-preview image every page shares (public/og.png). */
const OG_IMAGE = {
  path: '/og.png',
  width: 1200,
  height: 630,
  alt: `The word "selimhan" as a large low-poly 3D object in fog, under a card reading ${SITE.name}, CS student at TU Delft and developer at Ampelmann.`,
};

export interface SiteFile {
  /** Where the file goes, relative to dist/. */
  path: string;
  text: string;
}

/** Every generated file: one HTML file per page, the 404 page, robots.txt, sitemap.xml, llms.txt. */
export function renderSite(template: string): SiteFile[] {
  const pages = sitePaths().map((path) => ({
    path: path === '/' ? 'index.html' : `${path.slice(1)}/index.html`,
    text: renderPage(template, routeFromPath(path), path),
  }));
  return [
    ...pages,
    { path: '404.html', text: renderPage(template, LOST_ROUTE, null) },
    { path: 'robots.txt', text: robotsTxt() },
    { path: 'sitemap.xml', text: sitemapXml() },
    { path: 'llms.txt', text: llmsTxt() },
  ];
}

const absolute = (path: string): string => `${SITE.url}${path}`;

/** One page: the built index.html with this route's head tags and panel filled in. */
function renderPage(template: string, route: Route, path: string | null): string {
  const { document } = parseHTML(template) as unknown as { document: Document };
  // ui/dom.ts builds elements with the global `document`.
  const global = globalThis as { document?: Document };
  const previous = global.document;
  global.document = document;
  try {
    fillHead(document, route, path);
    fillBody(document, route);
    return `<!doctype html>\n${document.documentElement.outerHTML}\n`;
  } finally {
    global.document = previous;
  }
}

function fillHead(document: Document, route: Route, path: string | null): void {
  const head = document.head;
  const add = (tag: 'meta' | 'link', attrs: Record<string, string>): void => {
    const el = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
    head.append(el);
  };
  const meta = (key: 'name' | 'property', id: string, content: string): void => {
    add('meta', { [key]: id, content });
  };

  const title = head.querySelector('title') ?? head.appendChild(document.createElement('title'));
  title.textContent = route.title;
  const description = head.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', route.description);
  else meta('name', 'description', route.description);

  // The 404 page: shown for any unknown address, never indexed.
  if (path === null) {
    meta('name', 'robots', 'noindex');
    return;
  }

  const url = absolute(path);
  add('link', { rel: 'canonical', href: url });

  const isProfile = route.id === 'home' || route.id === 'about';
  meta('property', 'og:site_name', SITE.name);
  meta('property', 'og:type', isProfile ? 'profile' : 'website');
  meta('property', 'og:title', route.title);
  meta('property', 'og:description', route.description);
  meta('property', 'og:url', url);
  meta('property', 'og:image', absolute(OG_IMAGE.path));
  meta('property', 'og:image:width', String(OG_IMAGE.width));
  meta('property', 'og:image:height', String(OG_IMAGE.height));
  meta('property', 'og:image:alt', OG_IMAGE.alt);
  if (isProfile) {
    meta('property', 'profile:first_name', SITE.givenName);
    meta('property', 'profile:last_name', SITE.familyName);
  }
  meta('name', 'twitter:card', 'summary_large_image');

  const data = structuredData(route.id);
  if (data) {
    const script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    // `<` is escaped so no string in the data can close the script tag early.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    head.append(script);
  }
}

function fillBody(document: Document, route: Route): void {
  const { body } = document;
  body.setAttribute('data-route', route.id);

  // What ui/menu.ts fills in at runtime.
  const tagline = body.querySelector('[data-tagline]');
  tagline?.replaceChildren(
    ...TAGLINE.map((line) => {
      const span = document.createElement('span');
      span.textContent = line;
      return span;
    }),
  );
  const ssh = body.querySelector('[data-ssh]');
  if (ssh) ssh.textContent = SSH_COMMAND;
  const current = route.id === 'project' ? 'projects' : route.id;
  body.querySelector(`#menu a[data-route="${current}"]`)?.setAttribute('aria-current', 'page');

  // What main.ts and ui/page.ts set per route.
  const home = route.id === 'home';
  const panel = body.querySelector('#page');
  if (panel && !home) {
    panel.removeAttribute('inert');
    panel.replaceChildren(renderContent(route).content);
  }
  if (home) body.querySelector('#resize')?.setAttribute('inert', '');
  else {
    body.querySelector('#toy')?.setAttribute('hidden', '');
    body.querySelector('#hint')?.setAttribute('hidden', '');
  }
}

/** schema.org data: who this person is, and that the GitHub and LinkedIn profiles are theirs. */
function person(): Record<string, unknown> {
  const stacks = [...FEATURED, ...SMALL].flatMap((p) => p.stack);
  return {
    '@type': 'Person',
    '@id': absolute('/#person'),
    name: SITE.name,
    alternateName: [SITE.nameAscii],
    givenName: SITE.givenName,
    familyName: SITE.familyName,
    url: absolute('/'),
    email: CONTACT.find((l) => l.href.startsWith('mailto:'))?.href.slice('mailto:'.length),
    jobTitle: SITE.jobTitle,
    worksFor: { '@type': 'Organization', ...SITE.employer },
    affiliation: { '@type': 'CollegeOrUniversity', ...SITE.university },
    knowsAbout: [...new Set(stacks)],
    sameAs: CONTACT.filter((l) => /^https?:/.test(l.href)).map((l) => l.href),
  };
}

function structuredData(id: Route['id']): Record<string, unknown> | null {
  if (id === 'home') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': absolute('/#website'),
          url: absolute('/'),
          name: SITE.name,
          inLanguage: 'en',
          publisher: { '@id': absolute('/#person') },
        },
        person(),
      ],
    };
  }
  if (id === 'about') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: absolute('/about'),
      mainEntity: person(),
    };
  }
  return null;
}

function robotsTxt(): string {
  return [
    '# Everyone may read everything here: search engines and AI crawlers included.',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${absolute('/sitemap.xml')}`,
    '',
  ].join('\n');
}

function sitemapXml(): string {
  const urls = sitePaths().map((path) => `  <url><loc>${absolute(path)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/** A plain-text summary of the site for AI tools (the llms.txt convention). */
function llmsTxt(): string {
  const linkText = (label: string, href: string): string =>
    href.startsWith('mailto:') ? href.slice('mailto:'.length) : `[${label}](${href})`;
  return [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `Also written ${SITE.nameAscii}. Website: ${SITE.url}`,
    '',
    ...ABOUT.flatMap((p) => [p, '']),
    '## Projects',
    '',
    ...FEATURED.map(
      (p) =>
        `- [${p.name}](${absolute(`/projects/${p.slug}`)}) (${p.years}): ${p.oneLiner} Built with ${p.stack.join(', ')}.`,
    ),
    '',
    '## Smaller projects',
    '',
    ...SMALL.map(
      (p) =>
        `- ${p.link && p.link.href !== '#' ? `[${p.name}](${p.link.href})` : p.name} (${p.years}): ${p.line}`,
    ),
    '',
    '## Experience and education',
    '',
    ...TIMELINE.map((t) => `- ${t.role}, ${t.place}, ${t.years}: ${t.line}`),
    '',
    '## Contact',
    '',
    ...CONTACT.filter((l) => l.href !== '#').map((l) => `- ${linkText(l.label, l.href)}`),
    '',
  ].join('\n');
}
