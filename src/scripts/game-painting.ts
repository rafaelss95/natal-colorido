import type { RegionIndex, RgbColor } from '#scripts/game-canvas';
import type { DrawingProgress } from '#scripts/game-storage';
import type { DrawingData } from '#source/drawing-data';
import { loadGameData } from '#assets/game-data';
import { requiredElement } from '#scripts/elements';
import {
  SHEET_HEIGHT_IN_PIXELS,
  SHEET_WIDTH_IN_PIXELS,
  colorFromText,
  paintRegion,
  regionColors,
  regionIndex,
  shadeRegion,
  stripeRegion,
  whiteColor,
} from '#scripts/game-canvas';
import {
  isMotionReduced,
  refreshSheet,
  showConfetti,
  showRipple,
  templateElement,
} from '#scripts/game-effects';
import { loadProgress, saveDrawingProgress } from '#scripts/game-storage';
import { fitSheet, onSheetTap } from '#scripts/game-view';
import { onShortcut } from '#scripts/shortcuts';
import { colorNameText } from '#source/color-name';
import { copy, gameColorNameLabel, gameDoneSummary, gameToastWrongColor } from '#source/copy';
import { shownColorNumbers } from '#source/drawing-data';
import { DrawingLevel, gameDrawings } from '#source/game-drawings';
import { ERASER_INDEX, PaintMode, coveredRatio, savedMode } from '#source/paint-progress';
import { Shortcut } from '#source/typed-shortcut';

const CENTER_DIVISOR = 2;
const CUBIC_POWER_NUMBER = 3;
const FILL_DURATION_IN_MILLISECONDS = 260;
const LABEL_SCALE_NUMBER = 0.85;
const MILLISECONDS_PER_MINUTE_COUNT = 60_000;
const SWATCH_ENTRANCE_IN_MILLISECONDS = 900;
const TAP_REACH_IN_PIXELS = 14;
const THUMBNAIL_HEIGHT_IN_PIXELS = 300;
const THUMBNAIL_QUALITY_RATIO = 0.8;
const THUMBNAIL_WIDTH_IN_PIXELS = 240;
const TAP_REACH_MINIMUM_IN_PIXELS = 4;
const TOAST_DURATION_IN_MILLISECONDS = 1600;
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
const painting = requiredElement<HTMLElement>('[data-part="game-painting"]');
const sheet = requiredElement<HTMLElement>('[data-part="game-sheet"]');
const paintCanvas = requiredElement<HTMLCanvasElement>('[data-part="game-paint"]');
const peekCanvas = requiredElement<HTMLCanvasElement>('[data-part="game-peek"]');
const inkCanvas = requiredElement<HTMLCanvasElement>('[data-part="game-ink"]');
const labels = requiredElement<SVGSVGElement>('[data-part="game-labels"]');
const loading = requiredElement<HTMLElement>('[data-part="game-loading"]');
const title = requiredElement<HTMLElement>('[data-part="game-title"]');
const coach = requiredElement<HTMLElement>('[data-part="game-coach"]');
const numberSwatches = requiredElement<HTMLElement>('[data-part="game-number-swatches"]');
const freeSwatches = requiredElement<HTMLElement>('[data-part="game-free-swatches"]');
const freeSwatchButtons = [
  ...freeSwatches.querySelectorAll<HTMLButtonElement>('[data-part="game-free-swatch"]'),
];
const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-part="game-mode"]')];
const peekButton = requiredElement<HTMLButtonElement>('[data-part="game-peek-button"]');
const doneDialog = requiredElement<HTMLDialogElement>('[data-part="game-done"]');
const doneImage = requiredElement<HTMLCanvasElement>('[data-part="game-done-image"]');
const doneLevel = requiredElement<HTMLElement>('[data-part="game-done-level"]');
const doneName = requiredElement<HTMLElement>('[data-part="game-done-name"]');
const doneSummary = requiredElement<HTMLElement>('[data-part="game-done-summary"]');
const restartDialog = requiredElement<HTMLDialogElement>('[data-part="game-restart"]');
const fullscreenButton = requiredElement<HTMLButtonElement>('[data-part="game-fullscreen"]');
const swatchTemplate = requiredElement<HTMLTemplateElement>('[data-part="game-swatch-template"]');
const labelTemplate = requiredElement<HTMLTemplateElement>('[data-part="game-label-template"]');
const coachSwatchTemplate = requiredElement<HTMLTemplateElement>(
  '[data-part="game-coach-swatch-template"]',
);
const paintContext = paintCanvas.getContext('2d');
const peekContext = peekCanvas.getContext('2d');
const colorContext = document.createElement('canvas').getContext('2d');
const state: PaintingState = {
  drawing: null,
  freeIndex: 0,
  isPeeking: false,
  mode: PaintMode.BY_NUMBER,
  selectedNumber: 1,
};
const timers: PaintingTimers = { toast: null };

