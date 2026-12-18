import { expect, test } from 'vitest';
import { splitLastWord } from '#source/last-word';

test('the last word is split from the text before it, which keeps its trailing space', () => {
  expect(splitLastWord('O que as crianças vão pintar')).toEqual({
    lastWord: 'pintar',
    leadingText: 'O que as crianças vão ',
  });
});

test('a single word has no text before it', () => {
  expect(splitLastWord('Natal')).toEqual({ lastWord: 'Natal', leadingText: '' });
});
