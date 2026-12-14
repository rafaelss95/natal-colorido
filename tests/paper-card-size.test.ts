import { expect, test } from 'vitest';
import { PaperCardSize } from '#source/paper-card-size';

test('a paper card comes in a compact and a regular size', () => {
  expect(Object.values(PaperCardSize)).toEqual(['compact', 'regular']);
});