export function closePainting(): void {
  state.drawing = null;
  painting.hidden = true;
  painting.toggleAttribute('data-ready', false);
  restartDialog.close();
  doneDialog.close();
}

export async function openDrawing(id: string): Promise<boolean> {
  const item = document.querySelector<HTMLElement>(
    `[data-part="game-item"][data-id="${CSS.escape(id)}"]`,
  );
  const { ink: inkUrl = '', map: mapUrl = '', title: drawingTitle = '' } = item?.dataset ?? {};
  if (item == null || paintContext == null) {
    return false;
  }
  painting.hidden = false;
  showMode(savedMode(loadProgress()[id]));
  title.textContent = drawingTitle;
  loading.hidden = false;
  sheet.style.visibility = 'hidden';
  fitSheet();
  const drawing = await loadDrawing(id, { ink: inkUrl, map: mapUrl }, paintContext);
  state.drawing = drawing;
  setPeeking(false);
  fillLeftovers(drawing);
  state.selectedNumber = numberToSelect(drawing);
  renderLabels(drawing);
  loading.hidden = true;
  sheet.style.visibility = 'visible';
  drawAll();
  renderSwatches();
  fitSheet();
  enterSwatches();
  painting.toggleAttribute('data-ready', true);
  return true;
}

async function loadDrawing(
  id: string,
  urls: DrawingUrls,
  context: CanvasRenderingContext2D,
): Promise<ActiveDrawing> {
  const [data, mapPixels] = await Promise.all([loadGameData(id), imagePixels(urls.map)]);
  await drawInk(urls.ink);
  const saved = loadProgress()[id];
  const drawing: ActiveDrawing = {
    animating: new Set(),
    data,
    freeColors: new Map(saved?.freeColors),
    hasSolution: false,
    id,
    image: context.createImageData(SHEET_WIDTH_IN_PIXELS, SHEET_HEIGHT_IN_PIXELS),
    numberColors: new Map(saved?.numberColors),
    regions: regionIndex(mapPixels, data.regions.length),
    shownNumbers: shownColorNumbers(data.palette, data.regions),
    since: Date.now(),
    spentInMilliseconds: saved?.spentInMilliseconds ?? 0,
  };
  return drawing;
}

export function showLoadError(): void {
  showToast(copy.text.gameToastLoadError);
}

async function drawInk(url: string): Promise<void> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const context = inkCanvas.getContext('2d');
  context?.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
  context?.drawImage(image, 0, 0, inkCanvas.width, inkCanvas.height);
}

