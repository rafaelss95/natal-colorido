import { expect, test } from '@playwright/test';
import { CheckoutLocation } from '#source/checkout-location';

test('every buy button sits inside a named checkout location', async ({ page }) => {
  await page.goto('/');
  const locations = Object.values<string>(CheckoutLocation);
  for (const area of await page.locator('[data-checkout-location]').all()) {
    expect(locations).toContain(await area.getAttribute('data-checkout-location'));
  }
  const buttonCount = await page.locator('[data-part="buy-button"]').count();
  expect(buttonCount).toBeGreaterThan(0);
  await expect(
    page.locator(
      '[data-checkout-location] [data-part="buy-button"], [data-checkout-location][data-part="buy-button"]',
    ),
  ).toHaveCount(buttonCount);
});
