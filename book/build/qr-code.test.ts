import { expect, test } from 'vitest';
import { qrCodeSvg } from '#build/qr-code';
import { GAME_PATH, NUMBERED_BOOK_PATH } from '#source/game-drawings';

test('draws a version four code for the game link with one path', () => {
  const svg = qrCodeSvg(`https://natalcolorido.com.br${GAME_PATH}`);
  expect(svg).toContain('viewBox="0 0 33 33"');
  expect(svg.match(/<path /gu)).toHaveLength(1);
  expect(svg).toMatch(/^<svg aria-hidden="true" class="qr-code"/u);
});

test('grows to version five for the longer numbered book link', () => {
  const svg = qrCodeSvg(`https://natalcolorido.com.br${NUMBERED_BOOK_PATH}`);
  expect(svg).toContain('viewBox="0 0 37 37"');
});