async function imagePixels(url: string): Promise<Uint8ClampedArray> {
  const image = new Image();
  image.src = url;
  await image.decode();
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

function animateFill(drawing: ActiveDrawing, region: number): void {
  const target = regionColor(drawing, region);
  if (isMotionReduced() || paintContext == null) {
    paintRegion(drawing.image, drawing.regions, region, target);
    paintContext?.putImageData(drawing.image, 0, 0);
    return;
  }
  const base = regionColors(drawing.image, drawing.regions, region);
  const start = performance.now();
  drawing.animating.add(region);
  const step = (now: number): void => {
    if (state.drawing !== drawing || !drawing.animating.has(region)) {
      return;
    }
    const progress = Math.min(1, (now - start) / FILL_DURATION_IN_MILLISECONDS);
    const share = 1 - (1 - progress) ** CUBIC_POWER_NUMBER;
    shadeRegion(drawing.image, drawing.regions, { base, color: target, index: region, share });
    paintContext.putImageData(drawing.image, 0, 0);
    if (progress < 1) {
      globalThis.requestAnimationFrame(step);
      return;
    }
    drawing.animating.delete(region);
  };
  globalThis.requestAnimationFrame(step);
}

function settleAnimations(drawing: ActiveDrawing): void {
  if (drawing.animating.size === 0) {
    return;
  }
  for (const region of drawing.animating) {
    paintRegion(drawing.image, drawing.regions, region, regionColor(drawing, region));
  }
  drawing.animating.clear();
  paintContext?.putImageData(drawing.image, 0, 0);
}

function celebrate(drawing: ActiveDrawing): void {
  const minuteCount = Math.max(
    1,
    Math.round(drawing.spentInMilliseconds / MILLISECONDS_PER_MINUTE_COUNT),
  );
  doneSummary.textContent = gameDoneSummary(minuteCount);
  doneName.textContent = title.textContent;
  doneLevel.dataset.level =
    gameDrawings.find(({ id }) => id === drawing.id)?.level ?? DrawingLevel.SIMPLE;
  drawSnapshot(doneImage);
  showConfetti();
  doneDialog.showModal();
  doneDialog.focus();
}

function completeDrawing(): void {
  const { drawing } = state;
  if (drawing == null) {
    return;
  }
  for (const [position, region] of drawing.data.regions.entries()) {
    if (region.number === 0) {
      continue;
    }
    if (state.mode === PaintMode.BY_NUMBER) {
      drawing.numberColors.set(position + 1, region.number);
      continue;
    }
    if (!drawing.freeColors.has(position + 1)) {
      drawing.freeColors.set(position + 1, state.freeIndex);
    }
  }
  state.selectedNumber = numberToSelect(drawing);
  settleAnimations(drawing);
  drawAll();
  renderSwatches();
  refreshSheet();
  persist(drawing);
  celebrate(drawing);
}

function drawAll(): void {
  const { drawing } = state;
  if (drawing == null || paintContext == null) {
    return;
  }
  for (let region = 1; region < drawing.regions.starts.length - 1; region += 1) {
    if (drawing.animating.has(region)) {
      continue;
    }
    paintShownRegion(drawing, region);
  }
  paintContext.putImageData(drawing.image, 0, 0);
  for (const label of labels.querySelectorAll<SVGTextElement>('text')) {
    const region = Number(label.dataset.region);
    label.toggleAttribute('data-painted', drawing.numberColors.has(region));
    label.toggleAttribute('data-current', Number(label.dataset.number) === state.selectedNumber);
  }
  updateCoach();
}

function drawSolution(drawing: ActiveDrawing): void {
  if (drawing.hasSolution || peekContext == null) {
    return;
  }
  const image = peekContext.createImageData(SHEET_WIDTH_IN_PIXELS, SHEET_HEIGHT_IN_PIXELS);
  for (let region = 1; region < drawing.regions.starts.length - 1; region += 1) {
    const { number = 0 } = drawing.data.regions[region - 1] ?? {};
    paintRegion(
      image,
      drawing.regions,
      region,
      number > 0 ? paletteColor(drawing, number) : whiteColor,
    );
  }
  peekContext.putImageData(image, 0, 0);
  drawing.hasSolution = true;
}

function endToast(): void {
  globalThis.clearTimeout(timers.toast ?? undefined);
  timers.toast = null;
  coach.toggleAttribute('data-flash', false);
  updateCoach();
}

function enterSwatches(): void {
  numberSwatches.toggleAttribute('data-entering', true);
  globalThis.setTimeout(() => {
    numberSwatches.toggleAttribute('data-entering', false);
  }, SWATCH_ENTRANCE_IN_MILLISECONDS);
}

function fillLeftovers(drawing: ActiveDrawing): void {
  if (!drawing.data.palette.every((entry) => isColorDone(drawing, entry.number))) {
    return;
  }
  for (const [position, region] of drawing.data.regions.entries()) {
    if (region.number === 0) {
      continue;
    }
    drawing.numberColors.set(position + 1, region.number);
  }
}

function numberToSelect(drawing: ActiveDrawing): number {
  const numbers = [...drawing.shownNumbers.keys()];
  return numbers.find((number) => !isColorDone(drawing, number)) ?? numbers.at(-1) ?? 1;
}

function isColorDone(drawing: ActiveDrawing, number: number): boolean {
  return regionsOf(drawing, number).every(
    (region) => drawing.numberColors.has(region) || drawing.data.regions[region - 1]?.label == null,
  );
}

function isDrawingDone(drawing: ActiveDrawing): boolean {
  return drawing.data.palette.every((entry) => isColorDone(drawing, entry.number));
}

function nearestOpenRegion(drawing: ActiveDrawing, point: SheetPoint, reach: number): number {
  const isOpen = (region: number): boolean =>
    region > 0 &&
    drawing.data.regions[region - 1]?.number === state.selectedNumber &&
    !drawing.numberColors.has(region);
  const tapped = drawing.regions.owners[point.row * SHEET_WIDTH_IN_PIXELS + point.column] ?? 0;
  if (isOpen(tapped)) {
    return tapped;
  }
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (
    let row = Math.max(0, point.row - reach);
    row <= Math.min(SHEET_HEIGHT_IN_PIXELS - 1, point.row + reach);
    row += 1
  ) {
    for (
      let column = Math.max(0, point.column - reach);
      column <= Math.min(SHEET_WIDTH_IN_PIXELS - 1, point.column + reach);
      column += 1
    ) {
      const distance = Math.hypot(column - point.column, row - point.row);
      const candidate = drawing.regions.owners[row * SHEET_WIDTH_IN_PIXELS + column] ?? 0;
      if (distance > reach || distance >= bestDistance || !isOpen(candidate)) {
        continue;
      }
      best = candidate;
      bestDistance = distance;
    }
  }
  return best === 0 ? tapped : best;
}

function paintShownRegion(drawing: ActiveDrawing, region: number): void {
  const { number = 0 } = drawing.data.regions[region - 1] ?? {};
  const isHinted =
    state.mode === PaintMode.BY_NUMBER &&
    !state.isPeeking &&
    number > 0 &&
    number === state.selectedNumber &&
    !drawing.numberColors.has(region);
  if (isHinted) {
    stripeRegion(drawing.image, drawing.regions, region, paletteColor(drawing, number));
    return;
  }
  paintRegion(drawing.image, drawing.regions, region, regionColor(drawing, region));
}

function paletteColor(drawing: ActiveDrawing, number: number): RgbColor {
  const entry = drawing.data.palette.find((candidate) => candidate.number === number);
  return entry == null || colorContext == null
    ? whiteColor
    : colorFromText(entry.color, colorContext);
}

function freeColor(index: number): RgbColor {
  const swatch = freeSwatchButtons.find((button) => Number(button.dataset.free) === index);
  if (swatch == null || colorContext == null || index === ERASER_INDEX) {
    return whiteColor;
  }
  return colorFromText(getComputedStyle(swatch).getPropertyValue('--swatch-color'), colorContext);
}

function persist(drawing: ActiveDrawing): void {
  const now = Date.now();
  drawing.spentInMilliseconds += now - drawing.since;
  drawing.since = now;
  const paintedRatio = coveredRatio(drawing.data.regions, drawing.numberColors);
  const isPainted =
    state.mode === PaintMode.FREE
      ? [...drawing.freeColors.values()].some((color) => color !== ERASER_INDEX)
      : paintedRatio > 0;
  const progress: DrawingProgress = {
    freeColors: [...drawing.freeColors],
    freeRatio: coveredRatio(drawing.data.regions, drawing.freeColors),
    lastMode: state.mode,
    lastPaintedAt: now,
    numberColors: [...drawing.numberColors],
    paintedRatio,
    spentInMilliseconds: drawing.spentInMilliseconds,
    thumbnailUrl: isPainted ? thumbnailUrl() : null,
  };
  saveDrawingProgress(drawing.id, progress);
}

function drawSnapshot(canvas: HTMLCanvasElement): boolean {
  const context = canvas.getContext('2d');
  if (context == null) {
    return false;
  }
  const scale = Math.min(canvas.width / paintCanvas.width, canvas.height / paintCanvas.height);
  const width = paintCanvas.width * scale;
  const height = paintCanvas.height * scale;
  const left = (canvas.width - width) / CENTER_DIVISOR;
  const top = (canvas.height - height) / CENTER_DIVISOR;
  context.fillStyle = colorText(whiteColor);
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(paintCanvas, left, top, width, height);
  context.drawImage(inkCanvas, left, top, width, height);
  return true;
}

function thumbnailUrl(): string | null {
  const canvas = document.createElement('canvas');
  canvas.width = THUMBNAIL_WIDTH_IN_PIXELS;
  canvas.height = THUMBNAIL_HEIGHT_IN_PIXELS;
  return drawSnapshot(canvas) ? canvas.toDataURL('image/jpeg', THUMBNAIL_QUALITY_RATIO) : null;
}

function pointerVerbText(clickText: string, touchText: string): string {
  return mousePointerQuery.matches ? clickText : touchText;
}

function regionColor(drawing: ActiveDrawing, region: number): RgbColor {
  if (state.mode === PaintMode.FREE) {
    const index = drawing.freeColors.get(region);
    return index == null || index === ERASER_INDEX ? whiteColor : freeColor(index);
  }
  const number = drawing.numberColors.get(region);
  return number == null ? whiteColor : paletteColor(drawing, number);
}

function regionsOf(drawing: ActiveDrawing, number: number): ReadonlyArray<number> {
  const regions: number[] = [];
  for (const [position, region] of drawing.data.regions.entries()) {
    if (region.number !== number) {
      continue;
    }
    regions.push(position + 1);
  }
  return regions;
}

function renderLabels(drawing: ActiveDrawing): void {
  const textElements: SVGTextElement[] = [];
  for (const [position, region] of drawing.data.regions.entries()) {
    const label = labelTemplate.content.querySelector('text')?.cloneNode(true);
    if (region.label == null || region.number === 0 || !(label instanceof SVGTextElement)) {
      continue;
    }
    label.dataset.region = String(position + 1);
    label.dataset.number = String(region.number);
    label.setAttribute('x', String(region.label.column));
    label.setAttribute('y', String(region.label.row));
    label.setAttribute('font-size', (region.label.size * LABEL_SCALE_NUMBER).toFixed(1));
    label.textContent = String(drawing.shownNumbers.get(region.number) ?? region.number);
    textElements.push(label);
  }
  labels.replaceChildren(...textElements);
}

function renderSwatches(): void {
  const { drawing } = state;
  freeSwatches.hidden = state.mode !== PaintMode.FREE;
  numberSwatches.hidden = state.mode !== PaintMode.BY_NUMBER;
  peekButton.hidden = state.mode !== PaintMode.BY_NUMBER;
  for (const button of freeSwatchButtons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.free) === state.freeIndex));
  }
  if (drawing == null) {
    return;
  }
  const swatches: HTMLElement[] = [];
  for (const entry of drawing.data.palette) {
    const shownNumber = drawing.shownNumbers.get(entry.number);
    const swatch = templateElement(swatchTemplate);
    if (shownNumber == null || swatch == null) {
      continue;
    }
    swatch.dataset.number = String(entry.number);
    swatch.style.setProperty('--swatch-color', entry.color);
    swatch.style.setProperty('--entry-index', String(swatches.length));
    swatch.setAttribute('aria-label', gameColorNameLabel(shownNumber, colorNameText(entry.name)));
    swatch.dataset.colorName = colorNameText(entry.name);
    swatch.setAttribute('aria-pressed', String(entry.number === state.selectedNumber));
    swatch.toggleAttribute('data-done', isColorDone(drawing, entry.number));
    const number = swatch.querySelector('.game-palette-swatch-number');
    if (number != null) {
      number.textContent = String(shownNumber);
    }
    swatches.push(swatch);
  }
  numberSwatches.replaceChildren(...swatches);
}

