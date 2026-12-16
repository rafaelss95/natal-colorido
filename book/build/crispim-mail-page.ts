import { escapeHtml } from '#build/html-text';
import { logoHtml } from '#build/logo';
import { bookCopy } from '#source/copy';

const nameLabels = [bookCopy.text.crispimMailTo, bookCopy.text.crispimMailFrom] as const;
const SIGNATURE_SWASH_SVG =
  '<svg class="signature-swash" viewBox="0 0 160 20" xmlns="http://www.w3.org/2000/svg"><path d="M6 14 C 40 4, 70 20, 104 10 S 148 4, 154 8"/></svg>';
export const WRITING_BLANK_HTML = '<span class="writing-blank"></span>';

export function cutFrameHtml(content: string): string {
  return `<div class="cut-frame">${content}</div>`;
}

export function kitPageHtml({ content, title }: KitPage, number: number): string {
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const footer = `<div class="page-footer"><p class="page-meta"><span class="footer-brand">${bookNameHtml}</span></p><p class="page-title">${escapeHtml(title)}</p><span class="page-number">${String(number)}</span></div>`;
  return `<section class="sheet kit-page"><div class="kit-page-content">${content}</div>${footer}</section>`;
}

export function nameLinesHtml(): string {
  const lines = nameLabels.map(
    (label) =>
      `<p class="name-line"><span class="name-label">${escapeHtml(label)}</span><span class="name-blank"></span></p>`,
  );
  return `<div class="name-lines">${lines.join('')}</div>`;
}

export function pageGroups<T>(
  items: ReadonlyArray<T>,
  pageSize: number,
): ReadonlyArray<ReadonlyArray<T>> {
  const groups: T[][] = [];
  for (let start = 0; start < items.length; start += pageSize) {
    groups.push(items.slice(start, start + pageSize));
  }
  return groups;
}

export function promptHtml(label: string, extraLineCount: number): string {
  return `<div class="prompt"><p class="prompt-first"><span class="prompt-label">${escapeHtml(label)}</span>${WRITING_BLANK_HTML}</p>${writingLinesHtml(extraLineCount)}</div>`;
}

export function signatureHtml(): string {
  const crispimNameHtml = escapeHtml(bookCopy.text.bookCharacterCrispimName);
  const crispimRoleHtml = escapeHtml(bookCopy.text.bookCharacterCrispimRole);
  return `<div class="signature"><p class="signature-name">${crispimNameHtml}</p>${SIGNATURE_SWASH_SVG}<p class="signature-role">${crispimRoleHtml}</p></div>`;
}

export function writingLinesHtml(lineCount: number): string {
  return '<span class="writing-line"></span>'.repeat(lineCount);
}

export type KitPage = { content: string; title: string };
