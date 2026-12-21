import { FEATURED } from './content';

export type RouteId = 'home' | 'projects' | 'project' | 'about' | 'contact' | 'lost';

export interface Route {
  id: RouteId;
  /** The word the 3D scene shows on this page. */
  word: string;
  /** The page's heading in the content panel. */
  heading: string;
  title: string;
  /** For `project` routes: which project (FEATURED[].slug). */
  slug?: string;
}

const PAGES: Record<string, Route> = {
  '/': { id: 'home', word: 'selimhan', heading: 'selimhan', title: 'selimhan' },
  '/projects': {
    id: 'projects',
    word: 'projects',
    heading: 'Projects',
    title: 'Projects · selimhan',
  },
  '/about': { id: 'about', word: 'about', heading: 'About', title: 'About · selimhan' },
  '/contact': { id: 'contact', word: 'contact', heading: 'Contact', title: 'Contact · selimhan' },
};

const LOST: Route = {
  id: 'lost',
  word: 'lost',
  heading: 'Not found',
  title: 'Not found · selimhan',
};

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
      title: `${project.name} · selimhan`,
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
