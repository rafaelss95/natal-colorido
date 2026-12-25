import { closestTo, requiredElement } from '#scripts/elements';
import { hideDrawings, scrollDrawingsToTop, showDrawings } from '#scripts/game-drawings';
import { closePainting, openDrawing, showLoadError } from '#scripts/game-painting';
import '#scripts/game-swatch-tooltip';
import { GAME_PATH, drawingRoutes } from '#source/game-drawings';

const TRAILING_SLASH_PATTERN = /\/$/u;
const logoLink = requiredElement('[data-part="logo"]', HTMLAnchorElement);
const grid = requiredElement('[data-part="game-grid"]', HTMLElement);
const shell = requiredElement('[data-part="game-shell"]', HTMLElement);

function returnToList(): void {
  history.replaceState(null, '', GAME_PATH + location.search);
  showList();
}

function showList(): void {
  closePainting();
  showDrawings();
  shell.toggleAttribute('data-painting', false);
}

async function opensDrawing(id: string): Promise<boolean> {
  try {
    return await openDrawing(id);
  } catch (error) {
    reportError(error);
    return false;
  }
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
  const isOpen = await opensDrawing(drawing.id);
  if (!isOpen && location.pathname === drawingPath) {
    showLoadError();
  }
}

function updateRoute(): void {
  route().catch(reportError);
}

grid.addEventListener('click', (event) => {
  const item = closestTo(event, '[data-part="game-drawing"]')?.closest<HTMLElement>(
    '[data-part="game-item"]',
  );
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
addEventListener('popstate', updateRoute);
await route();
