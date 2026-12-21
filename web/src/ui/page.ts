import { ABOUT, CONTACT, PROJECTS, type Link } from '../content';
import type { Route } from '../router';
import { h } from './dom';

function linkList(links: Link[]): HTMLElement {
  return h(
    'p',
    { class: 'links' },
    ...links.flatMap((l, i) => [i > 0 ? ' · ' : null, h('a', { href: l.href }, `[${l.label}]`)]),
  );
}

function body(route: Route): Node[] {
  switch (route.id) {
    case 'projects':
      return PROJECTS.map((p) =>
        h(
          'article',
          { class: 'project' },
          h('h3', {}, p.name),
          h('p', { class: 'meta' }, `${p.stack} · ${p.year}`),
          h('p', {}, p.blurb),
          linkList(p.links),
        ),
      );
    case 'about':
      return ABOUT.map((text) => h('p', {}, text));
    case 'contact':
      return [
        h(
          'ul',
          { class: 'plain' },
          ...CONTACT.map((l) => h('li', {}, h('a', { href: l.href }, l.label))),
        ),
      ];
    case 'lost':
      return [
        h('p', {}, 'nothing here.'),
        h('p', {}, h('a', { href: '/', 'data-route': '' }, '< back to the start')),
      ];
    case 'home':
      return [];
  }
}

/** The readable content panel. Hidden on the home page, where the toy takes over. */
export function mountPage(panel: HTMLElement): { show(route: Route): void } {
  return {
    show(route) {
      if (route.id === 'home') {
        panel.hidden = true;
        panel.replaceChildren();
        return;
      }
      panel.replaceChildren(h('h2', {}, route.word), ...body(route));
      panel.hidden = false;
      panel.scrollTop = 0;
    },
  };
}
