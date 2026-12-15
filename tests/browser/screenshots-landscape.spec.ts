import { test } from '@playwright/test';
import { ColorScheme } from '#tests/browser/color-scheme';
import { compareGame, compareSections } from '#tests/browser/screenshot-steps';

const ON_ITS_SIDE_SUFFIX = '-on-its-side';

test.use({ viewport: { height: 390, width: 844 } });

test.skip(({ isMobile }) => !isMobile, 'only a phone turns on its side');

test('every section on a phone on its side keeps its look', async ({ page }) => {
  await compareSections(page, ColorScheme.LIGHT, ON_ITS_SIDE_SUFFIX);
});

test('the game on a phone on its side keeps its look', async ({ page }) => {
  await compareGame(page, ColorScheme.LIGHT, ON_ITS_SIDE_SUFFIX);
});
