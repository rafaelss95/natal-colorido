import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { fontCharacters } from '#source/font-characters';

const REPOSITORY_ROOT = join(import.meta.dirname, '..');

test('a font has the characters of its own ranges only', () => {
  const styles = [
    "@font-face { src: url('files/full.woff2'); unicode-range: U+0040-0042; }",
    "@font-face { src: url('files/cut.woff2'); unicode-range: U+0061-0063, U+00E7; }",
  ].join('\n');
  expect([...fontCharacters(styles, 'cut.woff2')]).toStrictEqual(['a', 'b', 'c', 'ç']);
});

test.each(['fraunces-titles.woff2', 'geist-text.woff2'])(
  '%s has every character of the copy',
  (fileName) => {
    const styles = readFileSync(join(REPOSITORY_ROOT, 'src/styles/fonts.css'), 'utf8');
    const copyCharacters = Object.values(copy.text).join('').split('');
    expect([...fontCharacters(styles, fileName)]).toStrictEqual(
      expect.arrayContaining(copyCharacters),
    );
  },
);
