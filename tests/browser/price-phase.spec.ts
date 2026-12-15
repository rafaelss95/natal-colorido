import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, priceNote, priceNoteLastDays } from '#source/copy';
import { offerPriceText, regularPriceText } from '#source/price-phase';
import { storeNumbers } from '#source/store-numbers';

async function openOn(page: Page, time: string): Promise<void> {
  await page.clock.install({ time: new Date(time) });
  await page.goto('/');
}

test('the Christmas offer runs until the end of December 20', async ({ page }) => {
  await openOn(page, '2026-12-20T23:59:00-03:00');
  await expect(
    page
      .getByText(priceNote(storeNumbers.offerLastDayNumber), { exact: true })
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
  await expect(
    page
      .getByText(priceNoteLastDays(storeNumbers.offerLastDayNumber), { exact: true })
      .filter({ visible: true }),
  ).toHaveCount(0);
});

test('December 21 to 23 call out the last days', async ({ page }) => {
  await openOn(page, '2026-12-21T00:01:00-03:00');
  await expect(
    page
      .getByText(priceNoteLastDays(storeNumbers.offerLastDayNumber), { exact: true })
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
  await expect(
    page
      .getByText(priceNote(storeNumbers.offerLastDayNumber), { exact: true })
      .filter({ visible: true }),
  ).toHaveCount(0);
});

test('December 24 calls out the last day', async ({ page }) => {
  await openOn(page, '2026-12-24T23:30:00-03:00');
  await expect(
    page.getByText(copy.text.priceNoteLastDay, { exact: true }).filter({ visible: true }).first(),
  ).toBeVisible();
});

test('from December 25 the page shows the regular price only', async ({ page }) => {
  await openOn(page, '2026-12-25T00:01:00-03:00');
  await expect(
    page
      .getByText(priceNote(storeNumbers.offerLastDayNumber), { exact: true })
      .filter({ visible: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText(offerPriceText, { exact: true }).filter({ visible: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText(regularPriceText, { exact: true }).filter({ visible: true }).first(),
  ).toBeVisible();
});
