import { expect, test } from 'vitest';
import type { RasterImage } from '#build/raster-image';
import { cutOutCharacter } from '#build/character-portraits';
import { createRasterImage } from '#build/raster-image';
import { creamBackground, whiteBackground } from '#build/svg-raster';

const OPAQUE_ALPHA = 255;
const RGB_CHANNEL_COUNT = 3;
const RGBA_CHANNEL_COUNT = 4;
const ALPHA_CHANNEL_INDEX = 3;
const sceneRows = ['ccccccc', 'ciiiccc', 'ciwicci', 'ciiiccc', 'ciwiccc'] as const;
const sceneColors = new Map([
  ['c', creamBackground],
  ['i', { blue: 28, green: 34, red: 46 }],
  ['w', whiteBackground],
]);

test('the background turns transparent, white inside the outline stays, and a stray mark goes', () => {
  const portrait = cutOutCharacter(sceneImage(), { bottom: 5, left: 0, right: 7, top: 0 });
  expect(opaqueRows(portrait)).toStrictEqual([
    '.......',
    '.###...',
    '.###...',
    '.###...',
    '.###...',
  ]);
});

test('an erased area is left out of the character, so what it held opens up', () => {
  const portrait = cutOutCharacter(
    sceneImage(),
    { bottom: 5, left: 0, right: 7, top: 0 },
    { erased: { bottom: 5, left: 0, right: 7, top: 3 } },
  );
  expect(opaqueRows(portrait)).toStrictEqual([
    '.......',
    '.###...',
    '.#.#...',
    '.......',
    '.......',
  ]);
});

test('a stricter ink threshold leaves out colors lighter than it', () => {
  const portrait = cutOutCharacter(
    sceneImage(),
    { bottom: 5, left: 0, right: 7, top: 0 },
    { backgroundMinimumChannel: 20 },
  );
  expect(opaqueRows(portrait)).toStrictEqual([
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
  ]);
});

function opaqueRows(image: RasterImage): ReadonlyArray<string> {
  const rows: string[] = [];
  for (let row = 0; row < image.height; row += 1) {
    let text = '';
    for (let column = 0; column < image.width; column += 1) {
      const alpha =
        image.pixels[(row * image.width + column) * RGBA_CHANNEL_COUNT + ALPHA_CHANNEL_INDEX];
      text += alpha === OPAQUE_ALPHA ? '#' : '.';
    }
    rows.push(text);
  }
  return rows;
}

function sceneImage(): RasterImage {
  const [firstRow] = sceneRows;
  const image = createRasterImage(firstRow.length, sceneRows.length, RGB_CHANNEL_COUNT);
  for (const [row, text] of sceneRows.entries()) {
    for (const [column, letter] of text.split('').entries()) {
      const { blue, green, red } = sceneColors.get(letter) ?? whiteBackground;
      image.pixels.set([red, green, blue], (row * image.width + column) * RGB_CHANNEL_COUNT);
    }
  }
  return image;
}
