import { expect, test } from 'vitest';
import { SectionHeadingTone } from '#source/section-heading-tone';

test('a section heading reads on the page or on a dark background', () => {
  expect(Object.values(SectionHeadingTone)).toEqual(['default', 'on-dark']);
});
