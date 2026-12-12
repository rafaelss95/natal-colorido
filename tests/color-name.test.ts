import { expect, test } from 'vitest';
import { ColorName, capitalizedColorNameText, colorNameText } from '#source/color-name.ts';
import { copy } from '#source/copy.ts';

test('every color name reads its own copy text', () => {
  const texts = Object.values(ColorName).map((name) => colorNameText(name));
  expect(new Set(texts).size).toBe(Object.values(ColorName).length);
  expect(colorNameText(ColorName.PEACH)).toBe(copy.text.colorPeach);
});

test('a color name starts with a capital letter when it stands alone', () => {
  const name = capitalizedColorNameText(ColorName.PEACH);
  expect(name.slice(1)).toBe(copy.text.colorPeach.slice(1));
  expect(name.charAt(0)).toBe(copy.text.colorPeach.charAt(0).toLocaleUpperCase());
  expect(name.charAt(0)).not.toBe(copy.text.colorPeach.charAt(0));
});
