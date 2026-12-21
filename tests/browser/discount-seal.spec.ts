import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { MissingPartError } from '#tests/browser/missing-part-error';

const HALF_RATIO = 0.5;
const OFFER_PHASE_TIME = '2026-12-14T12:00:00-03:00';
const screens = [
  { height: 800, width: 360 },
  { height: 844, width: 390 },
  { height: 1180, width: 820 },
  { height: 720, width: 1280 },
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, width } of screens) {
  test(`the discount seal stays on the price card and clear of the price at ${String(width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize({ height, width });
    await page.clock.install({ time: new Date(OFFER_PHASE_TIME) });
    await page.goto('/');
    const card = page.locator('[data-part="price-card"]');
    const seal = card.locator('[data-part="discount-seal"]');
    await expect(seal).toHaveText(new RegExp(copy.text.discountOff, 'u'));
    const cardBox = await card.boundingBox();
    const priceBox = await card.locator('[data-part="price"]').boundingBox();
    const sealBox = await seal.boundingBox();
    if (cardBox == null || priceBox == null || sealBox == null) {
      throw new MissingPartError('price card');
    }
    expect(sealBox.x + sealBox.width * HALF_RATIO).toBeLessThan(cardBox.x + cardBox.width);
    expect(sealBox.y + sealBox.height * HALF_RATIO).toBeGreaterThan(cardBox.y);
    expect(sealBox.x + sealBox.width).toBeLessThanOrEqual(width);
    expect(priceBox.x + priceBox.width).toBeLessThanOrEqual(sealBox.x);
  });
}
