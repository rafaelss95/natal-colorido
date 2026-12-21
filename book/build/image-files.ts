import type { Channels, Sharp } from 'sharp';
import sharp from 'sharp';
import type { RasterImage } from '#build/raster-image';
import { ChannelCountError } from '#source/errors/channel-count-error';

const MAXIMUM_CHANNEL_COUNT = 4;

export function rasterSharp(image: RasterImage): Sharp {
  const channels = image.channelCount;
  if (!isSharpChannelCount(channels)) {
    throw new ChannelCountError(channels);
  }
  return sharp(image.pixels, { raw: { channels, height: image.height, width: image.width } });
}

export async function writePng(image: RasterImage, path: string): Promise<void> {
  await rasterSharp(image).png().toFile(path);
}

function isSharpChannelCount(count: number): count is Channels {
  return Number.isInteger(count) && count >= 1 && count <= MAXIMUM_CHANNEL_COUNT;
}
