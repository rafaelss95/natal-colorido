import type { DrawingAnalysis } from '#build/drawing-analysis.ts';
import type { JsonValue } from '#build/json-text.ts';
import type { RegionLabel } from '#build/label-placement.ts';
import { FixedDecimal } from '#build/json-text.ts';

export function gameDataJson({ palette, regions, size }: DrawingAnalysis): JsonValue {
  return {
    height: size.height,
    palette: palette.map(({ color, name, number }) => ({ color, name, number })),
    regions: regions.map(({ label, number }) => ({ label: labelJson(label), number })),
    width: size.width,
  };
}

function labelJson(label: RegionLabel | null): JsonValue {
  if (label == null) {
    return null;
  }
  const size = label.isSizeClamped ? label.size : new FixedDecimal(label.size, 1);
  return { column: label.column, row: label.row, size };
}
