import { requiredElement } from '#scripts/elements';
import { onShortcut } from '#scripts/shortcuts';
import { Shortcut } from '#source/typed-shortcut';

const shop = requiredElement('[data-part="shop"]', HTMLElement);

onShortcut(Shortcut.GAME, () => {
  const { gameAddress } = shop.dataset;
  if (gameAddress != null) {
    globalThis.location.assign(atob(gameAddress));
  }
});
