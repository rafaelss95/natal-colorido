import { expect, test } from 'vitest';
import { roundedLevel } from '#build/game-files';

const LEVEL_COUNT = 4;

test.each([
  { level: 0, rounded: 0 },
  { level: 42, rounded: 0 },
  { level: 43, rounded: 85 },
  { level: 127, rounded: 85 },
  { level: 128, rounded: 170 },
  { level: 255, rounded: 255 },
])('of four even levels, $level goes to $rounded', ({ level, rounded }) => {
  expect(roundedLevel(level, LEVEL_COUNT)).toBe(rounded);
});
