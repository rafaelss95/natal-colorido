import { expect, test } from 'vitest';
import { isBuiltImageAsset, unshownAssetProblems } from '#source/checks/built-asset-rules';

const builtTexts = [
  '<img src="/_astro/snowman.Bx1_Yz2.webp" alt="">',
  'const map = "/_astro/bells-map.Bv8IeuL_.png";',
] as const;

test('an image counts as shown when a built page or script links any build of it', () => {
  expect(
    unshownAssetProblems(
      ['src/assets/pages/snowman.webp', 'src/assets/game/bells-map.png'],
      builtTexts,
    ),
  ).toEqual([]);
});

test('an image that only reaches the build folder is reported', () => {
  expect(
    unshownAssetProblems(
      ['src/assets/pages/elf.webp', 'src/assets/pages/snowman-color.webp'],
      builtTexts,
    ),
  ).toEqual([
    'src/assets/pages/elf.webp is imported but no built page shows it',
    'src/assets/pages/snowman-color.webp is imported but no built page shows it',
  ]);
});

test('only images in src/assets are checked', () => {
  expect(isBuiltImageAsset('src/assets/page-images.ts')).toBe(false);
  expect(isBuiltImageAsset('public/share-image.jpg')).toBe(false);
  expect(isBuiltImageAsset('src/assets/videos/family-coloring-poster.jpg')).toBe(true);
});
