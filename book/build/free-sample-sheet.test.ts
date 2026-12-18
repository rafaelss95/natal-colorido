import { expect, test } from 'vitest';
import { freeSampleSheet } from '#build/free-sample-sheet';
import { qrCodeSvg } from '#build/qr-code';
import { freeSampleAddress, freeSampleLink } from '#source/free-sample';

const sheet = freeSampleSheet('/art');

test('the free sheet shows the full address and links to it', () => {
  expect(freeSampleAddress).toBe('https://natalcolorido.com.br');
  expect(sheet).toContain(`>${freeSampleAddress}<`);
  expect(sheet).toContain(`href="${freeSampleLink}"`);
});

test('the QR code of the free sheet opens the same link', () => {
  expect(freeSampleLink.startsWith(`${freeSampleAddress}/`)).toBe(true);
  expect(sheet).toContain(qrCodeSvg(freeSampleLink));
});
