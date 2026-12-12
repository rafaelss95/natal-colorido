import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { ebook } from '#source/ebook.ts';
import { accessibilityViolations } from '#tests/browser/accessibility-steps.ts';
import {
  SETTLED_VISIT_IN_MILLISECONDS,
  leaveThroughTop,
  openPage,
} from '#tests/browser/exit-offer-steps.ts';

test.skip(({ isMobile }) => isMobile, 'the offer follows a mouse');

test('a desktop visitor leaving through the top sees the free page offer once', async ({
  page,
}) => {
  await openPage(page);
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  const offer = page.getByRole('dialog', { name: copy.text.exitOfferTitle });
  await expect(offer).toBeVisible();
  await offer.getByRole('button', { name: copy.text.exitOfferCloseLabel }).click();
  await expect(offer).toBeHidden();
  await leaveThroughTop(page);
  await expect(offer).toBeHidden();
  await page.reload();
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  await expect(offer).toBeHidden();
});

test('the exit offer downloads the free page and closes', async ({ page }) => {
  await openPage(page);
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  const offer = page.getByRole('dialog', { name: copy.text.exitOfferTitle });
  const downloadEvent = page.waitForEvent('download');
  await offer.getByRole('link', { name: copy.text.freePageLabel }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe(copy.text.freePageFileName);
  await expect(offer).toBeHidden();
});

test('a visitor who just arrived is not interrupted', async ({ page }) => {
  await openPage(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: copy.text.exitOfferTitle })).toBeHidden();
});

test('a visitor who already went to checkout is not interrupted', async ({ page }) => {
  await openPage(page);
  await page.route(
    (url) => ebook.checkoutUrl != null && url.href.startsWith(ebook.checkoutUrl),
    (route) => route.fulfill({ status: 204 }),
  );
  await page.getByRole('link', { name: copy.text.buyShortTitle }).first().click();
  await expect(page.getByRole('main')).toBeVisible();
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: copy.text.exitOfferTitle })).toBeHidden();
});

test('the exit offer has no accessibility violations', async ({ page }) => {
  await openPage(page);
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: copy.text.exitOfferTitle })).toBeVisible();
  expect(await accessibilityViolations(page)).toEqual([]);
});
