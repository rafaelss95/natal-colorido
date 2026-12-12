import { expect, test } from 'vitest';
import { greetingCardCount, greetingCardPages } from '#build/greeting-cards.ts';
import { escapeHtml } from '#build/html-text.ts';
import { bookCopy } from '#source/copy.ts';

const PAGE_CARD_COUNT = 4;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('lays out four cards on each page', () => {
  const pages = greetingCardPages(assets);
  expect(pages).toHaveLength(greetingCardCount / PAGE_CARD_COUNT);
  for (const { content, title } of pages) {
    expect(content.match(/class="greeting-card"/gu)).toHaveLength(PAGE_CARD_COUNT);
    expect(title).toBe(bookCopy.text.giftKitColoringPageTitle);
  }
});

test('draws each card from an original line pose with its own greeting', () => {
  const html = greetingCardPages(assets)
    .map(({ content }) => content)
    .join('');
  const sources = Array.from(
    html.matchAll(/src="(?<source>[^"]+)"/gu),
    (match) => match.groups?.source,
  );
  expect(new Set(sources).size).toBe(greetingCardCount);
  expect(sources.every((source) => source?.startsWith('file:///book/originals/sheet/'))).toBe(true);
  expect(html).toContain(escapeHtml(bookCopy.text.giftKitGreetingMerryChristmas));
  expect(html).toContain(escapeHtml(bookCopy.text.giftKitGreetingDreams));
});
