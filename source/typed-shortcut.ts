const TYPING_PAUSE_IN_MILLISECONDS = 1500;

export enum Shortcut {
  COMPLETE = 'completar',
  COOKIES = 'cookies',
  EXIT_OFFER = 'oferta',
  GAME = 'jogo',
}

export const emptyTyping: Typing = { text: '', typedAt: Number.NEGATIVE_INFINITY };

export function hasTyped({ text }: Typing, shortcut: Shortcut): boolean {
  return text.endsWith(shortcut);
}

export function nextTyping({ text, typedAt }: Typing, key: string, time: number): Typing {
  const keptText = time - typedAt > TYPING_PAUSE_IN_MILLISECONDS ? '' : text;
  const typedText = `${keptText}${key.toLowerCase()}`;
  return { text: typedText.slice(-longestShortcutLength()), typedAt: time };
}

function longestShortcutLength(): number {
  return Math.max(...Object.values(Shortcut).map((shortcut) => shortcut.length));
}

export type Typing = { text: string; typedAt: number };
