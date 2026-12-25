import { expect, test } from 'vitest';
import { baseColor, isWhiteColor } from '#build/shade-colors';

test('replaces a shade with the base color it darkens', () => {
  expect(baseColor({ blue: 168, green: 106, red: 42 })).toStrictEqual({
    blue: 214,
    green: 143,
    red: 61,
  });
  expect(baseColor({ blue: 248, green: 236, red: 220 })).toStrictEqual({
    blue: 255,
    green: 255,
    red: 255,
  });
});

test('keeps a color that is not close to any shade', () => {
  const purple = { blue: 201, green: 92, red: 142 } as const;
  expect(baseColor(purple)).toBe(purple);
});

test('treats white, paper and cream as blank', () => {
  expect(isWhiteColor({ blue: 224, green: 244, red: 255 })).toBe(true);
  expect(isWhiteColor({ blue: 236, green: 246, red: 252 })).toBe(true);
  expect(isWhiteColor({ blue: 45, green: 38, red: 227 })).toBe(false);
});
