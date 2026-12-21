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
  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const pixel = index * CHANNEL_COUNT;
    owners[index] =
      (mapPixels[pixel] ?? 0) +
      (mapPixels[pixel + GREEN_CHANNEL_NUMBER] ?? 0) * MAP_CHANNEL_RANGE_NUMBER;
  }
  return owners;
}

function regionStarts(owners: Int32Array, regionCount: number): Int32Array {
  const sizes = new Int32Array(regionCount + 1);
  for (const owner of owners) {
    sizes[owner] = (sizes[owner] ?? 0) + 1;
  }
  const starts = new Int32Array(regionCount + SENTINEL_SLOT_COUNT);
  for (let region = 0; region <= regionCount; region += 1) {
    starts[region + 1] = (starts[region] ?? 0) + (sizes[region] ?? 0);
  }
  return starts;
}

export class SheetPixels {
  readonly #data: Uint8ClampedArray;
  readonly #regions: RegionIndex;

  constructor(image: ImageData, regions: RegionIndex) {
    this.#data = image.data;
    this.#regions = regions;
  }

  colorsOf(region: number): Uint8ClampedArray {
    const start = this.#regions.starts[region] ?? 0;
    const end = this.#regions.starts[region + 1] ?? 0;
    const colors = new Uint8ClampedArray((end - start) * ALPHA_CHANNEL_NUMBER);
    for (let slot = start; slot < end; slot += 1) {
      const pixel = (this.#regions.members[slot] ?? 0) * CHANNEL_COUNT;
      const place = (slot - start) * ALPHA_CHANNEL_NUMBER;
      colors[place] = this.#data[pixel] ?? 0;
      colors[place + GREEN_CHANNEL_NUMBER] = this.#data[pixel + GREEN_CHANNEL_NUMBER] ?? 0;
      colors[place + BLUE_CHANNEL_NUMBER] = this.#data[pixel + BLUE_CHANNEL_NUMBER] ?? 0;
    }
    return colors;
  }

  paint(region: number, color: RgbColor): void {
    for (const index of this.#members(region)) {
      this.#write(index, color);
    }
  }

  shade({ base, color, index, share }: RegionBlend): void {
    const start = this.#regions.starts[index] ?? 0;
    for (let slot = start; slot < (this.#regions.starts[index + 1] ?? 0); slot += 1) {
      const pixel = (this.#regions.members[slot] ?? 0) * CHANNEL_COUNT;
      const place = (slot - start) * ALPHA_CHANNEL_NUMBER;
      for (let channel = 0; channel < ALPHA_CHANNEL_NUMBER; channel += 1) {
        const from = base[place + channel] ?? 0;
        this.#data[pixel + channel] = from + ((color[channel] ?? 0) - from) * share;
      }
      this.#data[pixel + ALPHA_CHANNEL_NUMBER] = OPAQUE_ALPHA_NUMBER;
    }
  }

  stripe(region: number, color: RgbColor): void {
    const tint = stripeTint(color);
    for (const index of this.#members(region)) {
      const diagonal = (index % SHEET_WIDTH_IN_PIXELS) + Math.floor(index / SHEET_WIDTH_IN_PIXELS);
      this.#write(
        index,
        diagonal % STRIPE_PERIOD_IN_PIXELS < STRIPE_WIDTH_IN_PIXELS ? tint : whiteColor,
      );
    }
  }

  #members(region: number): Int32Array {
    return this.#regions.members.subarray(
      this.#regions.starts[region] ?? 0,
      this.#regions.starts[region + 1] ?? 0,
    );
  }

  #write(index: number, [red, green, blue]: RgbColor): void {
    const pixel = index * CHANNEL_COUNT;
    this.#data[pixel] = red;
    this.#data[pixel + GREEN_CHANNEL_NUMBER] = green;
    this.#data[pixel + BLUE_CHANNEL_NUMBER] = blue;
    this.#data[pixel + ALPHA_CHANNEL_NUMBER] = OPAQUE_ALPHA_NUMBER;
  }
}

function stripeTint(color: RgbColor): RgbColor {
  const [red, green, blue] = color.map((channel) =>
    Math.round(
      channel * STRIPE_TINT_SHARE_NUMBER + STRIPE_SHADE_NUMBER * (1 - STRIPE_TINT_SHARE_NUMBER),
    ),
  );
  return [red ?? WHITE_CHANNEL_NUMBER, green ?? WHITE_CHANNEL_NUMBER, blue ?? WHITE_CHANNEL_NUMBER];
}

export type RegionBlend = {
  base: Uint8ClampedArray;
  color: RgbColor;
  index: number;
  share: number;
};

export type RegionIndex = { members: Int32Array; owners: Int32Array; starts: Int32Array };

export type RgbColor = readonly [number, number, number];
