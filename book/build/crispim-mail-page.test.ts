import { expect, test } from 'vitest';
import {
  cutFrameHtml,
  kitPageHtml,
  nameLinesHtml,
  pageGroups,
  promptHtml,
  signatureHtml,
  WRITING_BLANK_HTML,
  writingLinesHtml,
} from '#build/crispim-mail-page';
import { escapeHtml } from '#build/html-text';
import { bookCopy } from '#source/copy';

const EXTRA_LINE_COUNT = 2;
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
  expect(html.indexOf(escapeHtml(bookCopy.text.crispimMailTo))).toBeLessThan(
    html.indexOf(escapeHtml(bookCopy.text.crispimMailFrom)),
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

test('follows a prompt with a blank on its line and with extra lines to write on', () => {
  const html = promptHtml('Eu gosto de <pintar>', EXTRA_LINE_COUNT);
  expect(html).toBe(
    `<div class="prompt"><p class="prompt-first"><span class="prompt-label">Eu gosto de &lt;pintar&gt;</span>${WRITING_BLANK_HTML}</p>${writingLinesHtml(EXTRA_LINE_COUNT)}</div>`,
  );
  expect(writingLinesHtml(EXTRA_LINE_COUNT).match(/class="writing-line"/gu)).toHaveLength(
    EXTRA_LINE_COUNT,
  );
  expect(writingLinesHtml(0)).toBe('');
});

test('signs as Crispim, the Santa Claus of the book', () => {
  const html = signatureHtml();
  expect(html).toContain(escapeHtml(bookCopy.text.bookCharacterCrispimName));
  expect(html).toContain(escapeHtml(bookCopy.text.bookCharacterCrispimRole));
  expect(html).toContain('class="signature-swash"');
});

test('wraps a piece in a dashed cut line', () => {
  expect(cutFrameHtml('<div>card</div>')).toBe('<div class="cut-frame"><div>card</div></div>');
});
