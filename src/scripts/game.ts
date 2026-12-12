import { requiredElement } from '#scripts/elements';
import { hideDrawings, scrollDrawingsToTop, showDrawings } from '#scripts/game-drawings';
import { closePainting, openDrawing, showLoadError } from '#scripts/game-painting';
import '#scripts/game-swatch-tip';

const logoLink = requiredElement<HTMLAnchorElement>('[data-part="logo"]');

async function route(): Promise<void> {
  const id = decodeURIComponent(globalThis.location.hash.slice(1));
  if (id.length === 0) {
    closePainting();
    showDrawings();
    return;
  }
  hideDrawings();
  const isOpen = await openDrawing(id).catch(() => false);
  if (isOpen) {
    return;
  }
  showLoadError();
  globalThis.location.hash = '';
}

logoLink.addEventListener('click', (event) => {
  event.preventDefault();
  if (globalThis.location.hash.length > 0) {
    globalThis.location.hash = '';
    return;
  }
  scrollDrawingsToTop();
});
globalThis.addEventListener('hashchange', () => {
  route().catch(() => null);
});
await route();
