import type { Channels } from 'sharp';

export function createRasterImage(
  width: number,
  height: number,
  channelCount: Channels,
): RasterImage {
  return { channelCount, height, pixels: new Uint8Array(width * height * channelCount), width };
}

export type GridSize = { height: number; width: number };

export type RasterImage = {
  channelCount: Channels;
  height: number;
  pixels: Uint8Array;
  width: number;
};
