import '@fontsource/b612/400.css';
import '@fontsource/b612/700.css';
import './style.css';
import { DIAL_DEFAULTS, TOY_DEFAULTS } from './config';
import { startRouter } from './router';
import { Stage } from './scene/stage';
import { byId } from './ui/dom';
import { mountMenu } from './ui/menu';
import { mountPreview } from './ui/preview';
import { mountResizer } from './ui/resize';
import { mountPage, SLIDE_MS } from './ui/page';
import { mountToy } from './ui/toy';

const stage = new Stage(
  byId<HTMLCanvasElement>('stage'),
  { ...DIAL_DEFAULTS },
  { ...TOY_DEFAULTS },
);
stage.applyDials();

// ── page chrome ───────────────────────────────────────────────────────
const menu = mountMenu(byId('menu'));
const resizeHandle = byId('resize');
mountResizer(resizeHandle);
const page = mountPage(byId('page'));
const toy = mountToy(byId('toy'), stage);

const hint = byId('hint');
const hideHint = (): void => hint.classList.add('gone');
stage.controls.addEventListener('start', hideHint);
setTimeout(hideHint, 9000);

// ── routing: each page swaps the 3D word and the content panel ────────
let first = true;
let routeWord = '';
let slideTimer = 0;
startRouter((route) => {
  routeWord = route.word;
  stage.word.setText(route.word, first);
  // Animate the scene's size only when going between home and a page, never on window resizes.
  const wasHome = document.body.dataset.route === 'home';
  if (!first && wasHome !== (route.id === 'home')) {
    clearTimeout(slideTimer);
    document.body.classList.add('sliding');
    // a little slack: the CSS transition starts a frame after the class goes on
    slideTimer = window.setTimeout(() => {
      document.body.classList.remove('sliding');
    }, SLIDE_MS + 60);
  }
  first = false;
  document.body.dataset.route = route.id;
  // invisible on home, so keep it out of the tab order there too
  resizeHandle.inert = route.id === 'home';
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
