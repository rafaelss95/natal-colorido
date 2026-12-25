import { expect, test } from 'vitest';
import { splitLastWord } from '#source/last-word';

test('the last word is split from the text before it, which keeps its trailing space', () => {
  expect(splitLastWord('What the kids will paint')).toStrictEqual({
    lastWord: 'paint',
    leadingText: 'What the kids will ',
  });
});

test('a single word has no text before it', () => {
  expect(splitLastWord('Natal')).toStrictEqual({ lastWord: 'Natal', leadingText: '' });
});
