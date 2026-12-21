import { expect, test } from 'vitest';
import { freeSampleSheet } from '#build/free-sample-sheet';
import { qrCodeSvg } from '#build/qr-code';
import { PrintedSource, printedAddress, printedLink } from '#source/printed-link';

const link = printedLink(PrintedSource.FREE_SAMPLE);
const sheet = freeSampleSheet('/art');

test('the free sheet shows the full address and links to it', () => {
  expect(printedAddress).toBe('https://natalcolorido.com.br');
  expect(sheet).toContain(`>${printedAddress}<`);
  expect(sheet).toContain(`href="${link}"`);
});

test('the QR code of the free sheet opens the same link', () => {
  expect(link.startsWith(`${printedAddress}/`)).toBe(true);
  expect(sheet).toContain(qrCodeSvg(link));
});
