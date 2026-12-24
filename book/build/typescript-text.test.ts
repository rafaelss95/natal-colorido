import { expect, test } from 'vitest';
import { formatTypeScriptValue } from '#build/typescript-text';

const NEARLY_FULL_LINE_COLUMN_COUNT = 90;

test('sorts the keys of every object and quotes text with single quotes', () => {
  const unsorted = Object.fromEntries([
    ['zeta', "it's"],
    ['alpha', String.raw`back\slash`],
  ]);
  expect(formatTypeScriptValue(unsorted, 0)).toBe(
    String.raw`{ alpha: 'back\\slash', zeta: 'it\'s' }`,
  );
});

test('breaks an object that does not fit in one hundred columns with its reserved columns', () => {
  const short = { first: 'one', second: 'two' };
  expect(formatTypeScriptValue(short, 0)).toBe("{ first: 'one', second: 'two' }");
  expect(formatTypeScriptValue(short, NEARLY_FULL_LINE_COLUMN_COUNT)).toBe(
    "{\n  first: 'one',\n  second: 'two',\n}",
  );
});

test('keeps short lists and empty containers on one line', () => {
  expect(formatTypeScriptValue({ empty: {}, flags: [true, false], values: [1, 'text'] }, 0)).toBe(
    "{ empty: {}, flags: [true, false], values: [1, 'text'] }",
  );
});
