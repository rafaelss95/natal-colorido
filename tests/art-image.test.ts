import { expect, test } from 'vitest';
import {
  artCardSizing,
  artThumbSizing,
  bookPageSizing,
  deviceFrameSizing,
  exitPhotoSizing,
  loopVideoSizing,
  productPairSizing,
  samplePhotoSizing,
} from '#source/art-image';

const sizings = [
  artCardSizing,
  artThumbSizing,
  bookPageSizing,
  deviceFrameSizing,
  exitPhotoSizing,
  loopVideoSizing,
  productPairSizing,
  samplePhotoSizing,
] as const;

test('every image sizing lists its widths from the narrowest to the widest', () => {
  for (const { sizes, widths } of sizings) {
    expect(sizes.length).toBeGreaterThan(0);
    expect(widths).toStrictEqual(widths.toSorted((one, other) => one - other));
    expect(new Set(widths).size).toBe(widths.length);
  }
});
