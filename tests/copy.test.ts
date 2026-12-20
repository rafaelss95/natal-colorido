import { expect, test } from 'vitest';
import {
  bookCopy,
  bookHowToIntro,
  copy,
  coverLead,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
  crispimMailCoverBonus,
  exitOfferPriceText,
  exitOfferText,
  faqContentsAnswer,
  gameColorCount,
  gameDoneSummary,
  heroTitle,
  includedPages,
  numberedBookLead,
  sampleNote,
} from '#source/copy';

const DRAWING_COUNT = 48;
const MANY_COUNT = 2;
const SAMPLE_COUNT = 3;
const SINGLE_COUNT = 1;
const countTexts = [
  bookHowToIntro,
  coverLead,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
  (count: number) => crispimMailCoverBonus(count, count),
  (count: number) => exitOfferPriceText(count, ''),
  exitOfferText,
  faqContentsAnswer,
  gameColorCount,
  gameDoneSummary,
  heroTitle,
  includedPages,
  numberedBookLead,
  (count: number) => sampleNote(SINGLE_COUNT, count),
] as const;

test('copy text has no placeholders left for values', () => {
  const texts = [Object.values(copy.text), Object.values(bookCopy.text)].flat();
  expect(texts.every((text) => text.trim().length > 0)).toBe(true);
  expect(texts.filter((text) => /\{\w+\}/u.test(text))).toEqual([]);
});

test('copy functions put their values into the text', () => {
  expect(coverLead(DRAWING_COUNT)).toContain(String(DRAWING_COUNT));
  expect(sampleNote(SAMPLE_COUNT, DRAWING_COUNT)).toMatch(/\b3\b.*\b48\b/u);
});

test('copy functions change their words for a single count', () => {
  for (const countText of countTexts) {
    const manyText = countText(MANY_COUNT).replaceAll(String(MANY_COUNT), String(SINGLE_COUNT));
    expect(countText(SINGLE_COUNT)).toContain(String(SINGLE_COUNT));
    expect(countText(SINGLE_COUNT)).not.toBe(manyText);
  }
});
