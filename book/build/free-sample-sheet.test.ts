import { expect, test } from 'vitest';
import { freeSampleSheet } from '#build/free-sample-sheet';
import { qrCodeSvg } from '#build/qr-code';
import { PrintedSource, PRINTED_ADDRESS, printedLink } from '#source/printed-link';

const LINK = printedLink(PrintedSource.FREE_SAMPLE);
const SHEET = freeSampleSheet('/art');

test('the free sheet shows the full address and links to it', () => {
  expect(PRINTED_ADDRESS).toBe('https://natalcolorido.com.br');
  expect(SHEET).toContain(`>${PRINTED_ADDRESS}<`);
  expect(SHEET).toContain(`href="${LINK}"`);
});

test('the QR code of the free sheet opens the same link', () => {
  expect(LINK.startsWith(`${PRINTED_ADDRESS}/`)).toBe(true);
  expect(SHEET).toContain(qrCodeSvg(LINK));
});
