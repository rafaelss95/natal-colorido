import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipsePoints, scallopsAlong, star } from '#drawing/kit/path.ts';
import { character } from '#drawing/parts/character.ts';
import { bell, candyCane } from '#drawing/parts/decorations.ts';
import { holly } from '#drawing/parts/holly.ts';
import { sparkleStar } from '#drawing/parts/sky.ts';
import {
  bonusFrame,
  BONUS_PAGE_HEIGHT_IN_PIXELS,
  BONUS_PAGE_WIDTH_IN_PIXELS,
} from '#drawing/scenes/bonus-frame.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const sparkles = [
  [80, 360],
  [640, 360],
  [90, 720],
  [630, 720],
  [360, 760],
] as const;

export function drawBonusCertificate(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(BONUS_PAGE_WIDTH_IN_PIXELS, BONUS_PAGE_HEIGHT_IN_PIXELS);
  bonusFrame(drawing);
  for (const side of [-1, 1] as const) {
    candyCane(drawing, { bottom: 300, isFlipped: side > 0, left: 360 + side * 300, top: 80 });
  }
  drawing.group({ left: 360, scale: 0.92, top: 190 }, () => {
    drawMedal(drawing);
  });
  drawing.line('M140 600L580 600', { colorWidth: 4, lineWidth: 3.5 });
  for (const hollyX of [110, 610] as const) {
    holly(drawing, { angle: 0, centerX: hollyX, centerY: 450, size: 0.8 });
  }
  drawing.line('M110 840L320 840M400 840L610 840', { colorWidth: 4, lineWidth: 3.5 });
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 15 });
  }
  character(drawing, sprites(SpriteName.CRISPIM_08), { baseY: 812, centerX: 610, height: 150 });
  bell(drawing, { angle: -15, centerX: 150, centerY: 770, size: 0.5 });
  return drawing;
}

function drawMedal(drawing: Drawing): void {
  for (const side of [-1, 1] as const) {
    drawing.shape(
      svgPath`M${side * 20} 40L${side * 60} 150L${side * 30} 130L${side * 10} 160L${side * -10} 50Z`,
      {
        colorWidth: 6,
        fill: Color.RED,
        lineWidth: 5,
        shades: [
          { fill: Color.RED_SHADE, path: svgPath`M0 40L${side * 70} 40L${side * 70} 170L0 170Z` },
        ],
      },
    );
  }
  const rosette = ellipsePoints({ centerX: 0, centerY: 0, count: 16, radiusX: 90, radiusY: 90 });
  drawing.shape(scallopsAlong(rosette, 14), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: circle(10, 10, 92) }],
  });
  drawing.shape(circle(0, 0, 66), { colorWidth: 6, fill: Color.GOLD_LIGHT, lineWidth: 5 });
  drawing.shape(star(0, 0, 44, 19), {
    colorWidth: 6,
    fill: Color.GOLD,
    lineWidth: 5,
    shades: [{ fill: Color.GOLD_SHADE, path: star(5, 5, 44, 19) }],
  });
}
