import { expect, test } from 'vitest';
import {
  ageNote,
  bookClosingHelp,
  bookCopy,
  bookGameHelp,
  bookHelp,
  bookHowToIntro,
  bookHowToLevelDetailed,
  bookHowToLevelSimple,
  bookHowToPrintPaper,
  copy,
  coverLead,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
  crispimMailCoverBonus,
  crispimMailLetterAge,
  crispimMailPrintPaper,
  crispimMailReplyGreeting,
  discountPercent,
  exitOfferPriceText,
  exitOfferPriceTitle,
  exitOfferText,
  faqAgeAnswer,
  faqContentsAnswer,
  faqGuaranteeAnswer,
  faqPriceUntil,
  faqPrintAnswer,
  footerSignature,
  gameColorCount,
  gameColorNameLabel,
  gameDoneSummary,
  gamePreviewText,
  gameProgressText,
  gameToastWrongColor,
  guaranteeNote,
  heroBookLabel,
  heroTitle,
  includedPages,
  minimumAgeNote,
  numberedBookLead,
  numberedBookStepOrder,
  paymentSummary,
  priceDeadline,
  priceNote,
  priceNoteLastDays,
  pricePerPage,
  privacyLinksText,
  privacyUpdated,
  sampleNote,
  samplesMoreCount,
  shareMessage,
  viewSlide,
  zoomPageLabel,
} from '#source/copy';

const DRAWING_COUNT = 48;
const MANY_COUNT = 2;
const SAMPLE_COUNT = 3;
const SAMPLE_NUMBER = 37;
const SAMPLE_TEXT = 'sample text';
const SINGLE_COUNT = 1;
const UPDATE_DAY = new Date('2026-12-20T12:00:00-03:00');
const countTexts = [
  (count: number): string => ageNote(count, count),
  bookHowToIntro,
  (count: number): string => bookHowToLevelDetailed(count, count),
  (count: number): string => bookHowToLevelSimple(count, count),
  coverLead,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
  (count: number): string => crispimMailCoverBonus(count, count),
  (count: number): string => exitOfferPriceText(count, ''),
  exitOfferText,
  (count: number): string => faqAgeAnswer(count, count),
  faqContentsAnswer,
  faqGuaranteeAnswer,
  gameColorCount,
  gameDoneSummary,
  gamePreviewText,
  guaranteeNote,
  heroBookLabel,
  heroTitle,
  includedPages,
  minimumAgeNote,
  numberedBookLead,
  paymentSummary,
  privacyLinksText,
  (count: number): string => sampleNote(SINGLE_COUNT, count),
] as const;
const numberTexts = [
  bookHowToPrintPaper,
  crispimMailPrintPaper,
  discountPercent,
  exitOfferPriceTitle,
  faqPriceUntil,
  faqPrintAnswer,
  footerSignature,
  (number: number): string => gameColorNameLabel(number, SAMPLE_TEXT),
  gameProgressText,
  gameToastWrongColor,
  numberedBookStepOrder,
  (number: number): string => priceDeadline(number, number),
  priceNote,
  priceNoteLastDays,
  samplesMoreCount,
] as const;
const valueTexts = [
  bookClosingHelp,
  bookGameHelp,
  bookHelp,
  crispimMailLetterAge,
  crispimMailReplyGreeting,
  pricePerPage,
  shareMessage,
  viewSlide,
  zoomPageLabel,
] as const;

test('no copy text is empty', () => {
  const texts = [Object.values(copy.text), Object.values(bookCopy.text)].flat();
  expect(texts.every((text) => text.trim().length > 0)).toBe(true);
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

test('copy functions write every number and text they take', () => {
  for (const numberText of numberTexts) {
    expect(numberText(SAMPLE_NUMBER)).toContain(String(SAMPLE_NUMBER));
  }
  for (const valueText of valueTexts) {
    expect(valueText(SAMPLE_TEXT)).toContain(SAMPLE_TEXT);
  }
  expect(privacyUpdated(UPDATE_DAY)).toContain(String(UPDATE_DAY.getFullYear()));
});
