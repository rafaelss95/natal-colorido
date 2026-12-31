import { expect, test } from 'vitest';
import { crispimMailCoverSheet } from '#build/crispim-mail-cover';
import { escapeHtml } from '#build/html-text';
import { bookCopy } from '#source/copy';

const pages = [
  '<section class="sheet kit-page">letter</section>',
  '<section class="sheet kit-page"><path id="seal-arc"/><textPath href="#seal-arc"/></section>',
  '<section class="sheet kit-page">reply</section>',
] as const;

test('fans out the letter, the certificate, and the reply under the title', () => {
  const html = crispimMailCoverSheet(pages);
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailCoverTitleFirstLine));
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailCoverLead));
  const positions = Array.from(
    html.matchAll(/data-position="(?<position>\w+)"/gu),
    (match) => match.groups?.position,
  );
  expect(positions).toStrictEqual(['left', 'center', 'right']);
  expect(html.indexOf('letter')).toBeLessThan(html.indexOf('reply'));
});

test('renames the identifiers of a page so they stay unique in the book', () => {
  const html = crispimMailCoverSheet(pages);
  expect(html.match(/"#?cover-seal-arc"/gu)).toStrictEqual([
    '"cover-seal-arc"',
    '"#cover-seal-arc"',
  ]);
  expect(html).not.toMatch(/"#?seal-arc"/u);
});
