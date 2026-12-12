import { expect, test } from 'vitest';
import { giftKitIntroSheet, introPoses } from '#build/gift-kit-intro.ts';
import { giftTagCount } from '#build/gift-tags.ts';
import { greetingCardCount } from '#build/greeting-cards.ts';
import { escapeHtml } from '#build/html-text.ts';
import { bookCopy, formatCopyText } from '#source/copy.ts';

const INTRO_CARD_COUNT = 4;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('counts the tags and the cards that come in the kit', () => {
  const html = giftKitIntroSheet(assets);
  expect(html).toContain(
    escapeHtml(formatCopyText(bookCopy.text.giftKitContentsTags, { count: giftTagCount })),
  );
  expect(html).toContain(
    escapeHtml(
      formatCopyText(bookCopy.text.giftKitContentsColoringCards, { count: greetingCardCount }),
    ),
  );
});

test('explains printing, cutting, and giving in four cards beside the characters', () => {
  const html = giftKitIntroSheet(assets);
  expect(html.match(/class="how-card"/gu)).toHaveLength(INTRO_CARD_COUNT);
  expect(html).toContain(escapeHtml(bookCopy.text.giftKitCutTitle));
  for (const name of introPoses) {
    expect(html).toContain(`src="file:///work/poses/${name}.svg"`);
  }
});
