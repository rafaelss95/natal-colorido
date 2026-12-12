import { requiredElement } from '#scripts/elements.ts';
import { hideLibrary, scrollLibraryToTop, showLibrary } from '#scripts/game-library.ts';
import { closePlayer, openDrawing, showLoadError } from '#scripts/game-player.ts';
import '#scripts/game-panel.ts';
import '#scripts/game-swatch-tip.ts';

const logoLink = requiredElement<HTMLAnchorElement>('[data-part="logo"]');

async function route(): Promise<void> {
  const id = decodeURIComponent(globalThis.location.hash.slice(1));
  if (id.length === 0) {
    closePlayer();
    showLibrary();
    return;
  }
  hideLibrary();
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
  scrollLibraryToTop();
});
globalThis.addEventListener('hashchange', () => {
  route().catch(() => null);
});
await route();
