import type { GridSize } from '#build/connected-components.ts';
import type { RegionLabel } from '#build/label-placement.ts';
import type { PaletteEntry } from '#build/palette.ts';
import type { RasterImage } from '#build/raster-image.ts';
import { placeLabel } from '#build/label-placement.ts';
import { buildPalette } from '#build/palette.ts';
import { regionIdentifiers } from '#build/region-map.ts';
import { segmentDrawing } from '#build/segmentation.ts';

export function analyzeDrawing(line: RasterImage, color: RasterImage): DrawingAnalysis {
  const segmentation = segmentDrawing(line, color);
  const palette = buildPalette(
    segmentation.regions.map(({ color: regionColor, component, isBlank }) => ({
      area: component.area,
      color: regionColor,
      isBlank,
    })),
  );
  const regions = segmentation.regions.map(({ component }, index) => {
    const number = palette.regionNumbers[index] ?? 0;
    const label =
      number === 0 ? null : placeLabel(segmentation.labels, segmentation.size, component);
    return { label, number };
  });
  const identifiers = regionIdentifiers(
    segmentation.labels,
    segmentation.size,
    segmentation.regions.map(({ component }) => component.label),
  );
  return { identifiers, palette: palette.entries, regions, size: segmentation.size };
}

export function labeledColorCount({ palette, regions }: DrawingAnalysis): number {
  const labeledNumbers = new Set<number>();
  for (const { label, number } of regions) {
    if (label == null || number === 0) {
      continue;
    }
    labeledNumbers.add(number);
  }
  return palette.filter(({ number }) => labeledNumbers.has(number)).length;
}

export type AnalyzedRegion = { label: RegionLabel | null; number: number };

export type DrawingAnalysis = {
  identifiers: Int32Array;
  palette: ReadonlyArray<PaletteEntry>;
  regions: ReadonlyArray<AnalyzedRegion>;
  size: GridSize;
};
