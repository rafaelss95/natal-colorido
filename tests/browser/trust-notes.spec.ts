import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const OFFER_PHASE_TIME = '2026-12-14T12:00:00-03:00';

test('the countdown, trust notes and gift link stay inside the price card below the buy button', async ({
  page,
}) => {
  await page.clock.install({ time: new Date(OFFER_PHASE_TIME) });
  await page.goto('/');
  const offer = page.locator('[data-part="offer"]');
  const details = [
    offer.getByText(copy.text.countdownLabel),
    offer.getByText(copy.text.guaranteeNote),
    offer.getByText(copy.text.paymentNote),
    offer.getByRole('link', { name: copy.text.giftLinkLabel }),
  ] as const;
  for (const detail of details) {
    await detail.scrollIntoViewIfNeeded();
    await expect(detail).toBeVisible();
    const isInside = await detail.evaluate((element) => {
      const card = element.closest('.price-card');
      const button = card?.querySelector('.buy-button');
      if (card == null || button == null) {
        return false;
      }
      const bounds = card.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return (
        box.top >= button.getBoundingClientRect().bottom &&
        box.bottom <= bounds.bottom &&
        box.left >= bounds.left &&
        box.right <= bounds.right
      );
    });
    expect(isInside).toBe(true);
  }
});
