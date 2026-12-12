import type { Shortcut } from '#source/typed-shortcut';
import { emptyTyping, hasTyped, nextTyping } from '#source/typed-shortcut';

export function onShortcut(shortcut: Shortcut, action: () => void): void {
  let typing = emptyTyping;
  document.addEventListener('keydown', (event) => {
    if (!isPlainKey(event)) {
      return;
    }
    typing = nextTyping(typing, event.key, event.timeStamp);
    if (!hasTyped(typing, shortcut)) {
      return;
    }
    typing = emptyTyping;
    action();
  });
}

function isPlainKey({ altKey, ctrlKey, key, metaKey }: KeyboardEvent): boolean {
  return !altKey && !ctrlKey && !metaKey && key.length === 1;
}
