import { expect, test } from '@playwright/test';
import { CHECKOUT_URL } from '#source/checkout-link';
import { copy } from '#source/copy';
import { PricePhase } from '#source/offer-calendar';
import { phaseTexts } from '#source/price-texts';
import { Shortcut, shortcutWord } from '#source/typed-shortcut';
import { accessibilityViolations } from '#tests/browser/accessibility-steps';
import {
  SETTLED_VISIT_IN_MILLISECONDS,
  exitOfferTitle,
  leaveThroughTop,
  openPage,
  settleVisit,
} from '#tests/browser/exit-offer-steps';

const WIDTH_TOLERANCE_IN_PIXELS = 2;

test.skip(({ isMobile }) => isMobile, 'the offer follows a mouse');

test('a desktop visitor leaving through the top sees the offer once', async ({ page }) => {
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  const offer = page.getByRole('dialog', { name: exitOfferTitle });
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

test('the exit offer ends in one buy bar attached to its corner and also closes with a click outside', async ({
  page,
}) => {
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  const offer = page.getByRole('dialog', { name: exitOfferTitle });
  const buyButton = offer.getByRole('link', { name: copy.text.buyFullTitle });
  await expect(buyButton).toBeVisible();
  await expect(offer.getByRole('link')).toHaveCount(1);
  await expect(offer.getByRole('button')).toHaveCount(1);
  await expect
    .poll(async () => {
      const buttonBox = await buyButton.boundingBox();
      const offerBox = await offer.boundingBox();
      const rightGap =
        (offerBox?.x ?? 0) + (offerBox?.width ?? 0) - (buttonBox?.x ?? 0) - (buttonBox?.width ?? 0);
      const bottomGap =
        (offerBox?.y ?? 0) +
        (offerBox?.height ?? 0) -
        (buttonBox?.y ?? 0) -
        (buttonBox?.height ?? 0);
      return Math.max(Math.abs(rightGap), Math.abs(bottomGap));
    })
    .toBeLessThan(WIDTH_TOLERANCE_IN_PIXELS);
  await page.mouse.click(1, 1);
  await expect(offer).toBeHidden();
});

test('a visitor who just arrived is not interrupted', async ({ page }) => {
  await openPage(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: exitOfferTitle })).toBeHidden();
});

test('a visitor who already went to checkout is not interrupted', async ({ page }) => {
  await openPage(page);
  await page.route(
    (url) => url.href.startsWith(CHECKOUT_URL),
    (route) => route.fulfill({ status: 204 }),
  );
  await page.getByRole('link', { name: copy.text.buyShortTitle }).first().click();
  await expect(page.getByRole('main')).toBeVisible();
  await settleVisit(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: exitOfferTitle })).toBeHidden();
});

test('the exit offer has no accessibility violations', async ({ page }) => {
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: exitOfferTitle })).toBeVisible();
  expect(await accessibilityViolations(page)).toEqual([]);
});

test('typing the offer shortcut opens the exit offer at once without marking it as seen', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.type(shortcutWord(Shortcut.EXIT_OFFER));
  const offer = page.getByRole('dialog', { name: exitOfferTitle });
  await expect(offer).toBeVisible();
  await offer.getByRole('button', { name: copy.text.exitOfferCloseLabel }).click();
  await openPage(page);
  await settleVisit(page);
  await leaveThroughTop(page);
  await expect(offer).toBeVisible();
});

test('the exit offer speaks of the price only until the offer ends', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T23:50:00-03:00') });
  await page.goto('/');
  await page.keyboard.type(shortcutWord(Shortcut.EXIT_OFFER));
  const duringOfferTitle = phaseTexts.exitOfferTitle[PricePhase.LAST_DAY];
  await expect(page.getByRole('dialog', { name: duringOfferTitle })).toBeVisible();
  await page.clock.fastForward('00:20:00');
  await page.reload();
  await page.keyboard.type(shortcutWord(Shortcut.EXIT_OFFER));
  const afterOfferTitle = phaseTexts.exitOfferTitle[PricePhase.REGULAR];
  await expect(page.getByRole('dialog', { exact: true, name: afterOfferTitle })).toBeVisible();
});
