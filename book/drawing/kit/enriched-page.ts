import type { Drawing } from '#drawing/kit/drawing.ts';
import type { PageText } from '#drawing/kit/save-drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { formatFixed } from '#drawing/kit/number-format.ts';
import { renderBody } from '#drawing/kit/render.ts';
import { Version } from '#drawing/kit/version.ts';

const PAGE_WIDTH_IN_PIXELS = 720;
const PAGE_HEIGHT_IN_PIXELS = 900;
const PLACEMENT_DIGIT_COUNT = 2;
const VIEW_BOX_DIMENSIONS_START = 2;
const CENTERING_HALVES = 2;
const BEHIND_PREFIX = 'b';
const FRONT_PREFIX = 'f';
const viewBoxPattern = /viewBox="(?<values>[^"]+)"/u;
const originalBackgrounds = [
  /<rect x="0" y="0" width="[^"]+" height="[^"]+" fill="#ffffff" stroke="none"\/>/su,
  /<path d="M0,0C[^"]*" fill="#fff4e0"\/>/su,
] as const;

export function enrichedPage({ behind, front, original }: EnrichedPageParts): PageText {
  return {
    color: composeVersion({ behind, front, original: original.color, version: Version.COLOR }),
    line: composeVersion({ behind, front, original: original.line, version: Version.LINE }),
  };
}

function composeVersion({ behind, front, original, version }: VersionParts): string {
  const background = version === Version.COLOR ? Color.CREAM : Color.WHITE;
  const size = `width="${String(PAGE_WIDTH_IN_PIXELS)}" height="${String(PAGE_HEIGHT_IN_PIXELS)}"`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${String(PAGE_WIDTH_IN_PIXELS)} ${String(PAGE_HEIGHT_IN_PIXELS)}">`,
    `<rect ${size} fill="${background}"/>`,
    renderBody(behind, version, BEHIND_PREFIX),
    nestedOriginal(original),
    renderBody(front, version, FRONT_PREFIX),
    '</svg>',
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

export type EnrichedPageParts = { behind: Drawing; front: Drawing; original: PageText };

type VersionParts = { behind: Drawing; front: Drawing; original: string; version: Version };
