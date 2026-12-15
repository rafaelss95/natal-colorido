import { expect, test } from 'vitest';
import { countedText, countForm, groupedNumber } from '#source/counted-text';

const MANY_COUNT = 2;
const SINGLE_COUNT = 1;
const THOUSANDS_COUNT = 1200;

test('a count of one takes the singular form and any other count the plural', () => {
  expect(countForm(SINGLE_COUNT, 'one', 'many')).toBe('one');
  expect(countForm(MANY_COUNT, 'one', 'many')).toBe('many');
  expect(countForm(0, 'one', 'many')).toBe('many');
});

test('a counted text puts the number before the form that agrees with it', () => {
  expect(countedText(SINGLE_COUNT, 'one', 'many')).toBe('1 one');
  expect(countedText(MANY_COUNT, 'one', 'many')).toBe('2 many');
});

test('a large count is grouped by thousands as in Brazil', () => {
  expect(groupedNumber(THOUSANDS_COUNT)).toBe('1.200');
});
