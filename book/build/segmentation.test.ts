import { expect, test } from 'vitest';
import type { RasterImage } from '#build/raster-image';
import { createRasterImage } from '#build/raster-image';
import { segmentDrawing } from '#build/segmentation';

const CHANNEL_MAXIMUM = 255;
const RGB_CHANNEL_COUNT = 3;
const cream = { blue: 224, green: 244, red: 255 } as const;
const red = { blue: 45, green: 38, red: 227 } as const;
const PLAIN_ROW = '...............#..............';
const RING_EDGE_ROW = '..###..........#..............';
const RING_SIDE_ROW = '..#.#..........#..............';
const lineRows = [
  [PLAIN_ROW, PLAIN_ROW, RING_EDGE_ROW, RING_SIDE_ROW, RING_EDGE_ROW],
  Array.from({ length: 15 }, () => PLAIN_ROW),
].flat();

function syntheticDrawing(): SyntheticDrawing {
  const width = PLAIN_ROW.length;
  const height = lineRows.length;
  const line: RasterImage = {
    channelCount: 1,
    height,
    pixels: Uint8Array.from(lineRows.join(''), (character) =>
      character === '#' ? 0 : CHANNEL_MAXIMUM,
    ),
    width,
  };
  const color = createRasterImage(width, height, RGB_CHANNEL_COUNT);
  const divider = PLAIN_ROW.indexOf('#');
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const fill = pixel % width < divider ? red : cream;
    color.pixels.set([fill.red, fill.green, fill.blue], pixel * RGB_CHANNEL_COUNT);
  }
  return { color, line };
}

test('splits the drawing along its ink lines and samples each region color', () => {
  const { color, line } = syntheticDrawing();
  const { regions, size } = segmentDrawing(line, color);
  expect(size).toStrictEqual({ height: 20, width: 30 });
  expect(
    regions.map(({ color: regionColor, component, isBlank }) => ({
      area: component.area,
      isBlank,
      regionColor,
    })),
  ).toStrictEqual([
    { area: 284, isBlank: false, regionColor: red },
    { area: 260, isBlank: true, regionColor: cream },
  ]);
});

test('drops the closed ring because its inside is filled by the dilated ink', () => {
  const { color, line } = syntheticDrawing();
  const { labels, regions } = segmentDrawing(line, color);
  const ringCenter =
    lineRows.indexOf(RING_SIDE_ROW) * PLAIN_ROW.length + RING_SIDE_ROW.indexOf('#.#') + 1;
  expect(labels[ringCenter]).toBe(0);
  expect(regions.map(({ component }) => ({ label: component.label }))).toStrictEqual([
    { label: 1 },
    { label: 2 },
  ]);
});

type SyntheticDrawing = { color: RasterImage; line: RasterImage };
