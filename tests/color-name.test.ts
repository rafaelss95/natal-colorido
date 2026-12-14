import { expect, test } from 'vitest';
import { ColorName, colorNameText } from '#source/color-name';
import { copy } from '#source/copy';

test('every color name reads its own copy text', () => {
  const texts = Object.values(ColorName).map((name) => colorNameText(name));
  expect(new Set(texts).size).toBe(Object.values(ColorName).length);
  expect(colorNameText(ColorName.PEACH)).toBe(copy.text.colorPeach);
});

