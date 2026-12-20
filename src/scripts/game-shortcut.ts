import { requiredElement } from '#scripts/elements';
import { onShortcut } from '#scripts/shortcuts';
import { Shortcut } from '#source/typed-shortcut';

const store = requiredElement<HTMLElement>('[data-part="store"]');

onShortcut(Shortcut.GAME, () => {
  const { gameAddress } = store.dataset;
  if (gameAddress != null) {
    globalThis.location.assign(atob(gameAddress));
  }
});
