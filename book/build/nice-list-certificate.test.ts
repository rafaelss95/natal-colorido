import { expect, test } from 'vitest';
import { escapeHtml } from '#build/html-text';
import {
  certificatePoses,
  niceListCertificatePages,
  sealOutlinePath,
} from '#build/nice-list-certificate';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy } from '#source/copy';

const SEAL_CENTER_IN_PIXELS = 100;
const SEAL_DEPTH_IN_PIXELS = 8;
const SEAL_POINT_COUNT = 160;
const SEAL_RADIUS_IN_PIXELS = 92;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

function certificateContent(): string {
  const [page] = niceListCertificatePages(assets);
  return page?.content ?? '';
}

test('prints the certificate once, inside a dashed cut line', () => {
  const [page, ...otherPages] = niceListCertificatePages(assets);
  expect(otherPages).toHaveLength(0);
  expect(page?.title).toBe(bookCopy.text.crispimMailCertificatePageTitle);
  expect(page?.content).toMatch(/^<div class="cut-frame"><div class="certificate">/u);
});

test('puts the child on the nice list with a name line, a date, a seal, and the signature', () => {
  const content = certificateContent();
  for (const text of [
    bookCopy.text.crispimMailCertificateKicker,
    bookCopy.text.crispimMailCertificateTitle,
    bookCopy.text.crispimMailCertificateLead,
    bookCopy.text.crispimMailCertificateStatement,
    bookCopy.text.crispimMailCertificateReason,
    bookCopy.text.crispimMailCertificateDate,
    bookCopy.text.crispimMailCertificateSeal,
  ]) {
    expect(content).toContain(escapeHtml(text));
  }
  expect(content).toContain('class="certificate-name"');
  expect(content).toContain('class="certificate-seal"');
  expect(content).toContain('class="signature"');
});

test('stays apart from the artist certificate of the book', () => {
  const content = certificateContent();
  for (const text of [
    bookCopy.text.bookCertificateTitleFirstLine,
    bookCopy.text.bookCertificateTitleSecondLine,
    bookCopy.text.bookCertificateDedication,
    bookCopy.text.bookCertificateReasonFirstLine,
  ]) {
    expect(content).not.toContain(escapeHtml(text));
  }
  expect(content).not.toContain('bonus-certificate');
});

test('shows Crispim between Rubi and Algodao in color', () => {
  const content = certificateContent();
  expect(certificatePoses).toEqual([
    SpriteName.RUBI_LEAPING,
    SpriteName.CRISPIM_RINGING_BELL,
    SpriteName.ALGODAO_STAR,
  ]);
  for (const name of certificatePoses) {
    expect(content).toContain(`src="file:///work/poses/${name}.svg"`);
  }
});

test('draws a scalloped seal that closes on itself inside its frame', () => {
  const path = sealOutlinePath();
  const points = Array.from(path.matchAll(/(?<column>-?[\d.]+) (?<row>-?[\d.]+)/gu), (match) => ({
    column: Number(match.groups?.column),
    row: Number(match.groups?.row),
  }));
  expect(path).toMatch(/^M100\.0 8\.0 L/u);
  expect(path.endsWith(' Z')).toBe(true);
  expect(points).toHaveLength(SEAL_POINT_COUNT);
  const radii = points.map(({ column, row }) =>
    Math.hypot(column - SEAL_CENTER_IN_PIXELS, row - SEAL_CENTER_IN_PIXELS),
  );
  expect(Math.max(...radii)).toBeCloseTo(SEAL_RADIUS_IN_PIXELS, 0);
  expect(Math.min(...radii)).toBeCloseTo(SEAL_RADIUS_IN_PIXELS - SEAL_DEPTH_IN_PIXELS, 0);
});
