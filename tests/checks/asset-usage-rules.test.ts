import { expect, test } from 'vitest';
import { isAssetUsageSource, assetUsageProblems } from '#source/checks/asset-usage-rules.ts';

test('site code counts as a place that uses assets', () => {
  expect(isAssetUsageSource('astro.config.ts')).toBe(true);
  expect(isAssetUsageSource('source/catalog.ts')).toBe(true);
  expect(isAssetUsageSource('src/components/Card.astro')).toBe(true);
  expect(isAssetUsageSource('src/styles/theme.css')).toBe(true);
  expect(isAssetUsageSource('source/checks/asset-usage-rules.ts')).toBe(false);
  expect(isAssetUsageSource('tests/catalog.test.ts')).toBe(false);
  expect(isAssetUsageSource('README.md')).toBe(false);
  expect(isAssetUsageSource('src/assets/star.svg')).toBe(false);
});

test('an asset that no site code mentions is reported', () => {
  const sourceTexts = [
    { filePath: 'src/assets/images.ts', text: 'import star from "#assets/shapes/star.svg";' },
    { filePath: 'src/layouts/Page.astro', text: '<link href="/icon.svg" rel="icon" />' },
  ];
  expect(
    assetUsageProblems(
      [
        'public/_headers',
        'public/icon.svg',
        'public/old-banner.png',
        'src/assets/images.ts',
        'src/assets/shapes/moon.svg',
        'src/assets/shapes/star.svg',
        'src/components/Card.astro',
      ],
      sourceTexts,
    ),
  ).toEqual([
    'public/old-banner.png is not used by the site',
    'src/assets/shapes/moon.svg is not used by the site',
  ]);
});

test('an asset matched by an import glob counts as used', () => {
  const sourceTexts = [
    {
      filePath: 'src/sections/Gallery.astro',
      text: "const maps = import.meta.glob('/src/assets/maps/*-map.png', { eager: true });",
    },
  ];
  expect(
    assetUsageProblems(
      ['src/assets/maps/crispim-map.png', 'src/assets/maps/crispim-ink.webp'],
      sourceTexts,
    ),
  ).toEqual(['src/assets/maps/crispim-ink.webp is not used by the site']);
});
