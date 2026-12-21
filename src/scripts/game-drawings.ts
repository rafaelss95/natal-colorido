import type { DrawingLevel } from '#source/game-drawings';
import type { DrawingProgress } from '#source/paint-progress';
import { isHidden, requiredElement } from '#scripts/elements';
import { loadProgress } from '#scripts/game-storage';
import { gameProgressText } from '#source/copy';
import { ALL_LEVELS_FILTER, drawingLevelOf, otherDrawingLevel } from '#source/game-drawings';
import { hasPaint, isFinished, shownRatio } from '#source/paint-progress';

const PERCENT_COUNT = 100;

enum DrawingState {
  DONE = 'done',
  GOING = 'going',
  NEW = 'new',
}

const drawings = requiredElement('[data-part="game-drawings"]', HTMLElement);
const grid = requiredElement('[data-part="game-grid"]', HTMLElement);
const items = [...grid.querySelectorAll<HTMLElement>('[data-part="game-item"]')];
const moreItem = requiredElement('[data-part="game-more"]', HTMLElement);
const filterButtons = [
  ...document.querySelectorAll<HTMLButtonElement>('[data-part="game-filter"]'),
];
const stateOrder = {
  [DrawingState.DONE]: 2,
  [DrawingState.GOING]: 0,
  [DrawingState.NEW]: 1,
} satisfies Record<DrawingState, number>;
const reducedMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const revealObserver = new IntersectionObserver(revealEntries, { root: drawings, threshold: 0.1 });
let currentLevel: DrawingLevel | null = null;
let hasShownDrawings = false;

export function hideDrawings(): void {
  drawings.hidden = true;
}

export function scrollDrawingsToTop(): void {
  drawings.scrollTo({ behavior: 'smooth', top: 0 });
}

export function showDrawings(): void {
  drawings.hidden = false;
  const book = loadProgress();
  const shown: ShownItem[] = [];
  for (const item of items) {
    const progress = book[item.dataset.id ?? ''];
    const drawingState = stateOfProgress(progress);
    showProgress(item, progress);
    item.dataset.state = drawingState;
    item.hidden = currentLevel != null && item.dataset.level !== currentLevel;
    if (item.hidden) {
      continue;
    }
    shown.push({ drawingState, item, lastPaintedAt: progress?.lastPaintedAt ?? 0 });
  }
  shown.sort(
    (one, other) =>
      stateOrder[one.drawingState] - stateOrder[other.drawingState] || recentFirst(one, other),
  );
  for (const [index, { item }] of shown.entries()) {
    item.style.order = String(index);
  }
  moreItem.style.order = String(shown.length);
  fillLastRow();
  if (!hasShownDrawings) {
    hasShownDrawings = true;
    grid.toggleAttribute('data-sorting', false);
    revealItems();
  }
}

function showProgress(item: HTMLElement, progress: DrawingProgress | undefined): void {
  showThumbnail(item, progress?.thumbnailUrl ?? null);
  showRatio(item, shownRatio(progress));
}

function recentFirst(one: ShownItem, other: ShownItem): number {
  switch (one.drawingState) {
    case DrawingState.DONE:
      return 0;
    case DrawingState.GOING:
      return other.lastPaintedAt - one.lastPaintedAt;
    case DrawingState.NEW:
      return 0;
  }
}

function fillLastRow(): void {
  if (currentLevel == null) {
    moreItem.hidden = true;
    return;
  }
  const columnCount = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const shownCount = items.filter((item) => !isHidden(item)).length;
  const leftCount = (columnCount - (shownCount % columnCount)) % columnCount;
  moreItem.hidden = leftCount === 0;
  moreItem.style.gridColumn = `span ${String(Math.max(1, leftCount))}`;
  moreItem.dataset.target = otherDrawingLevel(currentLevel);
}

function revealEntries(entries: ReadonlyArray<IntersectionObserverEntry>): void {
  const arriving: HTMLElement[] = [];
  for (const entry of entries) {
    if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) {
      continue;
    }
    revealObserver.unobserve(entry.target);
    arriving.push(entry.target);
  }
  arriving.sort((one, other) => Number(one.style.order) - Number(other.style.order));
  for (const [index, item] of arriving.entries()) {
    item.style.setProperty('--entry-index', String(index));
    delete item.dataset.waiting;
    item.dataset.entering = '';
  }
}

function revealItems(): void {
  if (reducedMotionQuery.matches) {
    return;
  }
  for (const item of [...items, moreItem]) {
    revealObserver.unobserve(item);
    delete item.dataset.entering;
    if (isHidden(item)) {
      continue;
    }
    item.dataset.waiting = '';
    revealObserver.observe(item);
  }
}

function setFilter(mode: string | undefined): void {
  currentLevel = drawingLevelOf(mode);
  const shownMode = currentLevel ?? ALL_LEVELS_FILTER;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === shownMode));
  }
  showDrawings();
  revealItems();
}

function showThumbnail(item: HTMLElement, paintedUrl: string | null): void {
  const image = item.querySelector<HTMLImageElement>('[data-part="game-thumb"]');
  if (image == null) {
    return;
  }
  image.dataset.blankSource ??= image.getAttribute('src') ?? '';
  image.src = paintedUrl ?? image.dataset.blankSource;
}

function showRatio(item: HTMLElement, ratio: number): void {
  const meter = item.querySelector<HTMLElement>('[data-part="game-progress"]');
  const percent = Math.round(ratio * PERCENT_COUNT);
  if (meter == null) {
    return;
  }
  meter.style.setProperty('--progress-ratio', String(ratio));
  meter.setAttribute('aria-valuenow', String(percent));
  meter.setAttribute('aria-valuetext', gameProgressText(percent));
}

function stateOfProgress(progress: DrawingProgress | undefined): DrawingState {
  if (isFinished(progress)) {
    return DrawingState.DONE;
  }
  return hasPaint(progress) || progress?.thumbnailUrl != null
    ? DrawingState.GOING
    : DrawingState.NEW;
}

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    setFilter(button.dataset.mode);
  });
}
grid.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('[data-part="game-more-button"]') != null) {
    setFilter(moreItem.dataset.target);
  }
});
new ResizeObserver(fillLastRow).observe(grid);

type ShownItem = { drawingState: DrawingState; item: HTMLElement; lastPaintedAt: number };
