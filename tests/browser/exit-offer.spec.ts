import { expect, test } from '@playwright/test';
import { CHECKOUT_URL } from '#source/checkout-link';
import { copy, formatCopyText } from '#source/copy';
import { gameDrawings } from '#source/game-drawings';
import { Shortcut } from '#source/typed-shortcut';
import { accessibilityViolations } from '#tests/browser/accessibility-steps';
import {
  SETTLED_VISIT_IN_MILLISECONDS,
  leaveThroughTop,
  openPage,
  settleVisit,
} from '#tests/browser/exit-offer-steps';

const offerTitle = formatCopyText(copy.text.exitOfferTitle, { drawingCount: gameDrawings.length });

test.skip(({ isMobile }) => isMobile, 'the offer follows a mouse');

test('a desktop visitor leaving through the top sees the game offer once', async ({ page }) => {
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  const offer = page.getByRole('dialog', { name: offerTitle });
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

test('the exit offer leads back to the offer and closes', async ({ page }) => {
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  const offer = page.getByRole('dialog', { name: offerTitle });
  await expect(offer.getByRole('link', { name: copy.text.buyShortTitle })).toBeVisible();
  await offer.getByRole('link', { name: copy.text.exitOfferBookLabel }).click();
  await expect(offer).toBeHidden();
  await expect(page).toHaveURL(/#livro$/u);
});

test('a visitor who just arrived is not interrupted', async ({ page }) => {
  await openPage(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: offerTitle })).toBeHidden();
});

test('a visitor who already went to checkout is not interrupted', async ({ page }) => {
  await openPage(page);
  await page.route(
    (url) => CHECKOUT_URL != null && url.href.startsWith(CHECKOUT_URL),
    (route) => route.fulfill({ status: 204 }),
  );
  await page.getByRole('link', { name: copy.text.buyShortTitle }).first().click();
  await expect(page.getByRole('main')).toBeVisible();
  await settleVisit(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: offerTitle })).toBeHidden();
});

test('the exit offer has no accessibility violations', async ({ page }) => {
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: offerTitle })).toBeVisible();
  expect(await accessibilityViolations(page)).toEqual([]);
});

test('typing the offer shortcut opens the exit offer at once without marking it as seen', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.type(Shortcut.EXIT_OFFER);
  const offer = page.getByRole('dialog', { name: offerTitle });
  await expect(offer).toBeVisible();
  await offer.getByRole('button', { name: copy.text.exitOfferCloseLabel }).click();
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  await expect(offer).toBeVisible();
});
