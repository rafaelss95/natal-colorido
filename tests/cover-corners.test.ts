import { expect, test } from 'vitest';
import { CoverCorners } from '#source/cover-corners';

test('a cover has rounded or square corners', () => {
  expect(Object.values(CoverCorners)).toEqual(['rounded', 'square']);
});
