import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import type { PageText } from '#drawing/kit/save-drawing';
import { pageBackground } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { formatFixed } from '#drawing/kit/number-format';
import { renderBody } from '#drawing/kit/render';
import { Version } from '#drawing/kit/version';

const SPACE_PATTERN = /\s+/u;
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
const RECOLOR_INK_IDENTIFIER = 'recolor-ink';
const VIEW_BOX_PATTERN = /viewBox="(?<values>[^"]+)"/u;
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
  { behind, front, hiddenArea, original, recolor }: EnrichedPageParts,
  version: Version,
): string {
  const { originalText, recolored } = versionOriginal(original, recolor, version);
  const size = `width="${String(PAGE_WIDTH_IN_PIXELS)}" height="${String(PAGE_HEIGHT_IN_PIXELS)}"`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${String(PAGE_WIDTH_IN_PIXELS)} ${String(PAGE_HEIGHT_IN_PIXELS)}">`,
    `<rect ${size} fill="${pageBackground(version)}"/>`,
    renderBody(behind, version, BEHIND_PREFIX),
    withoutHiddenArea(`${nestedOriginal(originalText)}${recolored ?? ''}`, hiddenArea),
    renderBody(front, version, FRONT_PREFIX),
    '</svg>\n',
  ].join('');
}

function versionOriginal(
  original: PageText,
  recolor: OriginalRecolor | null,
  version: Version,
): VersionOriginal {
  switch (version) {
    case Version.COLOR:
      return {
        originalText: original.color,
        recolored: recoloredOriginal(original.color, recolor),
      };
    case Version.LINE:
      return { originalText: original.line, recolored: null };
  }
}

function nestedOriginal(text: string): string {
  const viewBox = VIEW_BOX_PATTERN.exec(text)?.groups?.values ?? '';
  const [viewWidth = 1, viewHeight = 1] = viewBox
    .trim()
    .split(SPACE_PATTERN)
    .slice(VIEW_BOX_DIMENSIONS_START)
    .map((side) => numberFrom(side));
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

function recoloredOriginal(original: string, recolor: OriginalRecolor | null): string | null {
  if (recolor == null) {
    return null;
  }
  const openTagEnd = original.indexOf('>', original.indexOf('<svg')) + 1;
  const inkElements = original.match(recolor.ink) ?? [];
  const ink = nestedOriginal(`${original.slice(0, openTagEnd)}${inkElements.join('')}</svg>`);
  const paints = recolor.areas.map(({ fill, path }) => `<path d="${path}" fill="${fill}"/>`);
  const clip = `<clipPath id="${RECOLOR_INK_IDENTIFIER}"><path d="${recolor.inkArea}"/></clipPath>`;
  return `<defs>${clip}</defs>${paints.join('')}<g clip-path="url(#${RECOLOR_INK_IDENTIFIER})">${ink}</g>`;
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
  recolor: OriginalRecolor | null;
};

type OriginalRecolor = { areas: ReadonlyArray<RecolorArea>; ink: RegExp; inkArea: string };

type RecolorArea = { fill: string; path: string };

type VersionOriginal = { originalText: string; recolored: string | null };
