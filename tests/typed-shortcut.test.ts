import { expect, test } from 'vitest';
import type { Typing } from '#source/typed-shortcut';
import { Shortcut, emptyTyping, hasTyped, nextTyping } from '#source/typed-shortcut';

const KEY_INTERVAL_IN_MILLISECONDS = 200;
const PAUSE_IN_MILLISECONDS = 2000;

function typeWord(word: string, startTime: number, typing: Typing = emptyTyping): Typing {
  return [...word].reduce(
    (accumulator, key, index) =>
      nextTyping(accumulator, key, startTime + index * KEY_INTERVAL_IN_MILLISECONDS),
    typing,
  );
}

test('typing a shortcut word triggers it', () => {
  expect(hasTyped(typeWord(Shortcut.GAME, 0), Shortcut.GAME)).toBe(true);
  expect(hasTyped(typeWord(Shortcut.EXIT_OFFER, 0), Shortcut.EXIT_OFFER)).toBe(true);
});

test('capital letters count as the same word', () => {
  const typing = typeWord(Shortcut.GAME.toUpperCase(), 0);
  expect(hasTyped(typing, Shortcut.GAME)).toBe(true);
});

test('a shortcut word at the end of other keys still triggers it', () => {
  expect(hasTyped(typeWord(`abc${Shortcut.GAME}`, 0), Shortcut.GAME)).toBe(true);
});

test('a pause in the middle of the word starts over', () => {
  const firstHalf = typeWord('jo', 0);
  expect(hasTyped(typeWord('go', PAUSE_IN_MILLISECONDS, firstHalf), Shortcut.GAME)).toBe(false);
});

test('typing keeps only as many keys as the longest shortcut word', () => {
  const typing = typeWord(`xyz${Shortcut.EXIT_OFFER}`, 0);
  expect(typing.text).toBe(Shortcut.EXIT_OFFER);
});
