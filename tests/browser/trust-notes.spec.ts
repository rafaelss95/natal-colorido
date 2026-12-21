import { expect, test } from '@playwright/test';
import { copy, guaranteeNote } from '#source/copy';
import { ebook } from '#source/ebook';
import { requiredBox } from '#tests/browser/required-box';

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
    offer.getByText(guaranteeNote(ebook.guaranteeInDays)),
    offer.getByText(copy.text.paymentNote),
    offer.getByRole('link', { name: copy.text.giftLinkLabel }),
  ] as const;
  await button.scrollIntoViewIfNeeded();
  const cardBox = await requiredBox(card, 'price card');
  const buttonBox = await requiredBox(button, 'buy button');
  const cardRight = cardBox.x + cardBox.width;
  let previousBottom = 0;
  for (const detail of details) {
    await expect(detail).toBeVisible();
    const box = await requiredBox(detail, 'trust note');
    expect(box.y).toBeGreaterThanOrEqual(previousBottom);
    expect(box.y + box.height).toBeLessThanOrEqual(buttonBox.y);
    expect(box.x).toBeGreaterThanOrEqual(cardBox.x);
    expect(box.x + box.width).toBeLessThanOrEqual(cardRight);
    previousBottom = box.y + box.height;
  }
  const cardBottom = cardBox.y + cardBox.height;
  const buttonBottom = buttonBox.y + buttonBox.height;
  expect(Math.abs(cardBottom - buttonBottom)).toBeLessThan(PIXEL_TOLERANCE_IN_PIXELS);
  expect(Math.abs(cardBox.x - buttonBox.x)).toBeLessThan(PIXEL_TOLERANCE_IN_PIXELS);
  expect(Math.abs(buttonBox.width - cardBox.width)).toBeLessThan(PIXEL_TOLERANCE_IN_PIXELS);
});
