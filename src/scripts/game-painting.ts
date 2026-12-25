import type { ActiveDrawing } from '#scripts/game-painting-state';
import type { SheetPoint } from '#scripts/game-regions';
import { loadGameData } from '#assets/game-data';
import { closestTo, requiredElement } from '#scripts/elements';
import { SHEET_HEIGHT_IN_PIXELS, SHEET_WIDTH_IN_PIXELS, regionIndex } from '#scripts/game-canvas';
import { celebrate, closeCelebration } from '#scripts/game-celebration';
import { endToast, showToast, updateCoach } from '#scripts/game-coach';
import { colorText, freeColor, paletteColor } from '#scripts/game-colors';
import { refreshSheet, showRipple } from '#scripts/game-effects';
import '#scripts/game-fullscreen';
import { markLabelPainted, markLabels, renderLabels } from '#scripts/game-labels';
import { paintingState } from '#scripts/game-painting-state';
import { expireThumbnail, persist, persistThumbnail } from '#scripts/game-progress';
import {
  fillLeftovers,
  isColorDone,
  isDrawingDone,
  nearestOpenRegion,
  numberToSelect,
  regionsOf,
} from '#scripts/game-regions';
import {
  animateFill,
  drawInk,
  drawSolution,
  paintContext,
  paintShownRegions,
  settleAnimations,
  sheetPoint,
} from '#scripts/game-sheet';
import { loadProgress } from '#scripts/game-storage';
import { enterSwatches, numberSwatches, renderSwatches } from '#scripts/game-swatches';
import { fitSheet, onSheetTap } from '#scripts/game-view';
import { PaintingClock } from '#scripts/painting-clock';
import { onShortcut } from '#scripts/shortcuts';
import { copy, gameToastWrongColor } from '#source/copy';
import { shownColorNumbers } from '#source/drawing-data';
import { PaintMode, coveredRatio, paintModeOf, savedMode } from '#source/paint-progress';
import { Shortcut } from '#source/typed-shortcut';

const TAP_REACH_IN_PIXELS = 14;
const TAP_REACH_MINIMUM_IN_PIXELS = 4;
const painting = requiredElement('[data-part="game-painting"]', HTMLElement);
const sheet = requiredElement('[data-part="game-sheet"]', HTMLElement);
const loading = requiredElement('[data-part="game-loading"]', HTMLElement);
const title = requiredElement('[data-part="game-title"]', HTMLElement);
const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-part="game-mode"]')];
const peekButton = requiredElement('[data-part="game-peek-button"]', HTMLButtonElement);
const restartDialog = requiredElement('[data-part="game-restart"]', HTMLDialogElement);
let openingCount = 0;

export function closePainting(): void {
  openingCount += 1;
  persistThumbnail();
  paintingState.drawing = null;
  painting.hidden = true;
  painting.toggleAttribute('data-ready', false);
  restartDialog.close();
  closeCelebration();
}

export async function openDrawing(id: string): Promise<boolean> {
  const item = document.querySelector<HTMLElement>(
    `[data-part="game-item"][data-id="${CSS.escape(id)}"]`,
  );
  const { ink: inkUrl = '', map: mapUrl = '', title: drawingTitle = '' } = item?.dataset ?? {};
  if (item == null || paintContext == null) {
    return false;
  }
  persistThumbnail();
  paintingState.drawing = null;
  openingCount += 1;
  const opening = openingCount;
  painting.hidden = false;
  showMode(savedMode(loadProgress()[id]));
  title.textContent = drawingTitle;
  loading.textContent = copy.text.gameLoading;
  loading.hidden = false;
  sheet.style.visibility = 'hidden';
  fitSheet();
  const loaded = await loadDrawing(id, { ink: inkUrl, map: mapUrl }, paintContext).catch(
    () => null,
  );
  if (opening !== openingCount) {
    return true;
  }
  if (loaded == null) {
    return false;
  }
  const { drawing, ink } = loaded;
  drawInk(ink);
  paintingState.drawing = drawing;
  setPeeking(false);
  fillLeftovers(drawing);
  paintingState.selectedNumber = numberToSelect(drawing);
  renderLabels(drawing);
  loading.hidden = true;
  sheet.style.visibility = 'visible';
  drawAll();
  renderSwatches();
  fitSheet();
  enterSwatches();
  expireThumbnail(drawing);
  painting.toggleAttribute('data-ready', true);
  return true;
}

export function showLoadError(): void {
  painting.hidden = false;
  painting.toggleAttribute('data-ready', false);
  loading.textContent = copy.text.gameLoadError;
  loading.hidden = false;
}

