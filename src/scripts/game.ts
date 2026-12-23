import { requiredElement } from '#scripts/elements';
import { hideDrawings, scrollDrawingsToTop, showDrawings } from '#scripts/game-drawings';
import { closePainting, openDrawing, showLoadError } from '#scripts/game-painting';
import '#scripts/game-swatch-tooltip';
import { finishes } from '#scripts/promise-outcome';
import { GAME_PATH, drawingRoutes } from '#source/game-drawings';

const TRAILING_SLASH_PATTERN = /\/$/u;
const logoLink = requiredElement('[data-part="logo"]', HTMLAnchorElement);
const grid = requiredElement('[data-part="game-grid"]', HTMLElement);
const shell = requiredElement('[data-part="game-shell"]', HTMLElement);
const { history, location } = globalThis;

function returnToList(): void {
  history.replaceState(null, '', GAME_PATH + location.search);
  showList();
}

function showList(): void {
  closePainting();
  showDrawings();
  shell.toggleAttribute('data-painting', false);
}

async function route(): Promise<void> {
  const legacyId = location.hash.slice(1);
  const path = location.pathname.replace(TRAILING_SLASH_PATTERN, '');
  const drawing =
    drawingRoutes.find(({ id }) => id === legacyId) ??
    drawingRoutes.find(({ slug }) => GAME_PATH + slug === path);
  if (drawing == null) {
    if (location.pathname !== GAME_PATH) {
      returnToList();
      return;
    }
    showList();
    return;
  }
  const drawingPath = GAME_PATH + drawing.slug;
  if (location.pathname !== drawingPath || legacyId === drawing.id) {
    history.replaceState(null, '', drawingPath + location.search);
  }
  hideDrawings();
  shell.toggleAttribute('data-painting', true);
  const isOpen = await openDrawing(drawing.id).catch(() => false);
  if (!isOpen && location.pathname === drawingPath) {
    showLoadError();
    returnToList();
  }
}

function updateRoute(): void {
  void finishes(route());
}

grid.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const item = target
    ?.closest('[data-part="game-drawing"]')
    ?.closest<HTMLElement>('[data-part="game-item"]');
  const drawing = drawingRoutes.find(({ id }) => id === item?.dataset.id);
  if (drawing != null) {
    history.pushState(null, '', GAME_PATH + drawing.slug + location.search);
    updateRoute();
  }
});
logoLink.addEventListener('click', (event) => {
  event.preventDefault();
  if (location.pathname !== GAME_PATH) {
    returnToList();
    return;
  }
  scrollDrawingsToTop();
});
requiredElement('[data-part="game-back"]', HTMLElement).addEventListener('click', returnToList);
requiredElement('[data-part="game-done-next"]', HTMLElement).addEventListener(
  'click',
  returnToList,
);
globalThis.addEventListener('popstate', updateRoute);
await route();
