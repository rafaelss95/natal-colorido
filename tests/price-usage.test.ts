import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { repositoryRoot } from '#tests/repository-root';

const COMPARE_AT_PRICE_FILE = 'src/components/CompareAtPrice.astro';
const CURRENT_PRICE_PATTERN = /phaseTexts\.price\b/u;
const PRICE_FILE = 'src/components/Price.astro';
const STRUCK_TEXT_PATTERN = /<(?:s|strike)[\s>]|line-through/u;
const STYLED_FILE_PATTERN = /\.(?:astro|css)$/u;

function styledFiles(): ReadonlyArray<string> {
  return execFileSync('git', ['ls-files', 'src'], { cwd: repositoryRoot(), encoding: 'utf8' })
    .split('\n')
    .filter((path) => STYLED_FILE_PATTERN.test(path));
}

test('only the Price component shows the current price', () => {
  const owners = styledFiles().filter((path) =>
    CURRENT_PRICE_PATTERN.test(readFileSync(`${repositoryRoot()}/${path}`, 'utf8')),
  );
  expect(owners.filter((path) => path !== PRICE_FILE)).toEqual([]);
});

test('only the CompareAtPrice component strikes a price', () => {
  const owners = styledFiles().filter((path) =>
    STRUCK_TEXT_PATTERN.test(readFileSync(`${repositoryRoot()}/${path}`, 'utf8')),
  );
  expect(owners.filter((path) => path !== COMPARE_AT_PRICE_FILE)).toEqual([]);
});
