import { expect, test } from 'vitest';
import { nearestColorName } from '#build/color-names.ts';
import { ColorName } from '#source/color-name.ts';

test('names a color after the nearest named color in Lab space', () => {
  expect(nearestColorName({ blue: 60, green: 160, red: 250 })).toBe(ColorName.ORANGE);
  expect(nearestColorName({ blue: 46, green: 40, red: 40 })).toBe(ColorName.BLACK);
  expect(nearestColorName({ blue: 200, green: 200, red: 200 })).toBe(ColorName.GRAY);
  expect(nearestColorName({ blue: 184, green: 224, red: 123 })).toBe(ColorName.MINT);
});

test('calls the dark slate black and the light orange peach', () => {
  expect(nearestColorName({ blue: 64, green: 53, red: 45 })).toBe(ColorName.BLACK);
  expect(nearestColorName({ blue: 170, green: 207, red: 246 })).toBe(ColorName.PEACH);
});
