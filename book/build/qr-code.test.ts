import { expect, test } from 'vitest';
import { qrCodeSvg } from '#build/qr-code.ts';

test('draws a version four code for the game link with one path', () => {
  const svg = qrCodeSvg('https://natalcolorido.com.br/jogo/ks58zsgarhndfkrw/');
  expect(svg).toContain('viewBox="0 0 33 33"');
  expect(svg.match(/<path /gu)).toHaveLength(1);
  expect(svg).toMatch(/^<svg aria-hidden="true" class="qr-code"/u);
});

test('grows to version five for the longer numbered book link', () => {
  const svg = qrCodeSvg('https://natalcolorido.com.br/jogo/ks58zsgarhndfkrw/pinte-por-numero.pdf');
  expect(svg).toContain('viewBox="0 0 37 37"');
});
