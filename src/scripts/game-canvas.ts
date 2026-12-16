export const SHEET_HEIGHT_IN_PIXELS = 900;
export const SHEET_WIDTH_IN_PIXELS = 720;
const ALPHA_CHANNEL_NUMBER = 3;
const BLUE_CHANNEL_NUMBER = 2;
const CHANNEL_COUNT = 4;
const GREEN_CHANNEL_NUMBER = 1;
const MAP_CHANNEL_RANGE_NUMBER = 256;
const OPAQUE_ALPHA_NUMBER = 255;
const SENTINEL_SLOT_COUNT = 2;
const STRIPE_PERIOD_IN_PIXELS = 14;
const STRIPE_WIDTH_IN_PIXELS = 4;
const STRIPE_SHADE_NUMBER = 150;
const STRIPE_TINT_SHARE_NUMBER = 0.72;
const WHITE_CHANNEL_NUMBER = 255;
const PIXEL_COUNT = SHEET_WIDTH_IN_PIXELS * SHEET_HEIGHT_IN_PIXELS;
export const whiteColor: RgbColor = [
  WHITE_CHANNEL_NUMBER,
  WHITE_CHANNEL_NUMBER,
  WHITE_CHANNEL_NUMBER,
];

export function colorFromText(text: string, context: CanvasRenderingContext2D): RgbColor {
  context.fillStyle = text.trim();
  const normalized = context.fillStyle;
  const [, red = '0', green = '0', blue = '0'] =
    /^#(?<red>[\da-f]{2})(?<green>[\da-f]{2})(?<blue>[\da-f]{2})$/iu.exec(normalized) ?? [];
  const hexBase = 16;
  return [
    Number.parseInt(red, hexBase),
    Number.parseInt(green, hexBase),
    Number.parseInt(blue, hexBase),
  ];
}

export function paintRegion(
  image: ImageData,
  regions: RegionIndex,
  region: number,
  color: RgbColor,
): void {
  const [red, green, blue] = color;
  for (
    let slot = regions.starts[region] ?? 0;
    slot < (regions.starts[region + 1] ?? 0);
    slot += 1
  ) {
    const pixel = (regions.members[slot] ?? 0) * CHANNEL_COUNT;
    image.data[pixel] = red;
    image.data[pixel + GREEN_CHANNEL_NUMBER] = green;
    image.data[pixel + BLUE_CHANNEL_NUMBER] = blue;
    image.data[pixel + ALPHA_CHANNEL_NUMBER] = OPAQUE_ALPHA_NUMBER;
  }
}

export function regionColors(
  image: ImageData,
  regions: RegionIndex,
  region: number,
): Uint8ClampedArray {
  const start = regions.starts[region] ?? 0;
  const end = regions.starts[region + 1] ?? 0;
  const colors = new Uint8ClampedArray((end - start) * ALPHA_CHANNEL_NUMBER);
  for (let slot = start; slot < end; slot += 1) {
    const pixel = (regions.members[slot] ?? 0) * CHANNEL_COUNT;
    const place = (slot - start) * ALPHA_CHANNEL_NUMBER;
    colors[place] = image.data[pixel] ?? 0;
    colors[place + GREEN_CHANNEL_NUMBER] = image.data[pixel + GREEN_CHANNEL_NUMBER] ?? 0;
    colors[place + BLUE_CHANNEL_NUMBER] = image.data[pixel + BLUE_CHANNEL_NUMBER] ?? 0;
  }
  return colors;
}

export function regionIndex(mapPixels: Uint8ClampedArray, regionCount: number): RegionIndex {
  const owners = new Int32Array(PIXEL_COUNT);
  const sizes = new Int32Array(regionCount + 1);
  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const pixel = index * CHANNEL_COUNT;
    const owner =
      (mapPixels[pixel] ?? 0) +
      (mapPixels[pixel + GREEN_CHANNEL_NUMBER] ?? 0) * MAP_CHANNEL_RANGE_NUMBER;
    owners[index] = owner;
    sizes[owner] = (sizes[owner] ?? 0) + 1;
  }
  const starts = new Int32Array(regionCount + SENTINEL_SLOT_COUNT);
  for (let region = 0; region <= regionCount; region += 1) {
    starts[region + 1] = (starts[region] ?? 0) + (sizes[region] ?? 0);
  }
  const cursors = starts.slice(0, regionCount + 1);
  const members = new Int32Array(PIXEL_COUNT);
  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const owner = owners[index] ?? 0;
    const slot = cursors[owner] ?? 0;
    members[slot] = index;
    cursors[owner] = slot + 1;
  }
  return { members, owners, starts };
}

export function shadeRegion(image: ImageData, regions: RegionIndex, region: RegionBlend): void {
  const { base, color, index, share } = region;
  const start = regions.starts[index] ?? 0;
  for (let slot = start; slot < (regions.starts[index + 1] ?? 0); slot += 1) {
    const pixel = (regions.members[slot] ?? 0) * CHANNEL_COUNT;
    const place = (slot - start) * ALPHA_CHANNEL_NUMBER;
    for (let channel = 0; channel < ALPHA_CHANNEL_NUMBER; channel += 1) {
      const from = base[place + channel] ?? 0;
      image.data[pixel + channel] = from + ((color[channel] ?? 0) - from) * share;
    }
    image.data[pixel + ALPHA_CHANNEL_NUMBER] = OPAQUE_ALPHA_NUMBER;
  }
}

export function stripeRegion(
  image: ImageData,
  regions: RegionIndex,
  region: number,
  color: RgbColor,
): void {
  const tint = color.map((channel) =>
    Math.round(
      channel * STRIPE_TINT_SHARE_NUMBER + STRIPE_SHADE_NUMBER * (1 - STRIPE_TINT_SHARE_NUMBER),
    ),
  );
  for (
    let slot = regions.starts[region] ?? 0;
    slot < (regions.starts[region + 1] ?? 0);
    slot += 1
  ) {
    const index = regions.members[slot] ?? 0;
    const diagonal = (index % SHEET_WIDTH_IN_PIXELS) + Math.floor(index / SHEET_WIDTH_IN_PIXELS);
    const shown = diagonal % STRIPE_PERIOD_IN_PIXELS < STRIPE_WIDTH_IN_PIXELS ? tint : whiteColor;
    const pixel = index * CHANNEL_COUNT;
    const [red = WHITE_CHANNEL_NUMBER, green = WHITE_CHANNEL_NUMBER, blue = WHITE_CHANNEL_NUMBER] =
      shown;
    image.data[pixel] = red;
    image.data[pixel + GREEN_CHANNEL_NUMBER] = green;
    image.data[pixel + BLUE_CHANNEL_NUMBER] = blue;
    image.data[pixel + ALPHA_CHANNEL_NUMBER] = OPAQUE_ALPHA_NUMBER;
  }
}

export type RegionBlend = {
  base: Uint8ClampedArray;
  color: RgbColor;
  index: number;
  share: number;
};

export type RegionIndex = { members: Int32Array; owners: Int32Array; starts: Int32Array };

export type RgbColor = readonly [number, number, number];
