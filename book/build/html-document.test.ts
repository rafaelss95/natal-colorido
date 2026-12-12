import { expect, test } from 'vitest';
import { htmlDocument, styleSheet } from '#build/html-document.ts';

const FONT_COUNT = 2;

test('embeds both book fonts before the page styles and escapes the title', () => {
  const html = htmlDocument({
    body: '<p>A4</p>',
    styles: ['.page { color: red; }'],
    title: 'Cards & tags',
  });
  expect(html).toMatch(/^<!doctype html><html lang="pt-BR">/u);
  expect(html).toContain('<title>Cards &amp; tags</title>');
  expect(html).toContain('<body><p>A4</p></body>');
  expect(html.match(/@font-face/gu)).toHaveLength(FONT_COUNT);
  expect(html.indexOf('font-family: Geist')).toBeLessThan(html.indexOf('.page { color: red; }'));
});

test('reads a style sheet that sits next to the build modules', () => {
  expect(styleSheet('book.css')).toContain('size: A4 portrait;');
});
