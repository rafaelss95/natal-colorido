import { expect, test } from 'vitest';
import { enrichedLayers, enrichedPage } from '#drawing/kit/enriched-page';

const hiddenArea = 'M10 10L20 10L20 20Z';
const originalText =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 450"><path d="M0 0L5 5"/></svg>';
const original = { color: originalText, line: originalText } as const;
const nestedOriginal =
  '<svg x="0.00" y="0.00" width="720.00" height="900.00" viewBox="0 0 360 450"><path d="M0 0L5 5"/></svg>';

test('the two layers name their sprites apart so both can share one page', () => {
  const { behind, front } = enrichedLayers();
  expect(behind.nextSpriteIdentifier()).not.toBe(front.nextSpriteIdentifier());
});

test('a hidden area clips that part of the original out of both versions', () => {
  const { behind, front } = enrichedLayers();
  const page = enrichedPage({ behind, front, hiddenArea, original });
  for (const text of [page.color, page.line]) {
    expect(text).toContain(
      `<clipPath id="hidden-area"><path clip-rule="evenodd" d="M0 0H720V900H0Z${hiddenArea}"/></clipPath>`,
    );
    expect(text).toContain(`<g clip-path="url(#hidden-area)">${nestedOriginal}</g>`);
  }
});

test('without a hidden area the original is nested whole and the file ends with one newline', () => {
  const { behind, front } = enrichedLayers();
  const page = enrichedPage({ behind, front, hiddenArea: null, original });
  expect(page.line).not.toContain('hidden-area');
  expect(page.line).toContain(nestedOriginal);
  expect(page.line.endsWith('</svg>\n')).toBe(true);
  expect(page.color.endsWith('</svg>\n')).toBe(true);
});
