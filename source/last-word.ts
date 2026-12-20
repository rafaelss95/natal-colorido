const WORD_SEPARATOR = ' ';

export function splitLastWord(text: string): LastWordSplit {
  const lastWordStart = text.lastIndexOf(WORD_SEPARATOR) + WORD_SEPARATOR.length;
  return { lastWord: text.slice(lastWordStart), leadingText: text.slice(0, lastWordStart) };
}

type LastWordSplit = { lastWord: string; leadingText: string };
