import { expect, test } from 'vitest';
import { componentLengthProblems } from '#source/checks/component-length-rules';
import { writeTree } from '#tests/temporary-files';

const LIMIT_LINE_COUNT = 400;
const fittingComponent = '<p />\n'.repeat(LIMIT_LINE_COUNT);
const longComponent = '<p />\n'.repeat(LIMIT_LINE_COUNT + 1);

test('an Astro component over 400 lines needs a line in the long component list', () => {
  const root = writeTree({});
  const sourceTexts = [
    { filePath: `${root}/src/components/Long.astro`, text: longComponent },
    { filePath: `${root}/src/components/Short.astro`, text: fittingComponent },
    { filePath: `${root}/source/long.ts`, text: longComponent },
  ];
  expect(componentLengthProblems(root, sourceTexts)).toEqual([
    'src/components/Long.astro has 401 lines, more than 400',
  ]);
});

test('the long component list names only components that are still too long', () => {
  const root = writeTree({
    'docs/lint-exceptions.md': [
      '<!-- sort:long-components -->',
      '',
      '- `src/components/Gone.astro`',
      '- `src/components/Long.astro`',
      '- `src/components/Short.astro`',
      '',
      '<!-- /sort:long-components -->',
      '',
    ].join('\n'),
  });
  const sourceTexts = [
    { filePath: `${root}/src/components/Long.astro`, text: longComponent },
    { filePath: `${root}/src/components/Short.astro`, text: fittingComponent },
  ];
  expect(componentLengthProblems(root, sourceTexts)).toEqual([
    'src/components/Short.astro fits in 400 lines, so remove it from docs/lint-exceptions.md',
    'docs/lint-exceptions.md lists src/components/Gone.astro, which is not an Astro component',
  ]);
});
