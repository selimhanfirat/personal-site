import { FEATURED, PAGE_DESCRIPTIONS, SITE } from './content';

export type RouteId = 'home' | 'projects' | 'project' | 'about' | 'contact' | 'lost';

export interface Route {
  id: RouteId;
  /** The word the 3D scene shows on this page. */
  word: string;
  /** The page's heading in the content panel. */
  heading: string;
  /** The browser tab and search-result title. */
  title: string;
  /** The search-result and link-preview description. */
  description: string;
  /** For `project` routes: which project (FEATURED[].slug). */
  slug?: string;
}

const titled = (page: string): string => `${page} · ${SITE.name}`;

const PAGES: Record<string, Route> = {
  '/': {
    id: 'home',
    word: 'selimhan',
    heading: SITE.name,
    title: `${SITE.name} · CS student and developer`,
    description: SITE.description,
  },
  '/projects': {
    id: 'projects',
    word: 'projects',
    heading: 'Projects',
    title: titled('Projects'),
    description: PAGE_DESCRIPTIONS.projects,
  },
  '/about': {
    id: 'about',
    word: 'about',
    heading: 'About',
    title: titled('About'),
    description: PAGE_DESCRIPTIONS.about,
  },
  '/contact': {
    id: 'contact',
    word: 'contact',
    heading: 'Contact',
    title: titled('Contact'),
    description: PAGE_DESCRIPTIONS.contact,
  },
};

const LOST: Route = {
  id: 'lost',
  word: 'lost',
  heading: 'Not found',
  title: titled('Not found'),
  description: 'There is nothing at this address.',
};

/** Every real page's path, for the sitemap and the build-time HTML. */
export function sitePaths(): string[] {
  return [...Object.keys(PAGES), ...FEATURED.map((p) => `/projects/${p.slug}`)];
}

/** The route shown for addresses that don't exist (served as 404.html). */
export const LOST_ROUTE = LOST;

/**
 * Maps a URL path to a route. Trailing slashes and case are ignored; `/projects/<slug>` is a
 * project page if the slug exists; anything else is "lost".
 */
export function routeFromPath(pathname: string): Route {
  const clean = '/' + pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  const page = PAGES[clean];
  if (page) return page;

  const slug = /^\/projects\/([a-z0-9-]+)$/.exec(clean)?.[1];
  const project = FEATURED.find((p) => p.slug === slug);
  if (project) {
    return {
      id: 'project',
      slug: project.slug,
      heading: project.name,
      word: (project.word ?? project.name).toLowerCase(),
      title: titled(project.name),
      description: `${project.oneLiner} ${project.name}, by ${SITE.name}.`,
    };
  }
  return LOST;
}

/**
 * Client-side navigation: intercepts clicks on `a[data-route]`, keeps the URL in sync, and
 * calls `onRoute` for the initial page and every change after it.
 */
export function startRouter(onRoute: (route: Route) => void): void {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-route]');
    if (!link) return;
    e.preventDefault();
    if (link.pathname + link.search !== location.pathname + location.search)
      history.pushState(null, '', link.pathname + location.search);
    onRoute(routeFromPath(link.pathname));
  });

  addEventListener('popstate', () => {
    onRoute(routeFromPath(location.pathname));
  });

  onRoute(routeFromPath(location.pathname));
}
