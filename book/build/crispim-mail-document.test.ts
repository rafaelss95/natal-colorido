import { expect, test } from 'vitest';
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
const coverEndPattern = /(?<=<\/section>)(?=<section class="sheet text-sheet">)/u;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;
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
const rejectedPoses = [
  'crispim-01',
  'crispim-03',
  'crispim-04',
  'crispim-05',
  'crispim-06',
  'rubi-08',
] as const;

test('prints the cover, the intro and then the numbered pieces, with the gift card last', () => {
  const [cover = '', html = ''] = crispimMailDocument(assets).split(coverEndPattern);
  const crispimMailNameHtml = escapeHtml(bookCopy.text.crispimMailName);
  expect(cover).toContain(`<title>${crispimMailNameHtml}</title>`);
  expect(cover).toContain('<section class="sheet cover">');
  expect(cover.match(/<section class="sheet kit-page">/gu)).toHaveLength(COVER_CARD_COUNT);
  expect(html.match(/<section class="sheet/gu)).toHaveLength(KIT_PAGE_COUNT - 1);
  const pageNumbers = Array.from(
    html.matchAll(/<span class="page-number">(?<number>\d+)<\/span>/gu),
    (match) => Number(match.groups?.number),
  );
  expect(pageNumbers).toEqual(
    pageTitles.map((_title, index) => index + FIRST_NUMBERED_PAGE_NUMBER),
  );
  const titles = Array.from(
    html.matchAll(/<p class="page-title">(?<title>[^<]+)<\/p>/gu),
    (match) => match.groups?.title,
  );
  expect(titles).toEqual(pageTitles.map((title) => escapeHtml(title)));
  expect(cover).toContain('.cast-portrait[data-portrait="teddy"] img');
});

test('draws the characters only from the poses the owner approved', () => {
  const html = crispimMailDocument(assets);
  for (const pose of rejectedPoses) {
    expect(html).not.toContain(`/${pose}.svg`);
  }
});

test('renders the card alone for the message image', () => {
  const html = giftCardDocument(assets);
  expect(html).toContain('<body><div class="gift-card">');
  expect(html).not.toContain('class="sheet');
});

test('prepares each colored pose once, including those of the reply and the certificate', () => {
  expect(new Set(crispimMailColorPoses).size).toBe(crispimMailColorPoses.length);
  expect(crispimMailColorPoses).toEqual(
    expect.arrayContaining([giftCardPoses, certificatePoses, replyPoses].flat()),
  );
});
