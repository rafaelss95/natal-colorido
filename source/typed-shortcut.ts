const TYPING_PAUSE_IN_MILLISECONDS = 1500;

export enum Shortcut {
  COMPLETE = 'Y29tcGxldGFy',
  COOKIES = 'Y29va2llcw==',
  EXIT_OFFER = 'b2ZlcnRh',
  GAME = 'am9nbw==',
}

export const emptyTyping: Typing = { text: '', typedAt: Number.NEGATIVE_INFINITY };

export function hasTyped({ text }: Typing, shortcut: Shortcut): boolean {
  return text.endsWith(shortcutWord(shortcut));
}

export function nextTyping({ text, typedAt }: Typing, key: string, time: number): Typing {
  const keptText = time - typedAt > TYPING_PAUSE_IN_MILLISECONDS ? '' : text;
  const typedText = `${keptText}${key.toLowerCase()}`;
  return { text: typedText.slice(-longestShortcutLength()), typedAt: time };
}

export function shortcutWord(shortcut: Shortcut): string {
  return atob(shortcut);
}

function longestShortcutLength(): number {
  return Math.max(...Object.values(Shortcut).map((shortcut) => shortcutWord(shortcut).length));
}

export type Typing = { text: string; typedAt: number };
