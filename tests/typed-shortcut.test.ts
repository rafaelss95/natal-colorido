import { expect, test } from 'vitest';
import type { Typing } from '#source/typed-shortcut';
import { Shortcut, emptyTyping, hasTyped, nextTyping, shortcutWord } from '#source/typed-shortcut';

const HALF_DIVISOR = 2;
const KEY_INTERVAL_IN_MILLISECONDS = 200;
const PAUSE_IN_MILLISECONDS = 2000;

function typeWord(word: string, startTime: number, typing: Typing = emptyTyping): Typing {
  let current = typing;
  for (const [index, key] of word.split('').entries()) {
    current = nextTyping(current, key, startTime + index * KEY_INTERVAL_IN_MILLISECONDS);
  }
  return current;
}

test('typing a shortcut word triggers it', () => {
  for (const shortcut of Object.values(Shortcut)) {
    const typing = typeWord(shortcutWord(shortcut), 0);
    expect(hasTyped(typing, shortcut)).toBe(true);
  }
});

test('capital letters count as the same word', () => {
  const typing = typeWord(shortcutWord(Shortcut.GAME).toUpperCase(), 0);
  expect(hasTyped(typing, Shortcut.GAME)).toBe(true);
});

test('a shortcut word at the end of other keys still triggers it', () => {
  const typing = typeWord(`abc${shortcutWord(Shortcut.GAME)}`, 0);
  expect(hasTyped(typing, Shortcut.GAME)).toBe(true);
});

test('a pause in the middle of the word starts over', () => {
  const word = shortcutWord(Shortcut.GAME);
  const middle = Math.floor(word.length / HALF_DIVISOR);
  const firstHalf = typeWord(word.slice(0, middle), 0);
  const typing = typeWord(word.slice(middle), PAUSE_IN_MILLISECONDS, firstHalf);
  expect(hasTyped(typing, Shortcut.GAME)).toBe(false);
});

test('typing keeps only as many keys as the longest shortcut word', () => {
  const longest = shortcutWord(Shortcut.COMPLETE);
  const typing = typeWord(`xyz${longest}`, 0);
  expect(typing.text).toBe(longest);
});
