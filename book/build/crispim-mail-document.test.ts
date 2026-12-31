import { expect, test } from 'vitest';
import { assets } from '#build/crispim-mail-assets-fixture';
import {
  crispimMailColorPoses,
  crispimMailDocument,
  giftCardDocument,
} from '#build/crispim-mail-document';
import { replyPoses } from '#build/crispim-reply';
import { giftCardPoses } from '#build/gift-card';
import { escapeHtml } from '#build/html-text';
import { certificatePoses } from '#build/nice-list-certificate';
import { bookCopy } from '#source/copy';

const COVER_CARD_COUNT = 3;
const FIRST_NUMBERED_PAGE_NUMBER = 3;
const KIT_PAGE_COUNT = 12;
const COVER_END_PATTERN = /(?<=<\/section>)(?=<section [^>]*data-part="kit-intro">)/u;
const pageTitles = [
  bookCopy.text.crispimMailLetterPageTitle,
  bookCopy.text.crispimMailReplyPageTitle,
  bookCopy.text.crispimMailCertificatePageTitle,
  bookCopy.text.crispimMailTagsPageTitle,
  bookCopy.text.crispimMailTagsPageTitle,
  bookCopy.text.crispimMailColoringPageTitle,
  bookCopy.text.crispimMailColoringPageTitle,
  bookCopy.text.crispimMailColoringPageTitle,
  bookCopy.text.crispimMailColoringPageTitle,
  bookCopy.text.crispimMailGiftCardPageTitle,
] as const;
const WORKSHOP_POSE = 'kneeling-with-gift';

test('prints the cover, the intro and then the numbered pieces, with the gift card last', () => {
  const [cover = '', html = ''] = crispimMailDocument(assets).split(COVER_END_PATTERN);
  const crispimMailNameHtml = escapeHtml(bookCopy.text.crispimMailName);
  expect(cover).toContain(`<title>${crispimMailNameHtml}</title>`);
  expect(cover).toContain('data-part="kit-cover"');
  expect(cover.match(/data-part="kit-page"/gu)).toHaveLength(COVER_CARD_COUNT);
  expect(html.match(/<section /gu)).toHaveLength(KIT_PAGE_COUNT - 1);
  const pageNumbers = Array.from(
    html.matchAll(/data-part="page-number">(?<number>\d+)<\/span>/gu),
    (match) => Number(match.groups?.number),
  );
  expect(pageNumbers).toStrictEqual(
    pageTitles.map((_title, index) => index + FIRST_NUMBERED_PAGE_NUMBER),
  );
  const titles = Array.from(
    html.matchAll(/data-part="page-title">(?<title>[^<]+)<\/p>/gu),
    (match) => match.groups?.title,
  );
  expect(titles).toStrictEqual(pageTitles.map((title) => escapeHtml(title)));
  expect(cover).toContain('[data-portrait="teddy"]');
});

test('draws the characters only from the poses the owner approved', () => {
  const html = crispimMailDocument(assets);
  expect(html).not.toContain(`${WORKSHOP_POSE}.svg`);
});

test('renders the card alone for the message image', () => {
  const html = giftCardDocument(assets);
  expect(html).toMatch(/<body><div [^>]*data-part="gift-card">/u);
  expect(html).not.toContain('<section');
});

test('prepares each colored pose once, including those of the reply and the certificate', () => {
  expect(new Set(crispimMailColorPoses).size).toBe(crispimMailColorPoses.length);
  expect(crispimMailColorPoses).toStrictEqual(
    expect.arrayContaining([giftCardPoses, certificatePoses, replyPoses].flat()),
  );
});
