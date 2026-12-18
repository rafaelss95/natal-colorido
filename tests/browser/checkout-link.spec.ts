import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const CHECKOUT_HOST = 'pay.kiwify.com.br';
const visit = {
  src: 'ad1',
  utm_campaign: 'camp',
  utm_content: 'ad1',
  utm_medium: 'adset',
  utm_source: 'meta',
} as const;

test('the buy button tells the checkout the visit came from the site and its campaign', async ({
  page,
}) => {
  await page.goto('/?utm_source=newsletter&utm_campaign=winter');
  const href = await page
    .getByRole('link', { name: copy.text.buyFullTitle })
    .first()
    .getAttribute('href');
  const checkout = new URL(href ?? '');
  expect(checkout.searchParams.get('src')).toBe('site');
  expect(checkout.searchParams.get('utm_source')).toBe('newsletter');
  expect(checkout.searchParams.get('utm_campaign')).toBe('winter');
});

test('a direct visit keeps the site source on every checkout link', async ({ page }) => {
  await page.goto('/');
  const links = await page.locator('[data-part="buy-button"]').all();
  expect(links.length).toBeGreaterThan(1);
  for (const link of links) {
    const checkout = new URL((await link.getAttribute('href')) ?? '');
    expect(checkout.host).toBe(CHECKOUT_HOST);
    expect(checkout.searchParams.get('src')).toBe('site');
    expect(checkout.searchParams.get('utm_source')).toBeNull();
  }
});

test('a visit source and its campaign parameters reach every checkout link', async ({ page }) => {
  await page.goto(`/?${new URLSearchParams(visit).toString()}`);
  await expectCheckoutParameters(page);
});

test('refusing cookies keeps the forwarded checkout parameters', async ({ page }) => {
  await page.goto(`/?${new URLSearchParams(visit).toString()}`);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expectCheckoutParameters(page);
});

test('checkout parameters stay on the next page of the visit', async ({ page }) => {
  await page.goto(`/?${new URLSearchParams(visit).toString()}#livro`);
  await expectCheckoutParameters(page);
  await page.goto('/privacidade/');
  await expectCheckoutParameters(page);
  await page.goto('/privacidade/?utm_content=later');
  const checkout = new URL(
    (await page.locator('[data-part="buy-button"]').first().getAttribute('href')) ?? '',
  );
  expect(checkout.searchParams.get('src')).toBe('ad1');
  expect(checkout.searchParams.get('utm_source')).toBe('meta');
  expect(checkout.searchParams.get('utm_content')).toBe('later');
});

async function expectCheckoutParameters(page: Page): Promise<void> {
  const links = await page.locator('[data-part="buy-button"]').all();
  expect(links.length).toBeGreaterThan(1);
  for (const link of links) {
    const checkout = new URL((await link.getAttribute('href')) ?? '');
    expect(checkout.host).toBe(CHECKOUT_HOST);
    for (const [name, value] of Object.entries(visit)) {
      expect(checkout.searchParams.get(name)).toBe(value);
    }
  }
}
