import { expect, test } from 'vitest';
import { crispimMailIntroSheet, introPoses } from '#build/crispim-mail-intro';
import { giftTagCount } from '#build/gift-tags';
import { greetingCardCount } from '#build/greeting-cards';
import { escapeHtml } from '#build/html-text';
import {
  bookCopy,
  bookHowToLevelDetailed,
  bookHowToLevelSimple,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
} from '#source/copy';
import {
  BOOK_MAXIMUM_AGE_IN_YEARS,
  BOOK_MINIMUM_AGE_IN_YEARS,
  DETAILED_DRAWING_MINIMUM_AGE_IN_YEARS,
  SIMPLE_DRAWING_MAXIMUM_AGE_IN_YEARS,
} from '#source/store-numbers';

const INTRO_CARD_COUNT = 4;
const LEVEL_STAR_COUNT = 3;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('names the kit and lists every piece, counting the tags and the cards', () => {
  const html = crispimMailIntroSheet(assets);
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailName));
  for (const text of [
    bookCopy.text.crispimMailContentsLetter,
    bookCopy.text.crispimMailContentsReply,
    bookCopy.text.crispimMailContentsCertificate,
    crispimMailContentsTags(giftTagCount),
    crispimMailContentsColoringCards(greetingCardCount),
    bookCopy.text.crispimMailContentsGiftCard,
  ]) {
    expect(html).toContain(escapeHtml(text));
  }
});

test('explains printing, cutting, and using the kit in four cards beside the characters', () => {
  const html = crispimMailIntroSheet(assets);
  expect(html.match(/class="how-card"/gu)).toHaveLength(INTRO_CARD_COUNT);
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailCutTitle));
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailUseTitle));
  for (const name of introPoses) {
    expect(html).toContain(`src="file:///work/poses/${name}.svg"`);
  }
});

test('tells the two card levels apart with the stars of the book', () => {
  const html = crispimMailIntroSheet(assets);
  expect(html).toContain('<ul class="levels">');
  expect(html.match(/class="level-star"/gu)).toHaveLength(LEVEL_STAR_COUNT);
  expect(html).toContain(
    escapeHtml(
      bookHowToLevelSimple(BOOK_MINIMUM_AGE_IN_YEARS, SIMPLE_DRAWING_MAXIMUM_AGE_IN_YEARS),
    ),
  );
  expect(html).toContain(
    escapeHtml(
      bookHowToLevelDetailed(DETAILED_DRAWING_MINIMUM_AGE_IN_YEARS, BOOK_MAXIMUM_AGE_IN_YEARS),
    ),
  );
});
