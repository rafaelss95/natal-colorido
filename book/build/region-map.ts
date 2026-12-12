import type { GridSize } from '#build/connected-components.ts';
import type { RasterImage } from '#build/raster-image.ts';
import { nearestFeaturePixels } from '#build/feature-transform.ts';
import { createRasterImage } from '#build/raster-image.ts';

const BYTE_MASK = 255;
const BYTE_SHIFT = 8;
const RGB_CHANNEL_COUNT = 3;

export function regionIdentifiers(
  labels: Int32Array,
  size: GridSize,
  regionLabels: ReadonlyArray<number>,
): Int32Array {
  const lookup = new Map<number, number>();
  for (const [position, label] of regionLabels.entries()) {
    lookup.set(label, position + 1);
  }
  const mapped = labels.map((label) => lookup.get(label) ?? 0);
  const isMapped = Uint8Array.from(mapped, (identifier) => (identifier === 0 ? 0 : 1));
  const nearest = nearestFeaturePixels(isMapped, size);
  const identifiers = new Int32Array(mapped.length);
  for (const [pixel, feature] of nearest.entries()) {
    identifiers[pixel] = mapped[feature] ?? 0;
  }
  return identifiers;
}

export function regionMapImage(identifiers: Int32Array, { height, width }: GridSize): RasterImage {
  const image = createRasterImage(width, height, RGB_CHANNEL_COUNT);
  for (const [pixel, identifier] of identifiers.entries()) {
    image.pixels[pixel * RGB_CHANNEL_COUNT] = identifier & BYTE_MASK;
    image.pixels[pixel * RGB_CHANNEL_COUNT + 1] = identifier >> BYTE_SHIFT;
  }
  return image;
}
