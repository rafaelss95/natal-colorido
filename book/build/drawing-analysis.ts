import type { GridSize } from '#build/connected-components';
import type { RegionLabel } from '#build/label-placement';
import type { RasterImage } from '#build/raster-image';
import type { PaletteColor } from '#source/drawing-data';
import { placeLabel } from '#build/label-placement';
import { buildPalette } from '#build/palette';
import { regionIdentifiers } from '#build/region-map';
import { segmentDrawing } from '#build/segmentation';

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

type AnalyzedRegion = { label: RegionLabel | null; number: number };

export type DrawingAnalysis = {
  identifiers: Int32Array;
  palette: ReadonlyArray<PaletteColor>;
  regions: ReadonlyArray<AnalyzedRegion>;
  size: GridSize;
};
