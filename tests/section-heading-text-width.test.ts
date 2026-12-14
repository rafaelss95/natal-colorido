import { expect, test } from 'vitest';
import { SectionHeadingTextWidth } from '#source/section-heading-text-width';

test('the text of a section heading is narrow or wide', () => {
  expect(Object.values(SectionHeadingTextWidth)).toEqual(['narrow', 'wide']);
});
