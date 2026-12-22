import { SSH_COMMAND, TAGLINE } from '../content';
import type { RouteId } from '../router';
import { copyToClipboard, h } from './dom';

/**
 * The title-screen menu. Arrow keys move between items like a game menu; Enter follows them.
 * The ssh item copies the command instead of navigating.
 */
export function mountMenu(nav: HTMLElement): { setCurrent(id: RouteId): void } {
  const items = [...nav.querySelectorAll<HTMLElement>('a, button')];

  const tagline = nav.querySelector<HTMLElement>('[data-tagline]');
  if (tagline) tagline.replaceChildren(...TAGLINE.map((line) => h('span', {}, line)));

  const ssh = nav.querySelector<HTMLButtonElement>('[data-ssh]');
  if (ssh) {
    ssh.textContent = SSH_COMMAND;
    ssh.addEventListener('click', () => {
      copyToClipboard(SSH_COMMAND);
      ssh.textContent = 'copied ✓';
      setTimeout(() => {
        ssh.textContent = SSH_COMMAND;
      }, 1200);
    });
  }

  addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (e.target instanceof HTMLInputElement) return;
    const active = document.activeElement;
    // Only steer focus from inside the menu, or on home with nothing focused; elsewhere the
    // arrows keep scrolling the page.
    const inMenu = active instanceof Node && nav.contains(active);
    const idleHome = document.body.dataset.route === 'home' && active === document.body;
    if (!inMenu && !idleHome) return;
    const at = items.findIndex((el) => el === active);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    const next = at === -1 ? (step === 1 ? 0 : items.length - 1) : at + step;
    const target = items[(next + items.length) % items.length];
    if (target) {
      e.preventDefault();
      target.focus();
    }
  });

  return {
    setCurrent(id) {
      const current = id === 'project' ? 'projects' : id;
      for (const el of items) {
        if (el.dataset.route === current) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      }
    },
  };
}
