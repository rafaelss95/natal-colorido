import { expect, test } from 'vitest';
import {
  giftCardHtml,
  giftCardImage,
  giftCardPages,
  giftCardPoses,
  giftCardStyles,
} from '#build/gift-card.ts';
import { escapeHtml } from '#build/html-text.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';
import { bookCopy } from '#source/copy.ts';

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
  expect(html).toContain(escapeHtml(bookCopy.text.giftKitCardTitle));
  expect(html).toContain(escapeHtml(bookCopy.text.giftKitCardKicker));
  expect(html).toContain('class="name-lines"');
  expect(giftCardPoses).toEqual([SpriteName.RUBI_01, SpriteName.CRISPIM_07, SpriteName.ALGODAO_03]);
  for (const name of giftCardPoses) {
    expect(html).toContain(`src="file:///work/poses/${name}.svg"`);
  }
});

test('prints the card once, inside a dashed cut line', () => {
  const [page, ...otherPages] = giftCardPages(assets);
  expect(otherPages).toHaveLength(0);
  expect(page?.title).toBe(bookCopy.text.giftKitCardPageTitle);
  expect(page?.content).toMatch(/^<div class="cut-frame"><div class="gift-card">/u);
});
