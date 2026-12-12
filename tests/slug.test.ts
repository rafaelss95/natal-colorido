import { expect, test } from 'vitest';
import { slug } from '#source/slug.ts';

test('a slug keeps letters and digits and joins the rest with dashes', () => {
  expect(slug('Qual papel é melhor?')).toBe('qual-papel-e-melhor');
  expect(slug('Feature/New_Page')).toBe('feature-new-page');
  expect(slug('---')).toBe('');
});
