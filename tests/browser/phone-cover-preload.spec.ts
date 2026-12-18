import { expect, test } from '@playwright/test';
import { gotoAndSettle } from '#tests/browser/network-steps';

test('only the screens that show the compact cover ask for it, early and once', async ({
  page,
}) => {
  const imagePaths: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'image') {
      imagePaths.push(new URL(request.url()).pathname);
    }
  });
  await gotoAndSettle(page, '/');
  const preload = page.locator('link[as="image"][rel="preload"]');
  await expect(preload).toHaveAttribute('fetchpriority', 'high');
  const sources = (await preload.getAttribute('imagesrcset')) ?? '';
  const coverPaths = imagePaths.filter((path) => sources.includes(path));
  const isShown = await page.locator('[data-part="hero-products"]').isVisible();
  expect(coverPaths).toHaveLength(isShown ? 1 : 0);
});
