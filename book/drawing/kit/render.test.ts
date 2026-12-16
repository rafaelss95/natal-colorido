import { expect, test } from 'vitest';
import { Color } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { circle } from '#drawing/kit/path';
import { renderBody, renderDrawing } from '#drawing/kit/render';
import { Version } from '#drawing/kit/version';

const PAGE_SIZE_IN_PIXELS = 100;
const BALL_RADIUS_IN_PIXELS = 10;
const SHADE_OFFSET_IN_PIXELS = 2;
const BALL_PATH = 'M-10.0 0.0a10.0 10.0 0 1 0 20.0 0a10.0 10.0 0 1 0 -20.0 0Z';
const SHADE_PATH = 'M-8.0 2.0a10.0 10.0 0 1 0 20.0 0a10.0 10.0 0 1 0 -20.0 0Z';
const DOT_PATH = 'M3.0 5.0a2.0 2.0 0 1 0 4.0 0a2.0 2.0 0 1 0 -4.0 0Z';
const ROUND_ENDS = 'stroke-linecap="round" stroke-linejoin="round"';
const ROUND_JOINS = 'stroke-linejoin="round" stroke-linecap="round"';
const placement = { isFlipped: true, left: 10, rotation: 15, scale: 0.5, top: 20 } as const;

function sampleDrawing(): Drawing {
  const drawing = new Drawing(PAGE_SIZE_IN_PIXELS, PAGE_SIZE_IN_PIXELS);
  drawing.group(placement, () => {
    const shade = circle(SHADE_OFFSET_IN_PIXELS, SHADE_OFFSET_IN_PIXELS, BALL_RADIUS_IN_PIXELS);
    drawing.shape(circle(0, 0, BALL_RADIUS_IN_PIXELS), {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: shade }],
    });
  });
  drawing.line('M0 0L10 10', { color: Color.GOLD, colorWidth: 4, lineWidth: 3 });
  drawing.paint(DOT_PATH, { fill: Color.WHITE, opacity: '0.5' });
  drawing.tube('M0 0L20 0', { fill: Color.GREEN, innerWidth: 8 });
  drawing.shape('M0 0L5 5Z', {
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineStroke: null,
    stroke: null,
  });
  return drawing;
}

test('a group writes its placement as one transform', () => {
  expect(renderBody(sampleDrawing(), Version.COLOR, 'f')).toContain(
    '<g transform="translate(10.0 20.0) rotate(15.0) scale(-0.5000 0.5000)">',
  );
});

test('the color version paints shades clipped to their shape and scales strokes to the group', () => {
  expect(renderDrawing(sampleDrawing(), Version.COLOR)).toBe(
    [
      '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="300" viewBox="0 0 100 100">',
      `<defs><clipPath id="c1"><path d="${BALL_PATH}"/></clipPath></defs>`,
      '<rect width="100" height="100" fill="#fff4e0"/>',
      '<g transform="translate(10.0 20.0) rotate(15.0) scale(-0.5000 0.5000)">',
      `<path d="${BALL_PATH}" fill="#e3262d" fill-rule="evenodd"/>`,
      `<g clip-path="url(#c1)"><path d="${SHADE_PATH}" fill="#b5161e" fill-rule="evenodd"/></g>`,
      `<path d="${BALL_PATH}" fill="none" stroke="#141010" stroke-width="9.9" ${ROUND_JOINS}/>`,
      '</g>',
      `<path d="M0 0L10 10" fill="none" stroke="#f7c42a" stroke-width="4" ${ROUND_ENDS}/>`,
      `<path d="${DOT_PATH}" fill="#ffffff" opacity="0.5"/>`,
      `<path d="M0 0L20 0" fill="none" stroke="#141010" stroke-width="22" ${ROUND_ENDS}/>`,
      `<path d="M0 0L20 0" fill="none" stroke="#36a13c" stroke-width="8" ${ROUND_ENDS}/>`,
      '<path d="M0 0L5 5Z" fill="none" fill-rule="evenodd"/>',
      '</svg>\n',
    ].join(''),
  );
});

test('the line version leaves shapes white, drops shades and paint, and inks every line', () => {
  expect(renderDrawing(sampleDrawing(), Version.LINE)).toBe(
    [
      '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="300" viewBox="0 0 100 100">',
      '<rect width="100" height="100" fill="#ffffff"/>',
      '<g transform="translate(10.0 20.0) rotate(15.0) scale(-0.5000 0.5000)">',
      `<path d="${BALL_PATH}" fill="#ffffff" fill-rule="evenodd" stroke="#141010" stroke-width="8.49" ${ROUND_JOINS}/>`,
      '</g>',
      `<path d="M0 0L10 10" fill="none" stroke="#141010" stroke-width="3" ${ROUND_ENDS}/>`,
      `<path d="M0 0L20 0" fill="none" stroke="#141010" stroke-width="20" ${ROUND_ENDS}/>`,
      `<path d="M0 0L20 0" fill="none" stroke="#ffffff" stroke-width="8" ${ROUND_ENDS}/>`,
      '<path d="M0 0L5 5Z" fill="none" fill-rule="evenodd"/>',
      '</svg>\n',
    ].join(''),
  );
});

test('renderBody names clip paths with the given prefix so two bodies can share a page', () => {
  const body = renderBody(sampleDrawing(), Version.COLOR, 'b');
  expect(body).toContain('<clipPath id="b1">');
  expect(body).toContain('clip-path="url(#b1)"');
  expect(body.startsWith('<defs>')).toBe(true);
});
