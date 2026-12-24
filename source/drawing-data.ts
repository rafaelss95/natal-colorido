import type { ColorName } from '#source/color-name';

export function shownColorNumbers(
  palette: ReadonlyArray<PaletteColor>,
  regions: ReadonlyArray<DrawingRegion>,
): ReadonlyMap<number, number> {
  const labeledNumbers = new Set<number>();
  for (const { label, number } of regions) {
    if (label == null || number === 0) {
      continue;
    }
    labeledNumbers.add(number);
  }
  const shownNumbers = new Map<number, number>();
  for (const { number } of palette) {
    if (!labeledNumbers.has(number)) {
      continue;
    }
    shownNumbers.set(number, shownNumbers.size + 1);
  }
  return shownNumbers;
}

export type DrawingData = {
  height: number;
  palette: ReadonlyArray<PaletteColor>;
  regions: ReadonlyArray<DrawingRegion>;
  width: number;
};

export type DrawingLabel = { column: number; row: number; size: number };

export type DrawingRegion = { label: DrawingLabel | null; number: number };

export type PaletteColor = { color: string; name: ColorName; number: number };
