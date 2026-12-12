import { expect, test } from 'vitest';
import { nearestColorName } from '#build/color-names.ts';
import { bookCopy } from '#source/copy.ts';

test('names a color after the nearest named color in Lab space', () => {
  expect(nearestColorName({ blue: 60, green: 160, red: 250 })).toBe(bookCopy.text.bookColorOrange);
  expect(nearestColorName({ blue: 46, green: 40, red: 40 })).toBe(bookCopy.text.bookColorBlack);
  expect(nearestColorName({ blue: 200, green: 200, red: 200 })).toBe(bookCopy.text.bookColorGray);
  expect(nearestColorName({ blue: 184, green: 224, red: 123 })).toBe(bookCopy.text.bookColorMint);
});

test('calls the dark slate black and the light orange peach', () => {
  expect(nearestColorName({ blue: 64, green: 53, red: 45 })).toBe(bookCopy.text.bookColorBlack);
  expect(nearestColorName({ blue: 170, green: 207, red: 246 })).toBe(bookCopy.text.bookColorPeach);
});
