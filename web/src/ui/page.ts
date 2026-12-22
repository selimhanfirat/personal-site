import {
  ABOUT,
  CONTACT,
  FEATURED,
  SMALL,
  TIMELINE,
  type FeaturedProject,
  type Figure,
  type Link,
  type SmallProject,
  type TimelineEntry,
} from '../content';
import type { Route } from '../router';
import { h } from './dom';

type Child = Node | string | null;

/** "Java, Go and Docker" */
function listText(items: readonly string[]): string {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1] ?? ''}`;
}

/** External links open in a new tab; placeholders ('#') become plain "coming soon" text. */
function link(l: Link): HTMLElement {
  if (l.href === '#') return h('span', { class: 'soon' }, `${l.label} (coming soon)`);
  const external = /^https?:/.test(l.href);
  return h(
    'a',
    external ? { href: l.href, target: '_blank', rel: 'noopener' } : { href: l.href },
    l.label,
  );
}

function routeLink(href: string, text: string, preview?: string): HTMLAnchorElement {
  return h('a', { href, 'data-route': '', 'data-preview': preview }, text);
}

// ── projects ──────────────────────────────────────────────────────────

function row(name: Child, years: string, line: string, stack: readonly string[]): HTMLElement {
  return h(
    'li',
    { class: 'row' },
    h('h3', {}, name, ' ', h('span', { class: 'years' }, `(${years})`)),
    h('p', {}, line),
    h('p', { class: 'stack' }, stack.join(', ')),
  );
}

const projectRow = (p: FeaturedProject): HTMLElement =>
  row(
    routeLink(`/projects/${p.slug}`, p.name, (p.word ?? p.name).toLowerCase()),
    p.years,
    p.oneLiner,
    p.stack,
  );

const smallRow = (p: SmallProject): HTMLElement =>
  row(p.link ? link(p.link) : p.name, p.years, p.line, p.stack);

function projectsIndex(): Child[] {
  return [
    h('ul', { class: 'rows' }, ...FEATURED.map(projectRow)),
    h('h3', { class: 'section' }, 'Smaller things'),
    h('ul', { class: 'rows' }, ...SMALL.map(smallRow)),
  ];
}

function figure(f: Figure, eager = false): HTMLElement {
  return h(
    'figure',
    {},
    h(
      'a',
      { href: f.src, target: '_blank', rel: 'noopener', title: 'open full size' },
      h('img', {
        src: f.src,
        alt: f.alt,
        width: String(f.width),
        height: String(f.height),
        loading: eager ? 'eager' : 'lazy',
        decoding: 'async',
      }),
    ),
    h('figcaption', {}, f.caption),
  );
}

function projectDetail(slug: string | undefined): Child[] {
  const p = FEATURED.find((f) => f.slug === slug);
  if (!p) return [];
  const [first, ...rest] = p.images ?? [];
  return [
    h('p', { class: 'context' }, `${p.context}, ${p.years}`),
    h('p', { class: 'lead' }, p.summary),
    first ? figure(first, true) : null,
    h('h3', { class: 'section' }, 'What I did'),
    h('ul', { class: 'points' }, ...p.points.map((pt) => h('li', {}, pt))),
    ...rest.map((f) => figure(f)),
    p.outcome ? h('p', { class: 'outcome' }, h('strong', {}, 'Outcome: '), p.outcome) : null,
    h('p', { class: 'stack' }, `${p.stackLabel ?? 'Built with'} ${listText(p.stack)}.`),
    p.links.length ? h('p', { class: 'links' }, ...p.links.map(link)) : null,
  ];
}

// ── about / contact ───────────────────────────────────────────────────

function timelineRow(t: TimelineEntry): HTMLElement {
  return h(
    'li',
    { class: 'row' },
    h('h3', {}, t.role),
    h(
      'p',
      { class: 'context' },
      t.placeLink ? link({ label: t.place, href: t.placeLink }) : t.place,
      `, ${t.years}`,
    ),
    h('p', {}, t.line),
  );
}

function body(route: Route): Child[] {
  switch (route.id) {
    case 'projects':
      return projectsIndex();
    case 'project':
      return projectDetail(route.slug);
    case 'about':
      return [
        ...ABOUT.map((text) => h('p', {}, text)),
        h('h3', { class: 'section' }, 'So far'),
        h('ul', { class: 'rows' }, ...TIMELINE.map(timelineRow)),
      ];
    case 'contact':
      return [h('ul', { class: 'plain' }, ...CONTACT.map((l) => h('li', {}, link(l))))];
    case 'lost':
      return [
        h('p', {}, 'There is nothing at this address.'),
        h('p', {}, routeLink('/', 'Back to the start')),
      ];
    case 'home':
      return [];
  }
}

/**
 * Where you are, as a clickable path: selimhan / projects / buddynet. Every part but the last
 * links up. It stays at the top of the panel while you scroll.
 */
function path(route: Route): HTMLElement {
  const parts: [string, string][] = [['selimhan', '/']];
  if (route.id === 'project') parts.push(['projects', '/projects'], [route.slug ?? '', '']);
  else parts.push([route.word, '']);

  return h(
    'nav',
    { class: 'path', 'aria-label': 'you are here' },
    ...parts.flatMap(([label, href], i) => {
      const last = i === parts.length - 1;
      const part = last
        ? h('span', { 'aria-current': 'page' }, label)
        : routeLink(href, label, label);
      return i ? [h('span', { class: 'sep' }, ' / '), part] : [part];
    }),
  );
}

/**
 * The panel's content for a route: path, heading and body. Used in the browser and at build time
 * (src/prerender.ts), so the HTML crawlers get is exactly what visitors see.
 */
export function renderContent(route: Route): { content: HTMLElement; heading: HTMLElement } {
  // Section pages already name themselves twice (the 3D word and the path), so their heading
  // is only kept for screen readers. Project pages show it: it's the project's proper name.
  const quiet = route.id === 'projects' || route.id === 'about' || route.id === 'contact';
  const heading = h('h2', { tabindex: '-1', class: quiet ? 'visually-hidden' : '' }, route.heading);
  const content = h('div', { class: 'content' }, path(route), heading, ...body(route));
  return { content, heading };
}

/** How long the panel takes to slide out (matches `--slide` in style.css). */
export const SLIDE_MS = 300;

/**
 * The readable content panel. On the home page it slides away (CSS, keyed on the body's
 * data-route) and is made inert; its content is cleared once it is out of sight.
 */
export function mountPage(panel: HTMLElement): { show(route: Route): void } {
  let clearTimer = 0;
  // Escape goes one level up the path, like `cd ..`.
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || panel.inert) return;
    if ((e.target as Element | null)?.closest('input, textarea, select')) return;
    const up = panel.querySelectorAll<HTMLAnchorElement>('.path a');
    up[up.length - 1]?.click();
  });

  return {
    show(route) {
      clearTimeout(clearTimer);
      if (route.id === 'home') {
        panel.inert = true;
        clearTimer = window.setTimeout(() => {
          panel.replaceChildren();
        }, SLIDE_MS);
        return;
      }
      // If focus was on a link inside the old content, it would drop to <body> when that content
      // is replaced: move it to the new heading instead.
      const hadFocus = panel.contains(document.activeElement);
      const { content, heading } = renderContent(route);
      panel.replaceChildren(content);
      panel.inert = false;
      panel.scrollTop = 0;
      if (hadFocus) heading.focus({ preventScroll: true });
    },
  };
}
