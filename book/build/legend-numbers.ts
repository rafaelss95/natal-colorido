import type { AnalyzedRegion } from '#build/drawing-analysis.ts';
import type { PaletteEntry } from '#build/palette.ts';

export function legendNumbers(
  palette: ReadonlyArray<PaletteEntry>,
  regions: ReadonlyArray<AnalyzedRegion>,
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
