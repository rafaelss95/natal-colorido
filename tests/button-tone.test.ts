import { expect, test } from 'vitest';
import { ButtonTone } from '#source/button-tone';

test('a raised button comes in a danger, a primary, and a secondary tone', () => {
  expect(Object.values(ButtonTone)).toEqual(['danger', 'primary', 'secondary']);
});
