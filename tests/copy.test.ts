import { expect, test } from 'vitest';
import { bookCopy, copy, coverLead, sampleNote } from '#source/copy';

const DRAWING_COUNT = 48;
const SAMPLE_COUNT = 3;

test('copy text has no placeholders left for values', () => {
  const texts = [Object.values(copy.text), Object.values(bookCopy.text)].flat();
  expect(texts.every((text) => text.trim().length > 0)).toBe(true);
  expect(texts.filter((text) => /\{\w+\}/u.test(text))).toEqual([]);
});

test('copy functions put their values into the text', () => {
  expect(coverLead(DRAWING_COUNT)).toContain(String(DRAWING_COUNT));
  expect(sampleNote(SAMPLE_COUNT, DRAWING_COUNT)).toMatch(/\b3\b.*\b48\b/u);
});
