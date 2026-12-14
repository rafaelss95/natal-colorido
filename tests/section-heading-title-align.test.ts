import { expect, test } from 'vitest';
import { SectionHeadingTitleAlign } from '#source/section-heading-title-align';

test('the title of a section heading starts at the edge or is justified', () => {
  expect(Object.values(SectionHeadingTitleAlign)).toEqual(['justified', 'start']);
});
