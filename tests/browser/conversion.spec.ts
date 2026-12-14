import { expect, test } from '@playwright/test';
import { CHECKOUT_URL } from '#source/checkout-link';
import { copy } from '#source/copy';
import { offerPriceText } from '#source/price-phase';

const OFFER_DAY = new Date('2026-12-15T12:00:00-03:00');

test('the price and the buy button show before any scrolling', async ({ page }) => {
  await page.clock.install({ time: OFFER_DAY });
  await page.goto('/');
  await expect(page.getByRole('link', { name: copy.text.buyFullTitle }).first()).toBeInViewport();
  await expect(page.getByText(offerPriceText).first()).toBeInViewport();
});

test('every buy button opens the same secure checkout', async ({ page }) => {
  await page.goto('/');
  const checkoutHost = new URL(CHECKOUT_URL).host;
  const links = await page.locator('[data-part="buy-button"]').all();
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    const href = (await link.getAttribute('href')) ?? '';
    const checkout = new URL(href);
    expect(checkout.protocol).toBe('https:');
    expect(checkout.host).toBe(checkoutHost);
  }
});
