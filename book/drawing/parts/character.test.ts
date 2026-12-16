import { expect, test } from 'vitest';
import { Drawing } from '#drawing/kit/drawing';
import { renderBody } from '#drawing/kit/render';
import { Version } from '#drawing/kit/version';
import { character } from '#drawing/parts/character';

const PAGE_SIZE_IN_PIXELS = 100;
const sprite = {
  bounds: { height: 50, left: 0, top: 0, width: 20 },
  color: '<path d="M0 0L20 50" fill="#ff0000"/>',
  line: '<path d="M0 0L20 50"/>',
} as const;
const placement = { baseY: 90, centerX: 40, height: 25 } as const;
const VISIBLE_AREA = 'M0 0H100V70H0Z';

test('a character without rotation is only moved and scaled', () => {
  const drawing = new Drawing(PAGE_SIZE_IN_PIXELS, PAGE_SIZE_IN_PIXELS);
  character(drawing, sprite, placement);
  expect(renderBody(drawing, Version.LINE, 'c')).toBe(
    `<g transform="translate(35.00 65.00) scale(0.50000)">${sprite.line}</g>`,
  );
});

test('a clipped character shows only the area inside its clip', () => {
  const drawing = new Drawing(PAGE_SIZE_IN_PIXELS, PAGE_SIZE_IN_PIXELS);
  character(drawing, sprite, { ...placement, clip: VISIBLE_AREA });
  expect(renderBody(drawing, Version.COLOR, 'c')).toBe(
    `<clipPath id="sp1v"><path d="${VISIBLE_AREA}"/></clipPath><g clip-path="url(#sp1v)"><g transform="translate(35.00 65.00) scale(0.50000)">${sprite.color}</g></g>`,
  );
});
