import { expect, test } from 'vitest';
import { PaperCardElement } from '#source/paper-card-element';

test('a paper card is a button or a plain block', () => {
  expect(Object.values(PaperCardElement)).toEqual(['button', 'div']);
});
