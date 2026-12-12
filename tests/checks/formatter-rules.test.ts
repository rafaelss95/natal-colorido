import { expect, test } from 'vitest';
import { formatterQuoteProblems } from '#source/checks/formatter-rules.ts';

test('both formatters write single quotes', () => {
  expect(formatterQuoteProblems('.oxfmtrc.json', '{ "singleQuote": true }')).toEqual([]);
  expect(formatterQuoteProblems('.prettierrc.json', '{ "singleQuote": true }')).toEqual([]);
  expect(formatterQuoteProblems('.oxfmtrc.json', '{}')).toEqual([
    '.oxfmtrc.json lets the formatter write double quotes',
  ]);
  expect(formatterQuoteProblems('.prettierrc.json', '{ "singleQuote": false }')).toEqual([
    '.prettierrc.json lets the formatter write double quotes',
  ]);
});

test('other files are left alone', () => {
  expect(formatterQuoteProblems('package.json', '{}')).toEqual([]);
});
