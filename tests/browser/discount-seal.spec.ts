import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const OFFER_PHASE_TIME = '2026-12-14T12:00:00-03:00';

test('the discount seal stays inside the price card and clear of the title', async ({ page }) => {
  await page.clock.install({ time: new Date(OFFER_PHASE_TIME) });
  await page.goto('/');
  const seal = page.getByText(copy.text.discountOff, { exact: true }).filter({ visible: true });
  await expect(seal).toHaveCount(1);
  const layout = await seal.evaluate((offElement) => {
    const sealElement = offElement.parentElement;
    const card = sealElement?.closest('.offer-price-card');
    const title = card?.querySelector('h3');
    if (sealElement == null || card == null || title == null) {
      return null;
    }
    const cardBox = card.getBoundingClientRect();
    const sealBox = sealElement.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(title);
    const titleRightEdges: number[] = [];
    for (const rect of range.getClientRects()) {
      if (rect.bottom <= sealBox.top || rect.top >= sealBox.bottom) {
        continue;
      }
      titleRightEdges.push(rect.right);
    }
    return {
      cardBottom: cardBox.bottom,
      cardLeft: cardBox.left,
      cardRight: cardBox.right,
      cardTop: cardBox.top,
      sealBottom: sealBox.bottom,
      sealLeft: sealBox.left,
      sealRight: sealBox.right,
      sealTop: sealBox.top,
      titleRightEdge: Math.max(0, ...titleRightEdges),
    };
  });
  expect(layout).not.toBeNull();
  if (layout == null) {
    return;
  }
  expect(layout.sealLeft).toBeGreaterThanOrEqual(layout.cardLeft);
  expect(layout.sealRight).toBeLessThanOrEqual(layout.cardRight);
  expect(layout.sealTop).toBeGreaterThanOrEqual(layout.cardTop);
  expect(layout.sealBottom).toBeLessThanOrEqual(layout.cardBottom);
  expect(layout.titleRightEdge).toBeLessThanOrEqual(layout.sealLeft);
});