function completeDrawing(): void {
  const { drawing } = paintingState;
  if (drawing == null) {
    return;
  }
  for (const [position, region] of drawing.data.regions.entries()) {
    if (region.number === 0) {
      continue;
    }
    completeRegion(drawing, position + 1, region.number);
  }
  paintingState.selectedNumber = numberToSelect(drawing);
  settleAnimations(drawing);
  drawAll();
  renderSwatches();
  refreshSheet();
  persist(drawing);
  celebrate(drawing);
}

function drawAll(): void {
  const { drawing } = paintingState;
  if (drawing == null) {
    return;
  }
  paintShownRegions(drawing);
  markLabels(drawing);
  updateCoach();
}

function finishTap(drawing: ActiveDrawing, region: number, number: number): void {
  if (!isColorDone(drawing, number)) {
    markLabelPainted(region);
    persist(drawing);
    return;
  }
  for (const other of regionsOf(drawing, number)) {
    drawing.numberColors.set(other, number);
  }
  const isFinished = isDrawingDone(drawing);
  if (isFinished) {
    fillLeftovers(drawing);
    settleAnimations(drawing);
  } else {
    paintingState.selectedNumber = numberToSelect(drawing);
    showToast(copy.text.gameToastColorDone);
  }
  drawAll();
  renderSwatches();
  numberSwatches
    .querySelector(`[data-number="${String(number)}"]`)
    ?.toggleAttribute('data-just-done', true);
  persist(drawing);
  if (isFinished) {
    celebrate(drawing);
  }
}

async function decodedImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

async function imagePixels(url: string): Promise<Uint8ClampedArray> {
  const image = await decodedImage(url);
  const scratch = document.createElement('canvas');
  scratch.width = SHEET_WIDTH_IN_PIXELS;
  scratch.height = SHEET_HEIGHT_IN_PIXELS;
  const context = scratch.getContext('2d', { willReadFrequently: true });
  if (context == null) {
    return new Uint8ClampedArray();
  }
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, SHEET_WIDTH_IN_PIXELS, SHEET_HEIGHT_IN_PIXELS).data;
}

async function loadDrawing(
  id: string,
  urls: DrawingUrls,
  context: CanvasRenderingContext2D,
): Promise<LoadedDrawing> {
  const [data, ink, mapPixels] = await Promise.all([
    loadGameData(id),
    decodedImage(urls.ink),
    imagePixels(urls.map),
  ]);
  const saved = loadProgress()[id];
  const drawing: ActiveDrawing = {
    animating: new Set(),
    clock: new PaintingClock(saved?.spentInMilliseconds ?? 0),
    data,
    freeColors: new Map(saved?.freeColors),
    id,
    image: context.createImageData(SHEET_WIDTH_IN_PIXELS, SHEET_HEIGHT_IN_PIXELS),
    numberColors: new Map(saved?.numberColors),
    regions: regionIndex(mapPixels, data.regions.length),
    shownNumbers: shownColorNumbers(data.palette, data.regions),
  };
  return { drawing, ink };
}

function completeRegion(drawing: ActiveDrawing, region: number, number: number): void {
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      drawing.numberColors.set(region, number);
      return;
    case PaintMode.FREE:
      if (!drawing.freeColors.has(region)) {
        drawing.freeColors.set(region, paintingState.freeIndex);
      }
  }
}

function modeColors(drawing: ActiveDrawing): Map<number, number> {
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      return drawing.numberColors;
    case PaintMode.FREE:
      return drawing.freeColors;
  }
}

function setMode(next: PaintMode): void {
  const isSwitch = paintingState.drawing != null && next !== paintingState.mode;
  persistThumbnail();
  showMode(next);
  setPeeking(false);
  if (isSwitch) {
    showToast(copy.text.gameToastModes);
  }
  drawAll();
  renderSwatches();
  fitSheet();
  refreshSheet();
}

function setPeeking(isPeeking: boolean): void {
  const { drawing } = paintingState;
  paintingState.isPeeking = isPeeking && drawing != null;
  if (paintingState.isPeeking && drawing != null) {
    drawSolution(drawing);
  }
  sheet.toggleAttribute('data-peeking', paintingState.isPeeking);
  peekButton.setAttribute('aria-pressed', String(paintingState.isPeeking));
  const peekLabel = paintingState.isPeeking ? copy.text.gamePeekBack : copy.text.gamePeek;
  peekButton.setAttribute('aria-label', peekLabel);
  peekButton.dataset.tooltip = peekLabel;
  endToast();
}

