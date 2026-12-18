import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

async function checkoutParameters(page: Page): Promise<ReadonlyArray<string>> {
  const links = await page.locator('a[data-part="buy-button"]').all();
  expect(links.length).toBeGreaterThan(1);
  const searches = await Promise.all(
    links.map(async (link) => new URL((await link.getAttribute('href')) ?? '').search),
  );
  return [...new Set(searches)];
}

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

test('the campaign reaches every buy button on the next pages, also after refusing cookies', async ({
  page,
}) => {
  const campaign = '?src=ad1&utm_campaign=winter&utm_source=meta';
  await page.goto(`/${campaign}&fbclid=click`);
  expect(await checkoutParameters(page)).toEqual([
    '?src=ad1&fbclid=click&utm_campaign=winter&utm_source=meta',
  ]);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.goto('/privacidade/');
  expect(await checkoutParameters(page)).toEqual([campaign]);
  await page.goto('/');
  expect(await checkoutParameters(page)).toEqual([campaign]);
});

test('a visit without a campaign says it came from the site', async ({ page }) => {
  await page.goto('/');
  expect(await checkoutParameters(page)).toEqual(['?src=site']);
});
