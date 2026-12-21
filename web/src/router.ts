export type RouteId = 'home' | 'projects' | 'about' | 'contact' | 'lost';

export interface Route {
  id: RouteId;
  /** URL path, or null for the catch-all "lost" page. */
  path: string | null;
  /** The word the 3D scene shows on this page. */
  word: string;
  title: string;
}

export const ROUTES: Record<RouteId, Route> = {
  home: { id: 'home', path: '/', word: 'selimhan', title: 'selimhan' },
  projects: { id: 'projects', path: '/projects', word: 'projects', title: 'projects · selimhan' },
  about: { id: 'about', path: '/about', word: 'about', title: 'about · selimhan' },
  contact: { id: 'contact', path: '/contact', word: 'contact', title: 'contact · selimhan' },
  lost: { id: 'lost', path: null, word: 'lost', title: 'lost · selimhan' },
};

/** Maps a URL path to a route. Trailing slashes and case are ignored; anything unknown is "lost". */
export function routeFromPath(pathname: string): Route {
  const clean = '/' + pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  return Object.values(ROUTES).find((r) => r.path === clean) ?? ROUTES.lost;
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
    const route = routeFromPath(link.pathname);
    if (link.pathname !== location.pathname) history.pushState(null, '', link.pathname);
    onRoute(route);
  });

  addEventListener('popstate', () => {
    onRoute(routeFromPath(location.pathname));
  });

  onRoute(routeFromPath(location.pathname));
}
