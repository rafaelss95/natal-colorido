import type { Drawing } from '#drawing/kit/drawing';
import type { Sprite } from '#drawing/sprites/sprite';
import { formatFixed } from '#drawing/kit/number-format';

const POSITION_DIGIT_COUNT = 2;
const SCALE_DIGIT_COUNT = 5;
const IDENTIFIER_PLACEHOLDER = '{id}';

export function character(drawing: Drawing, sprite: Sprite, placement: CharacterPlacement): void {
  const { baseY, centerX, height } = placement;
  const { bounds } = sprite;
  const scale = height / bounds.height;
  const identifier = drawing.nextSpriteIdentifier();
  const translateY = formatFixed(
    baseY - (bounds.top + bounds.height) * scale,
    POSITION_DIGIT_COUNT,
  );
  const transform =
    placement.isFlipped === true
      ? `translate(${formatFixed(centerX + (bounds.width * scale) / 2 + bounds.left * scale, POSITION_DIGIT_COUNT)} ${translateY}) scale(${formatFixed(-scale, SCALE_DIGIT_COUNT)} ${formatFixed(scale, SCALE_DIGIT_COUNT)})`
      : `translate(${formatFixed(centerX - (bounds.width * scale) / 2 - bounds.left * scale, POSITION_DIGIT_COUNT)} ${translateY}) scale(${formatFixed(scale, SCALE_DIGIT_COUNT)})`;
  const line = clipped(
    `<g transform="${transform}">${sprite.line.replaceAll(IDENTIFIER_PLACEHOLDER, `${identifier}l`)}</g>`,
    placement.clip,
    `${identifier}v`,
  );
  const color = clipped(
    `<g transform="${transform}">${sprite.color.replaceAll(IDENTIFIER_PLACEHOLDER, `${identifier}c`)}</g>`,
    placement.clip,
    `${identifier}v`,
  );
  drawing.raw(line, color);
}

function clipped(body: string, clip: string | undefined, identifier: string): string {
  if (clip == null) {
    return body;
  }
  return `<clipPath id="${identifier}"><path d="${clip}"/></clipPath><g clip-path="url(#${identifier})">${body}</g>`;
}

export type CharacterPlacement = {
  baseY: number;
  centerX: number;
  clip?: string;
  height: number;
  isFlipped?: boolean;
};