function setMode(next: PaintMode): void {
  if (state.drawing != null && next !== state.mode) {
    showToast(copy.text.gameToastModes);
  }
  showMode(next);
  setPeeking(false);
  drawAll();
  renderSwatches();
  fitSheet();
  refreshSheet();
}

function showMode(next: PaintMode): void {
  state.mode = next;
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === next));
  }
}

function setPeeking(isPeeking: boolean): void {
  const { drawing } = state;
  state.isPeeking = isPeeking && drawing != null;
  if (state.isPeeking && drawing != null) {
    drawSolution(drawing);
  }
  sheet.toggleAttribute('data-peeking', state.isPeeking);
  peekButton.setAttribute('aria-pressed', String(state.isPeeking));
  const peekLabel = state.isPeeking ? copy.text.gamePeekBack : copy.text.gamePeek;
  peekButton.setAttribute('aria-label', peekLabel);
  peekButton.dataset.tooltip = peekLabel;
  endToast();
}

function showToast(text: string): void {
  globalThis.clearTimeout(timers.toast ?? undefined);
  coach.textContent = text;
  coach.toggleAttribute('data-flash', false);
  coach.getBoundingClientRect();
  coach.toggleAttribute('data-flash', true);
  timers.toast = globalThis.setTimeout(endToast, TOAST_DURATION_IN_MILLISECONDS);
}

