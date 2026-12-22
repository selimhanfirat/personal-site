const KEY = 'selimhan.pageWidth';
const MIN_PAGE_PX = 360;
const MIN_SCENE_PX = 240;
const STEP = 0.02;

/**
 * The handle on the page's left edge (desktop only). Dragging it sets `--page-w`, which sizes
 * the page and, through CSS, the scene next to it. The width is stored as a share of the window,
 * so it survives window resizes. Double-click resets to half; arrow keys nudge it.
 */
export function mountResizer(handle: HTMLElement): void {
  const root = document.documentElement.style;
  let share = load();

  const clamp = (s: number): number => {
    const w = innerWidth;
    return Math.min(Math.max(s * w, MIN_PAGE_PX), w - MIN_SCENE_PX) / w;
  };
  const apply = (): void => {
    const s = clamp(share);
    root.setProperty('--page-w', `${(s * 100).toFixed(2)}vw`);
    handle.setAttribute('aria-valuenow', String(Math.round(s * 100)));
  };
  const set = (s: number): void => {
    share = clamp(s);
    apply();
    save(share);
  };

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add('resizing');
  });
  handle.addEventListener('pointermove', (e) => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    share = clamp((innerWidth - e.clientX) / innerWidth);
    apply();
  });
  const end = (e: PointerEvent): void => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    handle.releasePointerCapture(e.pointerId);
    document.body.classList.remove('resizing');
    save(share);
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  handle.addEventListener('dblclick', () => {
    set(0.5);
  });
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') set(share + STEP);
    else if (e.key === 'ArrowRight') set(share - STEP);
    else return;
    e.preventDefault();
  });

  addEventListener('resize', apply);
  apply();
}

function load(): number {
  try {
    const v = Number(localStorage.getItem(KEY));
    return v > 0 && v < 1 ? v : 0.5;
  } catch {
    return 0.5;
  }
}

function save(share: number): void {
  try {
    localStorage.setItem(KEY, share.toFixed(4));
  } catch {
    // storage disabled
  }
}
