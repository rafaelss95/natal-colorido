import { expect, test } from 'vitest';
import { hsvColor } from '#build/hsv-color.ts';

test('converts colors to eight bit HSV exactly like OpenCV', () => {
  expect(hsvColor({ blue: 45, green: 38, red: 227 })).toEqual({
    hue: 179,
    saturation: 212,
    value: 227,
  });
  expect(hsvColor({ blue: 169, green: 211, red: 254 })).toEqual({
    hue: 15,
    saturation: 85,
    value: 254,
  });
  expect(hsvColor({ blue: 214, green: 143, red: 61 })).toEqual({
    hue: 104,
    saturation: 182,
    value: 214,
  });
  expect(hsvColor({ blue: 255, green: 255, red: 255 })).toEqual({
    hue: 0,
    saturation: 0,
    value: 255,
  });
});
