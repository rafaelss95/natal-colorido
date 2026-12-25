import { expect, test } from '@playwright/test';
import { GAME_PATH } from '#source/game-drawings';
import { gotoAndSettle } from '#tests/browser/network-steps';
import { pageName } from '#tests/browser/page-names';

const FONT_NAME_PATTERN = /(?<name>[^/]+)\.[^.]+\.woff2$/u;
const cutFontNames = ['fraunces-prices', 'fraunces-titles', 'geist-text'] as const;

for (const path of ['/', '/privacidade/', GAME_PATH]) {
  test(`every text of the ${pageName(path)} uses the cut fonts`, async ({ page }) => {
    const fontNames = new Set<string>();
    page.on('request', (request) => {
      const name = FONT_NAME_PATTERN.exec(request.url())?.groups?.name;
      if (name != null) {
        fontNames.add(name);
      }
    });
    await gotoAndSettle(page, path);
    await page.evaluate(async () => {
      for (const dialog of document.querySelectorAll('dialog')) {
        dialog.showModal();
      }
      await document.fonts.ready;
    });
    expect(cutFontNames).toStrictEqual(expect.arrayContaining([...fontNames]));
    expect(fontNames.size).toBeGreaterThan(0);
  });
}
