export function createRasterImage(
  width: number,
  height: number,
  channelCount: number,
): RasterImage {
  return { channelCount, height, pixels: new Uint8Array(width * height * channelCount), width };
}

export type RasterImage = {
  channelCount: number;
  height: number;
  pixels: Uint8Array;
  width: number;
};
