import { escapeHtml } from '#build/html-text.ts';
import { bookCopy } from '#source/copy.ts';

const CENTER_DIVISOR = 2;
const LAYER_SCALE = 2;
const OPACITY_FRACTION_DIGIT_COUNT = 4;
const ROTATION_IN_DEGREES = -30;
const TEXT_ASCENT_IN_PIXELS = 38;
const TEXT_SIZE_IN_PIXELS = 40;
const TILE_HEIGHT_IN_PIXELS = 150;
const TILE_WIDTH_IN_PIXELS = 270;
const watermarkInk = { alpha: 55, blue: 120, green: 120, maximum: 255, red: 120 } as const;

export function watermarkSvg({ height, width }: WatermarkFrame): string {
  const layerWidth = width * LAYER_SCALE;
  const layerHeight = height * LAYER_SCALE;
  const text = escapeHtml(bookCopy.text.sampleWatermark);
  const words: string[] = [];
  for (let row = 0; row * TILE_HEIGHT_IN_PIXELS < layerHeight; row += 1) {
    const offset = (row % LAYER_SCALE) * (TILE_WIDTH_IN_PIXELS / CENTER_DIVISOR);
    const baseline = row * TILE_HEIGHT_IN_PIXELS + TEXT_ASCENT_IN_PIXELS;
    for (let left = -TILE_WIDTH_IN_PIXELS; left < layerWidth; left += TILE_WIDTH_IN_PIXELS) {
      words.push(`<text x="${String(left + offset)}" y="${String(baseline)}">${text}</text>`);
    }
  }
  const fill = `rgb(${String(watermarkInk.red)} ${String(watermarkInk.green)} ${String(watermarkInk.blue)})`;
  const opacity = (watermarkInk.alpha / watermarkInk.maximum).toFixed(OPACITY_FRACTION_DIGIT_COUNT);
  const transform = `translate(${String(width / CENTER_DIVISOR)} ${String(height / CENTER_DIVISOR)}) rotate(${String(ROTATION_IN_DEGREES)}) translate(${String(-width)} ${String(-height)})`;
  return `<svg height="${String(height)}" viewBox="0 0 ${String(width)} ${String(height)}" width="${String(width)}" xmlns="http://www.w3.org/2000/svg"><g fill="${fill}" fill-opacity="${opacity}" font-family="DejaVu Sans, sans-serif" font-size="${String(TEXT_SIZE_IN_PIXELS)}" font-weight="bold" transform="${transform}">${words.join('')}</g></svg>`;
}

type WatermarkFrame = { height: number; width: number };
