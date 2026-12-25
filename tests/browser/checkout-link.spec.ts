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

test('the campaign reaches every buy button on the next pages, also after refusing cookies', async ({
  page,
}) => {
  const campaign = '?src=ad1&utm_campaign=winter&utm_source=meta';
  await page.goto(`/${campaign}&fbclid=click`);
  expect(await checkoutParameters(page)).toStrictEqual([
    '?src=ad1&fbclid=click&utm_campaign=winter&utm_source=meta',
  ]);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.goto('/privacidade/');
  expect(await checkoutParameters(page)).toStrictEqual([campaign]);
  await page.goto('/');
  expect(await checkoutParameters(page)).toStrictEqual([campaign]);
});

test('a visit without a campaign says it came from the site', async ({ page }) => {
  await page.goto('/');
  expect(await checkoutParameters(page)).toStrictEqual(['?src=site']);
});
