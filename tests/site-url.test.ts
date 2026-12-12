import { expect, test } from 'vitest';
import { isProductionBuild, productionUrl, siteUrl } from '#source/site-url.ts';

const TOO_LONG_BRANCH_LENGTH = 60;
const address = {
  productionBranch: 'trunk',
  productionHost: 'giftshop.example',
  workerHost: 'gift-shop.acme.workers.dev',
} as const;

test('production and local builds use the production domain', () => {
  expect(siteUrl({ ...address, branch: null })).toBe('https://giftshop.example');
  expect(siteUrl({ ...address, branch: 'trunk' })).toBe('https://giftshop.example');
  expect(productionUrl({ ...address, branch: 'new-banner' })).toBe('https://giftshop.example');
});

test('a branch build uses the address of its Preview', () => {
  expect(siteUrl({ ...address, branch: 'new-banner' })).toBe(
    'https://new-banner-gift-shop.acme.workers.dev',
  );
  expect(siteUrl({ ...address, branch: 'Feature/New_Page' })).toBe(
    'https://feature-new-page-gift-shop.acme.workers.dev',
  );
});

test('a branch name that cannot become a Preview label falls back to production', () => {
  expect(siteUrl({ ...address, branch: '---' })).toBe('https://giftshop.example');
  expect(siteUrl({ ...address, branch: 'a'.repeat(TOO_LONG_BRANCH_LENGTH) })).toBe(
    'https://giftshop.example',
  );
});

test('only a build of the production branch counts as production', () => {
  expect(isProductionBuild({ ...address, branch: 'trunk' })).toBe(true);
  expect(isProductionBuild({ ...address, branch: 'new-banner' })).toBe(false);
  expect(isProductionBuild({ ...address, branch: null })).toBe(false);
});
