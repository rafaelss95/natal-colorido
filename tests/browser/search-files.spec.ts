import { expect, test } from '@playwright/test';
import { PRODUCTION_URL } from '#source/site-address';

test('every page names its production address as canonical', async ({ page }) => {
  await page.goto('/privacidade/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    new URL('/privacidade/', PRODUCTION_URL).href,
  );
});

test('search engines get the robots rules and the sitemap', async ({ page }) => {
  const robots = await page.request.get('/robots.txt');
  expect(await robots.text()).toContain(`Sitemap: ${new URL('/sitemap.xml', PRODUCTION_URL).href}`);
  const sitemap = await page.request.get('/sitemap.xml');
  expect(sitemap.headers()['content-type']).toMatch(/xml/u);
  expect(await sitemap.text()).toContain(`<loc>${new URL('/', PRODUCTION_URL).href}</loc>`);
});
