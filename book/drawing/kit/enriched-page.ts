import type { PageText } from '#drawing/kit/save-drawing';
import { Color } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { formatFixed } from '#drawing/kit/number-format';
import { renderBody } from '#drawing/kit/render';
import { Version } from '#drawing/kit/version';

const PAGE_WIDTH_IN_PIXELS = 720;
const PAGE_HEIGHT_IN_PIXELS = 900;
const PLACEMENT_DIGIT_COUNT = 2;
const VIEW_BOX_DIMENSIONS_START = 2;
const CENTERING_HALVES = 2;
const BEHIND_PREFIX = 'b';
const FRONT_PREFIX = 'f';
const BEHIND_SPRITE_PREFIX = 'behind-sprite';
const FRONT_SPRITE_PREFIX = 'front-sprite';
const HIDDEN_AREA_IDENTIFIER = 'hidden-area';
const viewBoxPattern = /viewBox="(?<values>[^"]+)"/u;
const originalBackgrounds = [
  /<rect x="0" y="0" width="[^"]+" height="[^"]+" fill="#ffffff" stroke="none"\/>/su,
  /<path d="M0,0C[^"]*" fill="#fff4e0"\/>/su,
] as const;

export function enrichedLayers(): EnrichedLayers {
  return {
    behind: new Drawing(PAGE_WIDTH_IN_PIXELS, PAGE_HEIGHT_IN_PIXELS, BEHIND_SPRITE_PREFIX),
    front: new Drawing(PAGE_WIDTH_IN_PIXELS, PAGE_HEIGHT_IN_PIXELS, FRONT_SPRITE_PREFIX),
  };
}

export function enrichedPage(parts: EnrichedPageParts): PageText {
  return { color: composeVersion(parts, Version.COLOR), line: composeVersion(parts, Version.LINE) };
}

function composeVersion(
  { behind, front, hiddenArea, original }: EnrichedPageParts,
  version: Version,
): string {
  const background = version === Version.COLOR ? Color.CREAM : Color.WHITE;
  const originalText = version === Version.COLOR ? original.color : original.line;
  const size = `width="${String(PAGE_WIDTH_IN_PIXELS)}" height="${String(PAGE_HEIGHT_IN_PIXELS)}"`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${String(PAGE_WIDTH_IN_PIXELS)} ${String(PAGE_HEIGHT_IN_PIXELS)}">`,
    `<rect ${size} fill="${background}"/>`,
    renderBody(behind, version, BEHIND_PREFIX),
    withoutHiddenArea(nestedOriginal(originalText), hiddenArea),
    renderBody(front, version, FRONT_PREFIX),
    '</svg>\n',
  ].join('');
}

function nestedOriginal(text: string): string {
  const viewBox = viewBoxPattern.exec(text)?.groups?.values ?? '';
  const [viewWidth = 1, viewHeight = 1] = viewBox
    .trim()
    .split(/\s+/u)
    .map(Number)
    .slice(VIEW_BOX_DIMENSIONS_START);
  const start = text.indexOf('>', text.indexOf('<svg')) + 1;
  let inner = text.slice(start, text.lastIndexOf('</svg>'));
  for (const pattern of originalBackgrounds) {
    inner = inner.replace(pattern, '');
  }
  const scale = Math.min(PAGE_WIDTH_IN_PIXELS / viewWidth, PAGE_HEIGHT_IN_PIXELS / viewHeight);
  const width = viewWidth * scale;
  const height = viewHeight * scale;
  const placement = [
    `x="${formatFixed((PAGE_WIDTH_IN_PIXELS - width) / CENTERING_HALVES, PLACEMENT_DIGIT_COUNT)}"`,
    `y="${formatFixed((PAGE_HEIGHT_IN_PIXELS - height) / CENTERING_HALVES, PLACEMENT_DIGIT_COUNT)}"`,
    `width="${formatFixed(width, PLACEMENT_DIGIT_COUNT)}"`,
    `height="${formatFixed(height, PLACEMENT_DIGIT_COUNT)}"`,
  ];
  return `<svg ${placement.join(' ')} viewBox="${viewBox}">${inner}</svg>`;
}

function withoutHiddenArea(nested: string, hiddenArea: string | null): string {
  if (hiddenArea == null) {
    return nested;
  }
  const page = `M0 0H${String(PAGE_WIDTH_IN_PIXELS)}V${String(PAGE_HEIGHT_IN_PIXELS)}H0Z`;
  const clip = `<clipPath id="${HIDDEN_AREA_IDENTIFIER}"><path clip-rule="evenodd" d="${page}${hiddenArea}"/></clipPath>`;
  return `<defs>${clip}</defs><g clip-path="url(#${HIDDEN_AREA_IDENTIFIER})">${nested}</g>`;
}

export type EnrichedLayers = { behind: Drawing; front: Drawing };

export type EnrichedPageParts = {
  behind: Drawing;
  front: Drawing;
  hiddenArea: string | null;
  original: PageText;
};
