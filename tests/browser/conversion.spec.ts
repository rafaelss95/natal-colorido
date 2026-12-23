import { expect, test } from '@playwright/test';
import { CHECKOUT_URL } from '#source/checkout-link';
import { copy } from '#source/copy';
import { OFFER_PRICE_TEXT } from '#source/price-texts';

const OFFER_DAY = new Date('2026-12-15T12:00:00-03:00');

test('the price and the buy button show before any scrolling', async ({ page }) => {
  await page.clock.install({ time: OFFER_DAY });
  await page.goto('/');
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroLink = page
    .locator('[data-part="hero"]')
    .getByRole('link', { name: copy.text.buyFullTitle });
  await expect(async () => {
    const buyLink = (await bar.isVisible()) ? bar.getByRole('link') : heroLink;
    await expect(buyLink).toBeInViewport({ ratio: 0.98 });
  }).toPass();
  await expect(page.getByText(OFFER_PRICE_TEXT).first()).toBeInViewport();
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

test('every buy button carries the campaign of the visit', async ({ page }) => {
  await page.goto('/?utm_source=ads&utm_campaign=natal&fbclid=meta-click&gclid=google-click');
  const links = await page.locator('[data-part="buy-button"]').all();
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    const checkout = new URL((await link.getAttribute('href')) ?? '');
    expect(checkout.searchParams.get('src')).toBe('site');
    expect(checkout.searchParams.get('utm_source')).toBe('ads');
    expect(checkout.searchParams.get('utm_campaign')).toBe('natal');
    expect(checkout.searchParams.get('fbclid')).toBe('meta-click');
    expect(checkout.searchParams.get('gclid')).toBe('google-click');
  }
});
