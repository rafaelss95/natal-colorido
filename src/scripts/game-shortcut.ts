import { requiredElement } from '#scripts/elements';
import { onShortcut } from '#scripts/shortcuts';
import { Shortcut } from '#source/typed-shortcut';

const store = requiredElement('[data-part="store"]', HTMLElement);

onShortcut(Shortcut.GAME, () => {
  const { gameAddress } = store.dataset;
  if (gameAddress != null) {
    globalThis.location.assign(atob(gameAddress));
  }
});
