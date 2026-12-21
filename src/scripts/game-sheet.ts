import type { RgbColor } from '#scripts/game-canvas';
import type { ActiveDrawing } from '#scripts/game-painting-state';
import type { SheetPoint } from '#scripts/game-regions';
import { requiredElement } from '#scripts/elements';
import {
  SHEET_HEIGHT_IN_PIXELS,
  SHEET_WIDTH_IN_PIXELS,
  SheetPixels,
  whiteColor,
} from '#scripts/game-canvas';
import { colorText, freeColor, paletteColor } from '#scripts/game-colors';
import { isMotionReduced } from '#scripts/game-effects';
import { paintingState } from '#scripts/game-painting-state';
import { ERASER_INDEX, PaintMode } from '#source/paint-progress';

const CENTER_DIVISOR = 2;
const CUBIC_POWER_NUMBER = 3;
const FILL_DURATION_IN_MILLISECONDS = 260;
const THUMBNAIL_HEIGHT_IN_PIXELS = 300;
const THUMBNAIL_QUALITY_RATIO = 0.8;
const THUMBNAIL_WIDTH_IN_PIXELS = 240;
const paintCanvas = requiredElement('[data-part="game-paint"]', HTMLCanvasElement);
const peekCanvas = requiredElement('[data-part="game-peek"]', HTMLCanvasElement);
const inkCanvas = requiredElement('[data-part="game-ink"]', HTMLCanvasElement);
export const paintContext = paintCanvas.getContext('2d');
const peekContext = peekCanvas.getContext('2d');
const solvedDrawings = new WeakSet<ActiveDrawing>();

export function animateFill(drawing: ActiveDrawing, region: number): void {
  const target = regionColor(drawing, region);
  if (isMotionReduced() || paintContext == null) {
    pixelsOf(drawing).paint(region, target);
    paintContext?.putImageData(drawing.image, 0, 0);
    return;
  }
  const base = pixelsOf(drawing).colorsOf(region);
  const start = performance.now();
  drawing.animating.add(region);
  const step = (now: number): void => {
    if (paintingState.drawing !== drawing || !drawing.animating.has(region)) {
      return;
    }
    const progress = Math.min(1, (now - start) / FILL_DURATION_IN_MILLISECONDS);
    const share = 1 - (1 - progress) ** CUBIC_POWER_NUMBER;
    pixelsOf(drawing).shade({ base, color: target, index: region, share });
    paintContext.putImageData(drawing.image, 0, 0);
    if (progress < 1) {
      globalThis.requestAnimationFrame(step);
      return;
    }
    drawing.animating.delete(region);
  };
  globalThis.requestAnimationFrame(step);
}

export async function drawInk(url: string): Promise<void> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const context = inkCanvas.getContext('2d');
  context?.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
  context?.drawImage(image, 0, 0, inkCanvas.width, inkCanvas.height);
}

export function drawSnapshot(canvas: HTMLCanvasElement): boolean {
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

export function drawSolution(drawing: ActiveDrawing): void {
  if (solvedDrawings.has(drawing) || peekContext == null) {
    return;
  }
  const image = peekContext.createImageData(SHEET_WIDTH_IN_PIXELS, SHEET_HEIGHT_IN_PIXELS);
  const solution = new SheetPixels(image, drawing.regions);
  for (let region = 1; region < drawing.regions.starts.length - 1; region += 1) {
    const { number = 0 } = drawing.data.regions[region - 1] ?? {};
    solution.paint(region, number > 0 ? paletteColor(drawing, number) : whiteColor);
  }
  peekContext.putImageData(image, 0, 0);
  solvedDrawings.add(drawing);
}

function pixelsOf(drawing: ActiveDrawing): SheetPixels {
  return new SheetPixels(drawing.image, drawing.regions);
}

export function paintShownRegions(drawing: ActiveDrawing): void {
  for (let region = 1; region < drawing.regions.starts.length - 1; region += 1) {
    if (drawing.animating.has(region)) {
      continue;
    }
    paintShownRegion(drawing, region);
  }
  paintContext?.putImageData(drawing.image, 0, 0);
}

function paintShownRegion(drawing: ActiveDrawing, region: number): void {
  const { number = 0 } = drawing.data.regions[region - 1] ?? {};
  if (isHintedRegion(drawing, region, number)) {
    pixelsOf(drawing).stripe(region, paletteColor(drawing, number));
    return;
  }
  pixelsOf(drawing).paint(region, regionColor(drawing, region));
}

function isHintedRegion(drawing: ActiveDrawing, region: number, number: number): boolean {
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      return (
        !paintingState.isPeeking &&
        number > 0 &&
        number === paintingState.selectedNumber &&
        !drawing.numberColors.has(region)
      );
    case PaintMode.FREE:
      return false;
  }
}

function regionColor(drawing: ActiveDrawing, region: number): RgbColor {
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      return numberRegionColor(drawing, region);
    case PaintMode.FREE:
      return freeRegionColor(drawing, region);
  }
}

function freeRegionColor(drawing: ActiveDrawing, region: number): RgbColor {
  const index = drawing.freeColors.get(region);
  return index == null || index === ERASER_INDEX ? whiteColor : freeColor(index);
}

function numberRegionColor(drawing: ActiveDrawing, region: number): RgbColor {
  const number = drawing.numberColors.get(region);
  return number == null ? whiteColor : paletteColor(drawing, number);
}

export function settleAnimations(drawing: ActiveDrawing): void {
  if (drawing.animating.size === 0) {
    return;
  }
  for (const region of drawing.animating) {
    pixelsOf(drawing).paint(region, regionColor(drawing, region));
  }
  drawing.animating.clear();
  paintContext?.putImageData(drawing.image, 0, 0);
}

export function sheetPoint(clientX: number, clientY: number): SheetPoint | null {
  const bounds = paintCanvas.getBoundingClientRect();
  const column = Math.floor(((clientX - bounds.left) / bounds.width) * SHEET_WIDTH_IN_PIXELS);
  const row = Math.floor(((clientY - bounds.top) / bounds.height) * SHEET_HEIGHT_IN_PIXELS);
  if (column < 0 || row < 0 || column >= SHEET_WIDTH_IN_PIXELS || row >= SHEET_HEIGHT_IN_PIXELS) {
    return null;
  }
  return { column, reach: bounds.width / SHEET_WIDTH_IN_PIXELS, row };
}

export function thumbnailUrl(): string | null {
  const canvas = document.createElement('canvas');
  canvas.width = THUMBNAIL_WIDTH_IN_PIXELS;
  canvas.height = THUMBNAIL_HEIGHT_IN_PIXELS;
  return drawSnapshot(canvas) ? canvas.toDataURL('image/jpeg', THUMBNAIL_QUALITY_RATIO) : null;
}
