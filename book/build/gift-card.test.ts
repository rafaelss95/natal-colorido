import { expect, test } from 'vitest';
import {
  giftCardHtml,
  giftCardImage,
  giftCardPages,
  giftCardPoses,
  giftCardStyles,
} from '#build/gift-card';
import { escapeHtml } from '#build/html-text';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy } from '#source/copy';

const IMAGE_HEIGHT_IN_PIXELS = 1350;
const IMAGE_WIDTH_IN_PIXELS = 1080;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('captures the card as a 1080 by 1350 image for messages', () => {
  const { pixelRatio, viewport } = giftCardImage;
  expect(viewport.width * pixelRatio).toBe(IMAGE_WIDTH_IN_PIXELS);
  expect(viewport.height * pixelRatio).toBe(IMAGE_HEIGHT_IN_PIXELS);
  expect(giftCardStyles()).toBe(
    `.gift-card { height: ${String(viewport.height)}px; width: ${String(viewport.width)}px; }`,
  );
});

test('tells the child about the book and shows Crispim, Rubi, and Algodao', () => {
  const html = giftCardHtml(assets);
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailGiftCardTitle));
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailGiftCardKicker));
  expect(html).toContain('class="name-lines"');
  expect(giftCardPoses).toEqual([
    SpriteName.RUBI_SITTING,
    SpriteName.CRISPIM_RINGING_BELL,
    SpriteName.ALGODAO_GIFT,
  ]);
  for (const name of giftCardPoses) {
    expect(html).toContain(`src="file:///work/poses/${name}.svg"`);
  }
});

test('prints the card once as an extra, inside a dashed cut line below a note for givers', () => {
  const [page, ...otherPages] = giftCardPages(assets);
  expect(otherPages).toHaveLength(0);
  expect(page?.title).toBe(bookCopy.text.crispimMailGiftCardPageTitle);
  expect(page?.content).toContain(escapeHtml(bookCopy.text.crispimMailGiftCardNote));
  expect(page?.content).toContain('<div class="cut-frame"><div class="gift-card">');
});
