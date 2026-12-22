import '@fontsource/b612/400.css';
import '@fontsource/b612/700.css';
import './style.css';
import { TOY_DEFAULTS } from './config';
import { startRouter } from './router';
import { Stage } from './scene/stage';
import { loadDials } from './storage';
import type { DevPanel } from './ui/dev';
import { byId } from './ui/dom';
import { mountMenu } from './ui/menu';
import { mountPreview } from './ui/preview';
import { mountResizer } from './ui/resize';
import { mountPage } from './ui/page';
import { mountToy } from './ui/toy';

const stage = new Stage(byId<HTMLCanvasElement>('stage'), loadDials(), { ...TOY_DEFAULTS });
stage.applyDials();

// ── dev dials: loaded the first time ` is pressed ─────────────────────
let dev: DevPanel | null = null;
addEventListener('keydown', (e) => {
  if (e.key !== '`' || e.target instanceof HTMLInputElement) return;
  if (dev) {
    dev.toggle();
    return;
  }
  void import('./ui/dev').then(({ mountDevPanel }) => {
    dev ??= mountDevPanel(stage);
  });
});

// ── page chrome ───────────────────────────────────────────────────────
const menu = mountMenu(byId('menu'));
mountResizer(byId('resize'));
const page = mountPage(byId('page'));
const toy = mountToy(byId('toy'), stage, () => dev?.refresh());

const hint = byId('hint');
const hideHint = (): void => hint.classList.add('gone');
stage.controls.addEventListener('start', hideHint);
setTimeout(hideHint, 9000);

// ── routing: each page swaps the 3D word and the content panel ────────
let first = true;
let routeWord = '';
startRouter((route) => {
  routeWord = route.word;
  stage.word.setText(route.word, first);
  first = false;
  document.body.dataset.route = route.id;
  page.show(route);
  toy.setVisible(route.id === 'home');
  hint.hidden = route.id !== 'home';
  menu.setCurrent(route.id);
  document.title = route.title;
});

// Hovering a link previews its word; leaving goes back to the page's own word.
mountPreview((word) => {
  stage.word.setText(word ?? routeWord);
});

stage.start();
