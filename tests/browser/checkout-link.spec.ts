import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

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
