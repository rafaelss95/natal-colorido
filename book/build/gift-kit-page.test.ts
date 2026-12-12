import { expect, test } from 'vitest';
import { kitPageHtml, nameLinesHtml, pageGroups } from '#build/gift-kit-page.ts';
import { escapeHtml } from '#build/html-text.ts';
import { bookCopy } from '#source/copy.ts';

const NAME_LINE_COUNT = 2;
const PAGE_NUMBER = 3;
const PAGE_ITEM_COUNT = 2;
const items = ['crispim', 'rubi', 'algodao', 'mel', 'tico'] as const;

test('puts the content above a footer with the brand, the title, and the page number', () => {
  const html = kitPageHtml({ content: '<div>tags</div>', title: 'Tags & cards' }, PAGE_NUMBER);
  expect(html).toMatch(
    /^<section class="sheet kit-page"><div class="kit-page-content"><div>tags<\/div><\/div>/u,
  );
  expect(html).toContain('<p class="page-title">Tags &amp; cards</p>');
  expect(html).toContain(`<span class="page-number">${String(PAGE_NUMBER)}</span>`);
  expect(html).toContain(escapeHtml(bookCopy.text.bookName));
});

test('leaves one blank line for who gets the gift and one for who gives it', () => {
  const html = nameLinesHtml();
  expect(html.match(/class="name-blank"/gu)).toHaveLength(NAME_LINE_COUNT);
  expect(html.indexOf(escapeHtml(bookCopy.text.giftKitTo))).toBeLessThan(
    html.indexOf(escapeHtml(bookCopy.text.giftKitFrom)),
  );
});

test('splits items into pages and keeps the last page short', () => {
  expect(pageGroups(items, PAGE_ITEM_COUNT)).toEqual([
    ['crispim', 'rubi'],
    ['algodao', 'mel'],
    ['tico'],
  ]);
  expect(pageGroups([], PAGE_ITEM_COUNT)).toEqual([]);
});
