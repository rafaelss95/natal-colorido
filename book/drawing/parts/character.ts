import type { Drawing } from '#drawing/kit/drawing.ts';
import type { Sprite } from '#drawing/sprites/sprite.ts';
import { formatFixed } from '#drawing/kit/number-format.ts';

const POSITION_DIGIT_COUNT = 2;
const SCALE_DIGIT_COUNT = 5;
const IDENTIFIER_PLACEHOLDER = '{id}';

export function character(drawing: Drawing, sprite: Sprite, placement: CharacterPlacement): void {
  const { baseY, centerX, height } = placement;
  const { bounds } = sprite;
  const scale = height / bounds.height;
  const identifier = `sp${String(drawing.nextSpriteNumber())}`;
  const translateY = formatFixed(
    baseY - (bounds.top + bounds.height) * scale,
    POSITION_DIGIT_COUNT,
  );
  const transform =
    placement.isFlipped === true
      ? `translate(${formatFixed(centerX + (bounds.width * scale) / 2 + bounds.left * scale, POSITION_DIGIT_COUNT)} ${translateY}) scale(${formatFixed(-scale, SCALE_DIGIT_COUNT)} ${formatFixed(scale, SCALE_DIGIT_COUNT)})`
      : `translate(${formatFixed(centerX - (bounds.width * scale) / 2 - bounds.left * scale, POSITION_DIGIT_COUNT)} ${translateY}) scale(${formatFixed(scale, SCALE_DIGIT_COUNT)})`;
  const line = `<g transform="${transform}">${sprite.line.replaceAll(IDENTIFIER_PLACEHOLDER, `${identifier}l`)}</g>`;
  const color = `<g transform="${transform}">${sprite.color.replaceAll(IDENTIFIER_PLACEHOLDER, `${identifier}c`)}</g>`;
  drawing.raw(line, color);
}

export type CharacterPlacement = {
  baseY: number;
  centerX: number;
  height: number;
  isFlipped?: boolean;
};
