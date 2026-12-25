export const SHEET_HEIGHT_IN_PIXELS = 900;
export const SHEET_WIDTH_IN_PIXELS = 720;
const COLOR_CHANNEL_COUNT = 3;
const OPAQUE_ALPHA_NUMBER = 255;
const REGION_BIT_MASK = 65_535;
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

export async function decodedImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export async function imagePixels(url: string): Promise<Uint8ClampedArray> {
  const image = await decodedImage(url);
  const scratch = document.createElement('canvas');
  scratch.width = SHEET_WIDTH_IN_PIXELS;
  scratch.height = SHEET_HEIGHT_IN_PIXELS;
  const context = scratch.getContext('2d', { willReadFrequently: true });
  if (context == null) {
    return new Uint8ClampedArray();
  }
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, SHEET_WIDTH_IN_PIXELS, SHEET_HEIGHT_IN_PIXELS).data;
}

export function regionIndex(mapPixels: Uint8ClampedArray, regionCount: number): RegionIndex {
  const owners = regionOwners(mapPixels);
  const starts = regionStarts(owners, regionCount);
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

function regionOwners(mapPixels: Uint8ClampedArray): Int32Array {
  const owners = new Int32Array(PIXEL_COUNT);
  const pixels = new Int32Array(mapPixels.buffer);
  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    owners[index] = (pixels[index] ?? 0) & REGION_BIT_MASK;
  }
  return owners;
}

function regionStarts(owners: Int32Array, regionCount: number): Int32Array {
  const sizes = new Int32Array(regionCount + 1);
  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const owner = owners[index] ?? 0;
    sizes[owner] = (sizes[owner] ?? 0) + 1;
  }
  const starts = new Int32Array(regionCount + SENTINEL_SLOT_COUNT);
  for (let region = 0; region <= regionCount; region += 1) {
    starts[region + 1] = (starts[region] ?? 0) + (sizes[region] ?? 0);
  }
  return starts;
}

export class SheetPixels {
  readonly #pixels: Int32Array;
  readonly #regions: RegionIndex;

  constructor(image: ImageData, regions: RegionIndex) {
    this.#pixels = new Int32Array(image.data.buffer);
    this.#regions = regions;
  }

  colorsOf(region: number): Int32Array {
    const members = this.#members(region);
    const colors = new Int32Array(members.length);
    for (let slot = 0; slot < members.length; slot += 1) {
      colors[slot] = this.#pixels[members[slot] ?? 0] ?? 0;
    }
    return colors;
  }

  paint(region: number, color: RgbColor): void {
    const members = this.#members(region);
    const packed = packedColor(color);
    for (const index of members) {
      this.#pixels[index] = packed;
    }
  }

  shade({ base, color, index, share }: RegionBlend): void {
    const members = this.#members(index);
    let [from = 0] = base;
    let blended = blendedColor(from, color, share);
    const blends = new Map([[from, blended]]);
    for (let slot = 0; slot < members.length; slot += 1) {
      const packed = base[slot] ?? 0;
      if (packed !== from) {
        from = packed;
        blended = blends.get(packed) ?? blendedColor(packed, color, share);
        blends.set(packed, blended);
      }
      this.#pixels[members[slot] ?? 0] = blended;
    }
  }

  stripe(region: number, color: RgbColor): void {
    const members = this.#members(region);
    const tint = packedColor(stripeTint(color));
    const white = packedColor(whiteColor);
    for (const index of members) {
      const diagonal = (index % SHEET_WIDTH_IN_PIXELS) + Math.floor(index / SHEET_WIDTH_IN_PIXELS);
      this.#pixels[index] =
        diagonal % STRIPE_PERIOD_IN_PIXELS < STRIPE_WIDTH_IN_PIXELS ? tint : white;
    }
  }

  #members(region: number): Int32Array {
    return this.#regions.members.subarray(
      this.#regions.starts[region] ?? 0,
      this.#regions.starts[region + 1] ?? 0,
    );
  }
}

function blendedColor(packed: number, color: RgbColor, share: number): number {
  const channels = new Uint8ClampedArray(Int32Array.of(packed).buffer);
  for (let channel = 0; channel < COLOR_CHANNEL_COUNT; channel += 1) {
    const from = channels[channel] ?? 0;
    channels[channel] = from + ((color[channel] ?? 0) - from) * share;
  }
  channels[COLOR_CHANNEL_COUNT] = OPAQUE_ALPHA_NUMBER;
  return packedPixel(channels);
}

function packedColor([red, green, blue]: RgbColor): number {
  return packedPixel(Uint8ClampedArray.of(red, green, blue, OPAQUE_ALPHA_NUMBER));
}

function packedPixel({ buffer }: Uint8ClampedArray): number {
  const [pixel = 0] = new Int32Array(buffer);
  return pixel;
}

function stripeTint(color: RgbColor): RgbColor {
  const [red, green, blue] = color.map((channel) =>
    Math.round(
      channel * STRIPE_TINT_SHARE_NUMBER + STRIPE_SHADE_NUMBER * (1 - STRIPE_TINT_SHARE_NUMBER),
    ),
  );
  return [red ?? WHITE_CHANNEL_NUMBER, green ?? WHITE_CHANNEL_NUMBER, blue ?? WHITE_CHANNEL_NUMBER];
}

export type RegionBlend = { base: Int32Array; color: RgbColor; index: number; share: number };

export type RegionIndex = { members: Int32Array; owners: Int32Array; starts: Int32Array };

export type RgbColor = readonly [number, number, number];
