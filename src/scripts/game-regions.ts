import type { ActiveDrawing } from '#scripts/game-painting-state';
import { SHEET_HEIGHT_IN_PIXELS, SHEET_WIDTH_IN_PIXELS } from '#scripts/game-canvas';
import { paintingState } from '#scripts/game-painting-state';

export function fillLeftovers(drawing: ActiveDrawing): void {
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

export function isColorDone(drawing: ActiveDrawing, number: number): boolean {
  return regionsOf(drawing, number).every(
    (region) => drawing.numberColors.has(region) || drawing.data.regions[region - 1]?.label == null,
  );
}

export function isDrawingDone(drawing: ActiveDrawing): boolean {
  return drawing.data.palette.every((entry) => isColorDone(drawing, entry.number));
}

export function nearestOpenRegion(
  drawing: ActiveDrawing,
  point: SheetPoint,
  reach: number,
): number {
  const isOpen = (region: number): boolean =>
    region > 0 &&
    drawing.data.regions[region - 1]?.number === paintingState.selectedNumber &&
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

export function numberToSelect(drawing: ActiveDrawing): number {
  const numbers = [...drawing.shownNumbers.keys()];
  return numbers.find((number) => !isColorDone(drawing, number)) ?? numbers.at(-1) ?? 1;
}

export function regionsOf(drawing: ActiveDrawing, number: number): ReadonlyArray<number> {
  const regions: number[] = [];
  for (const [position, region] of drawing.data.regions.entries()) {
    if (region.number !== number) {
      continue;
    }
    regions.push(position + 1);
  }
  return regions;
}

export type SheetPoint = { column: number; reach: number; row: number };
