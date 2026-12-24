import { expect, test } from 'vitest';
import { freeSampleSheet } from '#build/free-sample-sheet';
import { qrCodeSvg } from '#build/qr-code';
import { PrintedSource, printedLink } from '#source/printed-link';
import { PRODUCTION_URL } from '#source/site-address';

const LINK = printedLink(PrintedSource.FREE_SAMPLE);
const SHEET = freeSampleSheet('/art');

test('the free sheet shows the full address and links to it', () => {
  expect(PRODUCTION_URL).toBe('https://natalcolorido.com.br');
  expect(SHEET).toContain(`>${PRODUCTION_URL}<`);
  expect(SHEET).toContain(`href="${LINK}"`);
});

test('the QR code of the free sheet opens the same link', () => {
  expect(LINK.startsWith(`${PRODUCTION_URL}/`)).toBe(true);
  expect(SHEET).toContain(qrCodeSvg(LINK));
});
