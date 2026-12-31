import { expect, test } from 'vitest';
import { enrichedLayers, enrichedPage } from '#drawing/kit/enriched-page';

const HIDDEN_AREA = 'M10 10L20 10L20 20Z';
const ORIGINAL_TEXT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 450"><path d="M0 0L5 5"/></svg>';
const original = { color: ORIGINAL_TEXT, line: ORIGINAL_TEXT } as const;
const PAINTED_TEXT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 450"><path d="M0 0L9 9" fill="#ff0000"/><path d="M1 1L2 2" fill="#000000"/></svg>';
const recolor = {
  areas: [{ fill: '#ffffff', path: 'M0 0H10V10H0Z' }],
  ink: /<path d="[^"]*" fill="#000000"\/>/gu,
  inkArea: 'M0 0H12V12H0Z',
} as const;
const NESTED_ORIGINAL =
  '<svg x="0.00" y="0.00" width="720.00" height="900.00" viewBox="0 0 360 450"><path d="M0 0L5 5"/></svg>';

function clipPathAttributes(text: string): ReadonlyArray<string | undefined> {
  return Array.from(
    text.matchAll(/<clipPath (?<attributes>[^>]*)>/gu),
    ({ groups }) => groups?.attributes,
  );
}

test('the two layers name their sprites apart so both can share one page', () => {
  const { behind, front } = enrichedLayers();
  expect(behind.nextSpriteIdentifier()).not.toBe(front.nextSpriteIdentifier());
});

test('a hidden area clips that part of the original out of both versions', () => {
  const { behind, front } = enrichedLayers();
  const page = enrichedPage({ behind, front, hiddenArea: HIDDEN_AREA, original, recolor: null });
  for (const text of [page.color, page.line]) {
    expect(text).toContain(
      `<path clip-rule="evenodd" d="M0 0H720V900H0Z${HIDDEN_AREA}"/></clipPath>`,
    );
    expect(text).toContain(`<g clip-path="url(#hidden-area)">${NESTED_ORIGINAL}</g>`);
    expect(clipPathAttributes(text)).toStrictEqual(['id="hidden-area"']);
  }
});

test('without a hidden area the original is nested whole and the file ends with one newline', () => {
  const { behind, front } = enrichedLayers();
  const page = enrichedPage({ behind, front, hiddenArea: null, original, recolor: null });
  expect(page.line).not.toContain('hidden-area');
  expect(page.line).toContain(NESTED_ORIGINAL);
  expect(page.line.endsWith('</svg>\n')).toBe(true);
  expect(page.color.endsWith('</svg>\n')).toBe(true);
});

test('a recolor paints over the colored original and draws its ink again on top', () => {
  const { behind, front } = enrichedLayers();
  const painted = { color: PAINTED_TEXT, line: ORIGINAL_TEXT } as const;
  const page = enrichedPage({ behind, front, hiddenArea: null, original: painted, recolor });
  const ink =
    '<svg x="0.00" y="0.00" width="720.00" height="900.00" viewBox="0 0 360 450"><path d="M1 1L2 2" fill="#000000"/></svg>';
  expect(page.color).toContain(
    `<path d="M0 0H12V12H0Z"/></clipPath></defs><path d="M0 0H10V10H0Z" fill="#ffffff"/><g clip-path="url(#recolor-ink)">${ink}</g>`,
  );
  expect(clipPathAttributes(page.color)).toStrictEqual(['id="recolor-ink"']);
  expect(page.line).not.toContain('recolor-ink');
  expect(page.line).toContain(NESTED_ORIGINAL);
});
