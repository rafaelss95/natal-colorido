import { test } from '@playwright/test';
import { ColorScheme } from '#tests/browser/color-scheme';
import { compareGame, compareSections } from '#tests/browser/screenshot-steps';

test('every section keeps its look in the light theme', async ({ page }) => {
  await compareSections(page, ColorScheme.LIGHT);
});

test('every section keeps its look in the dark theme', async ({ page }) => {
  await compareSections(page, ColorScheme.DARK);
});

test('the game keeps its look in the light theme', async ({ page }) => {
  await compareGame(page, ColorScheme.LIGHT);
});

test('the game keeps its look in the dark theme', async ({ page }) => {
  await compareGame(page, ColorScheme.DARK);
});
