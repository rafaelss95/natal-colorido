import type { ComponentStatistics, GridSize } from '#build/connected-components';
import type { Crop } from '#build/segmentation';
import { chamferDistances } from '#build/chamfer-distance';
import { roundToTenths } from '#build/python-number';
import { componentCrop, componentMask } from '#build/segmentation';

const CHAMFER_BORDER_IN_PIXELS = 2;
const LABEL_MINIMUM_DISTANCE_IN_PIXELS = 6;
const LABEL_SCALE_RATIO = 1.05;
const MAXIMUM_LABEL_SIZE_IN_PIXELS = 30;
const MINIMUM_LABEL_SIZE_IN_PIXELS = 10;

export function placeLabel(
  labels: Int32Array,
  size: GridSize,
  component: ComponentStatistics,
): RegionLabel | null {
  const crop = componentCrop(component, size, CHAMFER_BORDER_IN_PIXELS);
  const distances = chamferDistances(
    componentMask(labels, size.width, crop, component.label),
    crop,
  );
  let deepest = { distance: 0, pixel: 0 };
  for (const [pixel, distance] of distances.entries()) {
    const depth = Math.min(distance, edgeDistance(pixel, crop, size));
    if (depth <= deepest.distance) {
      continue;
    }
    deepest = { distance: depth, pixel };
  }
  if (deepest.distance < LABEL_MINIMUM_DISTANCE_IN_PIXELS) {
    return null;
  }
  const row = Math.trunc(deepest.pixel / crop.width);
  return {
    column: crop.left + deepest.pixel - row * crop.width,
    row: crop.top + row,
    ...labelSize(deepest.distance * LABEL_SCALE_RATIO),
  };
}

function edgeDistance(pixel: number, crop: Crop, { height, width }: GridSize): number {
  const cropRow = Math.trunc(pixel / crop.width);
  const column = crop.left + pixel - cropRow * crop.width;
  const row = crop.top + cropRow;
  return Math.min(column + 1, width - column, row + 1, height - row);
}

function labelSize(scaled: number): LabelSize {
  if (scaled <= MINIMUM_LABEL_SIZE_IN_PIXELS) {
    return { isSizeClamped: true, size: MINIMUM_LABEL_SIZE_IN_PIXELS };
  } else if (scaled >= MAXIMUM_LABEL_SIZE_IN_PIXELS) {
    return { isSizeClamped: true, size: MAXIMUM_LABEL_SIZE_IN_PIXELS };
  }
  return { isSizeClamped: false, size: roundToTenths(scaled) };
}

type LabelSize = { isSizeClamped: boolean; size: number };

export type RegionLabel = { column: number; isSizeClamped: boolean; row: number; size: number };
