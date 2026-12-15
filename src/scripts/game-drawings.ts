import type { DrawingProgress } from '#scripts/game-storage';
import { requiredElement } from '#scripts/elements';
import { loadProgress } from '#scripts/game-storage';
import { copy, formatCopyText } from '#source/copy';
import { ALL_LEVELS_FILTER, DrawingLevel } from '#source/game-drawings';
import { hasPaint, isFinished, shownRatio } from '#source/paint-progress';

const PERCENT_COUNT = 100;

enum DrawingState {
  DONE = 'done',
  GOING = 'going',
  NEW = 'new',
}

const drawings = requiredElement<HTMLElement>('[data-part="game-drawings"]');
const grid = requiredElement<HTMLElement>('[data-part="game-grid"]');
const items = [...grid.querySelectorAll<HTMLElement>('[data-part="game-item"]')];
const moreItem = requiredElement<HTMLElement>('[data-part="game-more"]');
const filterButtons = [
  ...document.querySelectorAll<HTMLButtonElement>('[data-part="game-filter"]'),
];
const stateOrder = {
  [DrawingState.DONE]: 2,
  [DrawingState.GOING]: 0,
  [DrawingState.NEW]: 1,
} as const;
const reducedMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const revealObserver = new IntersectionObserver(revealEntries, { root: drawings, threshold: 0.1 });
let currentFilter: string = ALL_LEVELS_FILTER;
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
    showThumbnail(item, progress?.thumbnailUrl ?? null);
    showRatio(item, shownRatio(progress));
    item.dataset.state = drawingState;
    item.hidden = currentFilter !== ALL_LEVELS_FILTER && item.dataset.level !== currentFilter;
    if (item.hidden) {
      continue;
    }
    shown.push({ drawingState, item, lastPaintedAt: progress?.lastPaintedAt ?? 0 });
  }
  shown.sort(
    (one, other) =>
      stateOrder[one.drawingState] - stateOrder[other.drawingState] ||
      (one.drawingState === DrawingState.GOING ? other.lastPaintedAt - one.lastPaintedAt : 0),
  );
  for (const [index, { item }] of shown.entries()) {
    item.style.order = String(index);
  }
  moreItem.style.order = String(shown.length);
  fillLastRow();
  if (!hasShownDrawings) {
    hasShownDrawings = true;
    revealItems();
  }
}

function fillLastRow(): void {
  if (currentFilter === ALL_LEVELS_FILTER) {
    moreItem.hidden = true;
    return;
  }
  const columnCount = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const shownCount = items.filter((item) => !item.hidden).length;
  const leftCount = (columnCount - (shownCount % columnCount)) % columnCount;
  moreItem.hidden = leftCount === 0;
  moreItem.style.gridColumn = `span ${String(Math.max(1, leftCount))}`;
  moreItem.dataset.target =
    currentFilter === DrawingLevel.SIMPLE ? DrawingLevel.DETAILED : DrawingLevel.SIMPLE;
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
    for (const item of items) {
      delete item.dataset.waiting;
    }
    return;
  }
  for (const item of [...items, moreItem]) {
    revealObserver.unobserve(item);
    delete item.dataset.entering;
    if (item.hidden) {
      continue;
    }
    item.dataset.waiting = '';
    revealObserver.observe(item);
  }
}

function setFilter(next: string): void {
  currentFilter = next;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === next));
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
  meter.setAttribute('aria-valuetext', formatCopyText(copy.text.gameProgressText, { percent }));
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
    setFilter(button.dataset.mode ?? ALL_LEVELS_FILTER);
  });
}
grid.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('[data-part="game-more-button"]') != null) {
    setFilter(moreItem.dataset.target ?? ALL_LEVELS_FILTER);
  }
});
new ResizeObserver(fillLastRow).observe(grid);

type ShownItem = { drawingState: DrawingState; item: HTMLElement; lastPaintedAt: number };
