import { expect, test } from 'vitest';
import { FixedDecimal, formatJson } from '#build/json-text.ts';

const LABEL_SIZE_IN_PIXELS = 21;

test('collapses objects that fit on one line and keeps a decimal size', () => {
  expect(
    formatJson({
      height: 900,
      palette: [
        { color: '#fed3a9', name: 'peach', number: 1 },
        { color: '#faa03b', name: 'orange', number: 2 },
      ],
      regions: [
        { label: null, number: 0 },
        {
          label: { column: 383, row: 149, size: new FixedDecimal(LABEL_SIZE_IN_PIXELS, 1) },
          number: 2,
        },
      ],
      width: 720,
    }),
  ).toBe(
    [
      '{',
      '  "height": 900,',
      '  "palette": [',
      '    { "color": "#fed3a9", "name": "peach", "number": 1 },',
      '    { "color": "#faa03b", "name": "orange", "number": 2 }',
      '  ],',
      '  "regions": [',
      '    { "label": null, "number": 0 },',
      '    { "label": { "column": 383, "row": 149, "size": 21.0 }, "number": 2 }',
      '  ],',
      '  "width": 720',
      '}',
      '',
    ].join('\n'),
  );
});

test('sorts the keys of every object', () => {
  const unsorted = Object.fromEntries([
    ['zeta', 'last'],
    ['alpha', 'first'],
  ]);
  expect(formatJson(unsorted)).toBe('{ "alpha": "first", "zeta": "last" }\n');
});

test('expands an object that does not fit in one hundred columns', () => {
  const counts = Object.fromEntries(
    Array.from({ length: 12 }, (_count, index) => [`drawing-${String(index)}`, index]),
  );
  const lines = formatJson(counts).split('\n');
  expect(lines).toContain('  "drawing-0": 0,');
  expect(lines).toContain('}');
});

test('keeps short arrays on one line', () => {
  expect(formatJson({ values: [1, true, 'text'] })).toBe('{ "values": [1, true, "text"] }\n');
});
