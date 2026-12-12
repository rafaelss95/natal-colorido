import { expect, test } from 'vitest';
import { giftCardPoses } from '#build/gift-card.ts';
import { giftCardDocument, giftKitColorPoses, giftKitDocument } from '#build/gift-kit-document.ts';
import { escapeHtml } from '#build/html-text.ts';
import { bookCopy } from '#source/copy.ts';

const KIT_PAGE_COUNT = 6;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('prints the intro, the card, two tag pages, and two card pages, numbered after the intro', () => {
  const html = giftKitDocument(assets);
  expect(html.match(/<section class="sheet/gu)).toHaveLength(KIT_PAGE_COUNT);
  const pageNumbers = Array.from(
    html.matchAll(/<span class="page-number">(?<number>\d+)<\/span>/gu),
    (match) => match.groups?.number,
  );
  expect(pageNumbers).toEqual(['2', '3', '4', '5', '6']);
  const titleHtml = escapeHtml(bookCopy.text.giftKitName);
  expect(html).toContain(`<title>${titleHtml}</title>`);
  expect(html).toContain('.cast-portrait[data-portrait="teddy"] img');
});

test('renders the card alone for the message image', () => {
  const html = giftCardDocument(assets);
  expect(html).toContain('<body><div class="gift-card">');
  expect(html).not.toContain('class="sheet');
});

test('prepares each colored pose once', () => {
  expect(new Set(giftKitColorPoses).size).toBe(giftKitColorPoses.length);
  expect(giftKitColorPoses).toEqual(expect.arrayContaining(giftCardPoses));
});