function sheetPoint(clientX: number, clientY: number): SheetPoint | null {
  const bounds = paintCanvas.getBoundingClientRect();
  const column = Math.floor(((clientX - bounds.left) / bounds.width) * SHEET_WIDTH_IN_PIXELS);
  const row = Math.floor(((clientY - bounds.top) / bounds.height) * SHEET_HEIGHT_IN_PIXELS);
  if (column < 0 || row < 0 || column >= SHEET_WIDTH_IN_PIXELS || row >= SHEET_HEIGHT_IN_PIXELS) {
    return null;
  }
  return { column, reach: bounds.width / SHEET_WIDTH_IN_PIXELS, row };
}

function tapDrawing(clientX: number, clientY: number): void {
  const { drawing } = state;
  const point = sheetPoint(clientX, clientY);
  if (drawing == null || point == null) {
    return;
  }
  if (state.isPeeking) {
    setPeeking(false);
    return;
  }
  if (state.mode === PaintMode.FREE) {
    const region = drawing.regions.owners[point.row * SHEET_WIDTH_IN_PIXELS + point.column] ?? 0;
    if (region === 0) {
      return;
    }
    const wasCovered = coveredRatio(drawing.data.regions, drawing.freeColors) >= 1;
    drawing.freeColors.set(region, state.freeIndex);
    showRipple(clientX, clientY, colorText(freeColor(state.freeIndex)));
    const isFinished = !wasCovered && coveredRatio(drawing.data.regions, drawing.freeColors) >= 1;
    animateFill(drawing, region);
    if (isFinished) {
      settleAnimations(drawing);
    }
    persist(drawing);
    if (isFinished) {
      celebrate(drawing);
    }
    return;
  }
  const reach = Math.max(
    TAP_REACH_MINIMUM_IN_PIXELS,
    Math.round(TAP_REACH_IN_PIXELS / point.reach),
  );
  const region = nearestOpenRegion(drawing, point, reach);
  const { number = 0 } = drawing.data.regions[region - 1] ?? {};
  if (region === 0 || number === 0 || drawing.numberColors.has(region)) {
    return;
  }
  if (number !== state.selectedNumber) {
    showToast(gameToastWrongColor(drawing.shownNumbers.get(number) ?? number));
    return;
  }
  drawing.numberColors.set(region, number);
  showRipple(clientX, clientY, colorText(paletteColor(drawing, number)));
  animateFill(drawing, region);
  finishTap(drawing, region, number);
}

