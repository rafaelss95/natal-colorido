import { expect, test } from 'vitest';
import { DialogSize } from '#source/dialog-size';

test('a dialog comes in a large, a medium, and a small size', () => {
  expect(Object.values(DialogSize)).toEqual(['large', 'medium', 'small']);
});
