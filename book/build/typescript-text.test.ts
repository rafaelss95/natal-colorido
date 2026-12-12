import { expect, test } from 'vitest';
import { CodeReference, formatTypeScriptValue } from '#build/typescript-text.ts';

const LABEL_SIZE_IN_PIXELS = 14.7;
const NEARLY_FULL_LINE_COLUMN_COUNT = 90;

test('collapses objects that fit and breaks lists of objects with trailing commas', () => {
  expect(
    formatTypeScriptValue(
      {
        height: 900,
        palette: [
          { color: '#fed3a9', name: new CodeReference('ColorName.PEACH'), number: 1 },
          { color: '#faa03b', name: new CodeReference('ColorName.ORANGE'), number: 2 },
        ],
        regions: [
          { label: null, number: 0 },
          { label: { column: 383, row: 149, size: LABEL_SIZE_IN_PIXELS }, number: 2 },
        ],
        width: 720,
      },
      0,
    ),
  ).toBe(
    [
      '{',
      '  height: 900,',
      '  palette: [',
      "    { color: '#fed3a9', name: ColorName.PEACH, number: 1 },",
      "    { color: '#faa03b', name: ColorName.ORANGE, number: 2 },",
      '  ],',
      '  regions: [',
      '    { label: null, number: 0 },',
      '    { label: { column: 383, row: 149, size: 14.7 }, number: 2 },',
      '  ],',
      '  width: 720,',
      '}',
    ].join('\n'),
  );
});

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
