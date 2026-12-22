/**
 * Hovering anything with `data-preview="<word>"` (menu items, the path, project rows) swaps the
 * 3D word to that word for a moment, so the scene shows where a link goes. Mouse only; a short
 * delay keeps the word from thrashing while the pointer passes over a list.
 */
export function mountPreview(onPreview: (word: string | null) => void): void {
  let current: string | null = null;
  let timer = 0;

  const later = (word: string | null, ms: number): void => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (word === current) return;
      current = word;
      onPreview(word);
    }, ms);
  };

  const previewOf = (target: EventTarget | null): string | null => {
    if (!(target instanceof Element)) return null;
    const word = target.closest<HTMLElement>('[data-preview]')?.dataset.preview;
    return word === undefined || word === '' ? null : word;
  };

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const word = previewOf(e.target);
    if (word) later(word, 140);
  });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (previewOf(e.target) && !previewOf(e.relatedTarget)) later(null, 260);
  });
  // A click navigates; the route sets the word itself.
  document.addEventListener('click', () => {
    clearTimeout(timer);
    current = null;
  });
}
