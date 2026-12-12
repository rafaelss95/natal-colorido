import { expect, test } from 'vitest';
import { ButtonVariant } from '#source/button-variant.ts';

test('a button comes in a bar, a compact, and a full variant', () => {
  expect(Object.values(ButtonVariant)).toEqual(['bar', 'compact', 'full']);
});
