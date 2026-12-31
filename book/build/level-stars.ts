import { copy } from '#source/copy';
import { DrawingLevel } from '#source/game-drawings';
import { starPath } from '#source/star-path';

const DETAILED_STAR_COUNT = 2;
const SIMPLE_STAR_COUNT = 1;
const STAR_CENTER_IN_PIXELS = 10;
const STAR_INNER_RADIUS_IN_PIXELS = 4.9;
const STAR_OUTER_RADIUS_IN_PIXELS = 10;
const STAR_VIEW_BOX_WIDTH_IN_PIXELS = 20;
const STAR_SVG = `<svg aria-hidden="true" class="level-star" data-part="level-star" viewBox="0 0 ${String(STAR_VIEW_BOX_WIDTH_IN_PIXELS)} ${String(STAR_VIEW_BOX_WIDTH_IN_PIXELS)}" xmlns="http://www.w3.org/2000/svg"><path d="${starPath(STAR_CENTER_IN_PIXELS, STAR_CENTER_IN_PIXELS, STAR_OUTER_RADIUS_IN_PIXELS, STAR_INNER_RADIUS_IN_PIXELS)}"/></svg>`;

export function levelName(level: DrawingLevel): string {
  switch (level) {
    case DrawingLevel.DETAILED:
      return copy.text.drawingLevelDetailed;
    case DrawingLevel.SIMPLE:
      return copy.text.drawingLevelSimple;
  }
}

export function levelStarsHtml(level: DrawingLevel, className: string): string {
  return `<span class="${className}" data-part="level-stars">${STAR_SVG.repeat(levelStarCount(level))}</span>`;
}

function levelStarCount(level: DrawingLevel): number {
  switch (level) {
    case DrawingLevel.DETAILED:
      return DETAILED_STAR_COUNT;
    case DrawingLevel.SIMPLE:
      return SIMPLE_STAR_COUNT;
  }
}