function showMode(next: PaintMode): void {
  paintingState.mode = next;
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === next));
  }
}

function tapDrawing(clientX: number, clientY: number): void {
  const { drawing } = paintingState;
  const point = sheetPoint(clientX, clientY);
  if (drawing == null || point == null) {
    return;
  }
  if (paintingState.isPeeking) {
    setPeeking(false);
    return;
  }
  const tap = { clientX, clientY, point };
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      tapNumber(drawing, tap);
      return;
    case PaintMode.FREE:
      tapFree(drawing, tap);
  }
}

function tapFree(drawing: ActiveDrawing, { clientX, clientY, point }: SheetTap): void {
  const region = drawing.regions.owners[point.row * SHEET_WIDTH_IN_PIXELS + point.column] ?? 0;
  if (region === 0) {
    return;
  }
  const wasCovered = coveredRatio(drawing.data.regions, drawing.freeColors) >= 1;
  drawing.freeColors.set(region, paintingState.freeIndex);
  showRipple(clientX, clientY, colorText(freeColor(paintingState.freeIndex)));
  const isFinished = !wasCovered && coveredRatio(drawing.data.regions, drawing.freeColors) >= 1;
  animateFill(drawing, region);
  if (isFinished) {
    settleAnimations(drawing);
  }
  persist(drawing);
  if (isFinished) {
    celebrate(drawing);
  }
}

function tapNumber(drawing: ActiveDrawing, { clientX, clientY, point }: SheetTap): void {
  const reach = Math.max(
    TAP_REACH_MINIMUM_IN_PIXELS,
    Math.round(TAP_REACH_IN_PIXELS / point.reach),
  );
  const region = nearestOpenRegion(drawing, point, reach);
  const { number = 0 } = drawing.data.regions[region - 1] ?? {};
  if (region === 0 || number === 0 || drawing.numberColors.has(region)) {
    return;
  }
  if (number !== paintingState.selectedNumber) {
    showToast(gameToastWrongColor(drawing.shownNumbers.get(number) ?? number));
    return;
  }
  drawing.numberColors.set(region, number);
  showRipple(clientX, clientY, colorText(paletteColor(drawing, number)));
  animateFill(drawing, region);
  finishTap(drawing, region, number);
}

globalThis.addEventListener('pagehide', persistThumbnail);
document.addEventListener('visibilitychange', persistThumbnail);
onSheetTap((point) => {
  tapDrawing(point.left, point.top);
});
numberSwatches.addEventListener('click', (event) => {
  const swatch = closestTo(event, '[data-part="game-swatch"]');
  if (swatch == null) {
    return;
  }
  paintingState.selectedNumber = Number(swatch.dataset.number);
  for (const other of numberSwatches.querySelectorAll('[data-part="game-swatch"]')) {
    other.setAttribute('aria-pressed', String(other === swatch));
  }
  setPeeking(false);
  drawAll();
});
for (const button of modeButtons) {
  button.addEventListener('click', () => {
    setMode(paintModeOf(button.dataset.mode));
  });
}
peekButton.addEventListener('click', () => {
  setPeeking(!paintingState.isPeeking);
  drawAll();
});
requiredElement('[data-part="game-restart-open"]', HTMLButtonElement).addEventListener(
  'click',
  () => {
    restartDialog.showModal();
    restartDialog.focus();
  },
);
requiredElement('[data-part="game-restart-cancel"]', HTMLButtonElement).addEventListener(
  'click',
  () => {
    restartDialog.close();
  },
);
requiredElement('[data-part="game-restart-confirm"]', HTMLButtonElement).addEventListener(
  'click',
  () => {
    restartDialog.close();
    const { drawing } = paintingState;
    if (drawing == null) {
      return;
    }
    modeColors(drawing).clear();
    paintingState.selectedNumber = numberToSelect(drawing);
    drawAll();
    renderSwatches();
    refreshSheet();
    persist(drawing);
  },
);
const completeButton = document.querySelector<HTMLButtonElement>('[data-part="game-complete"]');
if (completeButton != null) {
  completeButton.addEventListener('click', completeDrawing);
  onShortcut(Shortcut.COMPLETE, completeDrawing);
}

type DrawingUrls = { ink: string; map: string };

type LoadedDrawing = { drawing: ActiveDrawing; ink: HTMLImageElement };

type SheetTap = { clientX: number; clientY: number; point: SheetPoint };
