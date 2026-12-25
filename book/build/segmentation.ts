import type { GridSize, RasterImage } from '#build/raster-image';
import type { RgbColor } from '#build/rgb-color';
import type { ComponentStatistics } from '#drawing/sprites/components';
import { dilateTowardBottomRight, erodeSquare } from '#build/morphology';
import { dominantColor } from '#build/region-color';
import { baseColor, isWhiteColor } from '#build/shade-colors';
import { Connectivity, labelComponents } from '#drawing/sprites/components';

const CORE_MINIMUM_PIXEL_COUNT = 20;
const CORE_RADIUS_IN_PIXELS = 2;
const INK_THRESHOLD = 170;
const REGION_MINIMUM_AREA = 30;

export function componentCrop(
  { bottomRow, leftColumn, rightColumn, topRow }: ComponentStatistics,
  { height, width }: GridSize,
  borderInPixels: number,
): Crop {
  const left = Math.max(leftColumn - borderInPixels, 0);
  const top = Math.max(topRow - borderInPixels, 0);
  const right = Math.min(rightColumn + borderInPixels, width - 1);
  const bottom = Math.min(bottomRow + borderInPixels, height - 1);
  return { height: bottom - top + 1, left, top, width: right - left + 1 };
}

export function componentMask(
  labels: Int32Array,
  gridWidth: number,
  crop: Crop,
  label: number,
): Uint8Array {
  const mask = new Uint8Array(crop.width * crop.height);
  for (let row = 0; row < crop.height; row += 1) {
    for (let column = 0; column < crop.width; column += 1) {
      const pixel = (crop.top + row) * gridWidth + crop.left + column;
      mask[row * crop.width + column] = labels[pixel] === label ? 1 : 0;
    }
  }
  return mask;
}

export function segmentDrawing(line: RasterImage, color: RasterImage): DrawingSegmentation {
  const size = { height: line.height, width: line.width };
  const ink = line.pixels.map((value) => (value < INK_THRESHOLD ? 1 : 0));
  const open = dilateTowardBottomRight(ink, size).map((value) => (value === 0 ? 1 : 0));
  const { components, labels } = labelComponents({ ...size, pixels: open }, Connectivity.EDGES);
  const regions: SegmentedRegion[] = [];
  for (const component of components) {
    if (component.area < REGION_MINIMUM_AREA) {
      continue;
    }
    const regionColor = baseColor(
      dominantColor(samplePixels(labels, size, component), color.pixels),
    );
    regions.push({ color: regionColor, component, isBlank: isWhiteColor(regionColor) });
  }
  return { labels, regions, size };
}

function samplePixels(
  labels: Int32Array,
  size: GridSize,
  component: ComponentStatistics,
): ReadonlyArray<number> {
  const crop = componentCrop(component, size, CORE_RADIUS_IN_PIXELS);
  const mask = componentMask(labels, size.width, crop, component.label);
  const core = erodeSquare(mask, crop, CORE_RADIUS_IN_PIXELS);
  let corePixelCount = 0;
  for (const value of core) {
    corePixelCount += value;
  }
  const sampled = corePixelCount > CORE_MINIMUM_PIXEL_COUNT ? core : mask;
  const pixels: number[] = [];
  for (let row = 0; row < crop.height; row += 1) {
    for (let column = 0; column < crop.width; column += 1) {
      if (sampled[row * crop.width + column] === 0) {
        continue;
      }
      pixels.push((crop.top + row) * size.width + crop.left + column);
    }
  }
  return pixels;
}

export type Crop = { height: number; left: number; top: number; width: number };

type DrawingSegmentation = {
  labels: Int32Array;
  regions: ReadonlyArray<SegmentedRegion>;
  size: GridSize;
};

type SegmentedRegion = { color: RgbColor; component: ComponentStatistics; isBlank: boolean };