function finishTap(drawing: ActiveDrawing, region: number, number: number): void {
  if (!isColorDone(drawing, number)) {
    labels
      .querySelector(`[data-region="${String(region)}"]`)
      ?.toggleAttribute('data-painted', true);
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
    state.selectedNumber = numberToSelect(drawing);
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

function colorText(color: RgbColor): string {
  return `rgb(${color.join(' ')})`;
}

function updateCoach(): void {
  const { drawing } = state;
  if (drawing == null || timers.toast != null) {
    return;
  }
  if (state.isPeeking) {
    coach.textContent = copy.text.gameCoachPeek;
    return;
  }
  if (state.mode === PaintMode.FREE) {
    coach.textContent = pointerVerbText(copy.text.gameCoachFreeClick, copy.text.gameCoachFreeTouch);
    return;
  }
  if (isDrawingDone(drawing)) {
    coach.textContent = copy.text.gameCoachDone;
    return;
  }
  const swatch = templateElement(coachSwatchTemplate);
  const entry = drawing.data.palette.find((candidate) => candidate.number === state.selectedNumber);
  const number = swatch?.querySelector('.game-coach-swatch-number');
  if (swatch == null || number == null) {
    return;
  }
  swatch.style.setProperty('--swatch-color', entry?.color ?? '');
  number.textContent = String(
    drawing.shownNumbers.get(state.selectedNumber) ?? state.selectedNumber,
  );
  coach.replaceChildren(
    pointerVerbText(copy.text.gameCoachNumberClick, copy.text.gameCoachNumberTouch),
    ' ',
    swatch,
  );
}

function updateFullscreen(): void {
  const isFull = document.fullscreenElement != null;
  const label = isFull ? copy.text.gameFullscreenExit : copy.text.gameFullscreenEnter;
  fullscreenButton.toggleAttribute('data-toggled', isFull);
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenButton.dataset.tooltip = label;
}

onSheetTap((point) => {
  tapDrawing(point.left, point.top);
});
numberSwatches.addEventListener('click', (event) => {
  const swatch =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>('.game-palette-swatch')
      : null;
  if (swatch == null) {
    return;
  }
  state.selectedNumber = Number(swatch.dataset.number);
  for (const other of numberSwatches.querySelectorAll('.game-palette-swatch')) {
    other.setAttribute('aria-pressed', String(other === swatch));
  }
  setPeeking(false);
  drawAll();
});
for (const button of freeSwatchButtons) {
  if (button.dataset.paint != null) {
    button.style.setProperty('--swatch-color', `var(--paint-${button.dataset.paint})`);
  }
  button.addEventListener('click', () => {
    state.freeIndex = Number(button.dataset.free);
    renderSwatches();
  });
}
for (const button of modeButtons) {
  button.addEventListener('click', () => {
    setMode(button.dataset.mode === PaintMode.FREE ? PaintMode.FREE : PaintMode.BY_NUMBER);
  });
}
peekButton.addEventListener('click', () => {
  setPeeking(!state.isPeeking);
  drawAll();
});
requiredElement<HTMLButtonElement>('[data-part="game-restart-open"]').addEventListener(
  'click',
  () => {
    restartDialog.showModal();
    restartDialog.focus();
  },
);
requiredElement<HTMLButtonElement>('[data-part="game-restart-cancel"]').addEventListener(
  'click',
  () => {
    restartDialog.close();
  },
);
requiredElement<HTMLButtonElement>('[data-part="game-restart-confirm"]').addEventListener(
  'click',
  () => {
    restartDialog.close();
    const { drawing } = state;
    if (drawing == null) {
      return;
    }
    if (state.mode === PaintMode.FREE) {
      drawing.freeColors.clear();
    } else {
      drawing.numberColors.clear();
    }
    state.selectedNumber = numberToSelect(drawing);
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
requiredElement<HTMLButtonElement>('[data-part="game-done-view"]').addEventListener('click', () => {
  doneDialog.close();
});
fullscreenButton.hidden = !document.fullscreenEnabled;
fullscreenButton.addEventListener('click', () => {
  const request =
    document.fullscreenElement == null ? painting.requestFullscreen() : document.exitFullscreen();
  request.catch(() => null);
});
document.addEventListener('fullscreenchange', updateFullscreen);

type ActiveDrawing = {
  animating: Set<number>;
  data: DrawingData;
  freeColors: Map<number, number>;
  hasSolution: boolean;
  id: string;
  image: ImageData;
  numberColors: Map<number, number>;
  regions: RegionIndex;
  shownNumbers: ReadonlyMap<number, number>;
  since: number;
  spentInMilliseconds: number;
};

type DrawingUrls = { ink: string; map: string };

type PaintingState = {
  drawing: ActiveDrawing | null;
  freeIndex: number;
  isPeeking: boolean;
  mode: PaintMode;
  selectedNumber: number;
};

type PaintingTimers = { toast: ReturnType<typeof globalThis.setTimeout> | null };

type SheetPoint = { column: number; reach: number; row: number };
