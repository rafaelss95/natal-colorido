import { expect, test } from '@playwright/test';
import { copy, guaranteeNote } from '#source/copy';
import { storeNumbers } from '#source/store-numbers';

const OFFER_PHASE_TIME = '2026-12-14T12:00:00-03:00';
const PIXEL_TOLERANCE_IN_PIXELS = 1;

test.use({ reducedMotion: 'reduce' });

test('the countdown, trust notes and gift link sit in order above the buy button, which closes the price card', async ({
  page,
}) => {
  await page.clock.install({ time: new Date(OFFER_PHASE_TIME) });
  await page.goto('/');
  const offer = page.locator('[data-part="offer"]');
  const card = offer.locator('[data-part="price-card"]');
  const button = card.getByRole('link', { name: copy.text.buyFullTitle });
  const details = [
    offer.getByText(copy.text.countdownLabel),
    offer.getByText(guaranteeNote(storeNumbers.guaranteeInDays)),
    offer.getByText(copy.text.paymentNote),
    offer.getByRole('link', { name: copy.text.giftLinkLabel }),
  ] as const;
  await button.scrollIntoViewIfNeeded();
  const cardBox = await card.boundingBox();
  const buttonBox = await button.boundingBox();
  const cardLeft = cardBox?.x ?? 0;
  const cardRight = cardLeft + (cardBox?.width ?? 0);
  const buttonTop = buttonBox?.y ?? 0;
  let previousBottom = 0;
  for (const detail of details) {
    await expect(detail).toBeVisible();
    const box = await detail.boundingBox();
    const top = box?.y ?? 0;
    const bottom = top + (box?.height ?? 0);
    expect(top).toBeGreaterThanOrEqual(previousBottom);
    expect(bottom).toBeLessThanOrEqual(buttonTop);
    expect(box?.x ?? 0).toBeGreaterThanOrEqual(cardLeft);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(cardRight);
    previousBottom = bottom;
  }
  const cardBottom = (cardBox?.y ?? 0) + (cardBox?.height ?? 0);
  const buttonBottom = buttonTop + (buttonBox?.height ?? 0);
  expect(Math.abs(cardBottom - buttonBottom)).toBeLessThan(PIXEL_TOLERANCE_IN_PIXELS);
  expect(Math.abs(cardLeft - (buttonBox?.x ?? 0))).toBeLessThan(PIXEL_TOLERANCE_IN_PIXELS);
  expect(Math.abs((buttonBox?.width ?? 0) - (cardBox?.width ?? 0))).toBeLessThan(
    PIXEL_TOLERANCE_IN_PIXELS,
  );
});
