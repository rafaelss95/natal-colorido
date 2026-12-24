import type { Sharp } from 'sharp';
import sharp from 'sharp';
import type { RasterImage } from '#build/raster-image';

export function rasterSharp({ channelCount, height, pixels, width }: RasterImage): Sharp {
  return sharp(pixels, { raw: { channels: channelCount, height, width } });
}
