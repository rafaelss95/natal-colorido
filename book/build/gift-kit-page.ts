import { escapeHtml } from '#build/html-text.ts';
import { logoHtml } from '#build/logo.ts';
import { bookCopy } from '#source/copy.ts';

const nameLabels = [bookCopy.text.giftKitTo, bookCopy.text.giftKitFrom] as const;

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

export type KitPage = { content: string; title: string };
