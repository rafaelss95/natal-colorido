import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import {
  circle,
  ellipsePoints,
  fixed,
  roundedPolygon,
  scallopsAlong,
  star,
} from '#drawing/kit/path.ts';
import { fox } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { holly } from '#drawing/parts/holly.ts';
import { ground, lampPost, pine } from '#drawing/parts/landscape.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { moon, snowflake, sparkleStar } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum CabinColor {
  LOG = '#9a6334',
  LOG_SHADE = '#774a24',
  PATH = '#e9eef4',
  SMOKE = '#e3e8ee',
}

const sparkles = [
  [260, 60],
  [360, 150],
  [500, 70],
  [640, 120],
  [220, 250],
  [600, 260],
  [40, 300],
  [440, 280],
] as const;
const pines = [
  { baseY: 600, centerX: 50, height: 300, width: 140 },
  { baseY: 600, centerX: 680, height: 320, width: 150 },
  { baseY: 580, centerX: 600, height: 200, width: 90 },
] as const;
const snowflakes = [
  [200, 860],
  [460, 880],
  [690, 860],
] as const;

export function drawCabinNight(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 560L-10 560Z', {
    fill: Color.NIGHT,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  moon(drawing, { centerX: 120, centerY: 110, radius: 54 });
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 13 });
  }
  drawing.group({ left: 560, rotation: -25, top: 180 }, () => {
    drawing.shape(star(0, 0, 30, 13), { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 });
    drawing.line('M-40 6L-180 30M-40 -6L-160 -10', {
      color: Color.GOLD_LIGHT,
      colorWidth: 6,
      lineWidth: 4.5,
    });
  });
  for (const tree of pines) {
    pine(drawing, tree);
  }
  ground(drawing, 600);
  drawCabin(drawing, { baseY: 760, height: 240, left: 180, width: 340 });
  drawing.shape('M340 760C330 820 300 870 280 910L420 910C400 870 380 820 380 760Z', {
    colorWidth: 5,
    fill: CabinColor.PATH,
    lineWidth: 4.5,
  });
  lampPost(drawing, { baseY: 800, centerX: 600, height: 180 });
  fox(drawing, { baseY: 880, centerX: 110, size: 0.45 });
  character(drawing, sprites(SpriteName.ALGODAO_05), { baseY: 890, centerX: 535, height: 155 });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  return drawing;
}

function drawCabin(drawing: Drawing, frame: CabinFrame): void {
  const { baseY, height, left, width } = frame;
  for (let row = 0; row < Math.floor(height / 40); row += 1) {
    const logY = baseY - (row + 1) * 40;
    drawing.shape(rectangle({ height: 40, left: left - 10, top: logY, width: width + 20 }, 0.45), {
      colorWidth: 6,
      fill: CabinColor.LOG,
      lineWidth: 5,
      shades: [
        {
          fill: CabinColor.LOG_SHADE,
          path: svgPath`M${left - 20} ${logY + 24}L${left + width + 20} ${logY + 24}L${left + width + 20} ${logY + 44}L${left - 20} ${logY + 44}Z`,
        },
      ],
    });
    for (const endX of [left - 2, left + width + 2]) {
      drawing.shape(circle(endX, logY + 20, 14), {
        colorWidth: 5,
        fill: Color.TAN,
        lineWidth: 4.5,
      });
    }
  }
  drawCabinRoof(drawing, frame);
  const door = {
    height: height * 0.62,
    left: left + width * 0.38,
    top: baseY - height * 0.62,
    width: width * 0.24,
  };
  drawing.shape(rectangle(door, 0.05), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(door) }],
  });
  holly(drawing, { centerX: left + width * 0.5, centerY: baseY - height * 0.48, size: 0.5 });
  drawCabinWindows(drawing, frame);
}

function drawCabinWindows(drawing: Drawing, { baseY, height, left, width }: CabinFrame): void {
  for (const windowLeft of [left + width * 0.08, left + width * 0.72]) {
    const size = width * 0.2;
    const windowTop = baseY - height * 0.75;
    const pane = { height: size, left: windowLeft, top: windowTop, width: size };
    drawing.shape(rectangle(pane, 0.06), {
      colorWidth: 6,
      fill: Color.WARM_LIGHT,
      lineWidth: 5,
      shades: [{ fill: Color.GOLD_LIGHT, path: rightShade(pane, 0.3) }],
    });
    drawing.line(
      `M${fixed(windowLeft + size / 2)} ${fixed(windowTop)}L${fixed(windowLeft + size / 2)} ${fixed(windowTop + size)}M${fixed(windowLeft)} ${fixed(windowTop + size / 2)}L${fixed(windowLeft + size)} ${fixed(windowTop + size / 2)}`,
      { colorWidth: 5, lineWidth: 4.5 },
    );
  }
}

function drawCabinRoof(drawing: Drawing, { baseY, height, left, width }: CabinFrame): void {
  const top = baseY - height;
  drawing.shape(
    rectangle(
      {
        height: width * 0.34,
        left: left + width * 0.68,
        top: top - width * 0.42,
        width: width * 0.16,
      },
      0.05,
    ),
    { colorWidth: 6, fill: Color.BRICK, lineWidth: 5 },
  );
  drawChimneySmoke(drawing, { baseY, height, left, width });
  drawing.shape(
    roundedPolygon(
      [
        [left - 40, top + 10],
        [left + width / 2, top - width * 0.42],
        [left + width + 40, top + 10],
      ],
      0.05,
    ),
    {
      fill: Color.GREEN,
      shades: [
        {
          fill: Color.GREEN_SHADE,
          path: svgPath`M${left + width / 2} ${top - width}L${left + width + 60} ${top - width}L${left + width + 60} ${top + 20}L${left + width / 2} ${top + 20}Z`,
        },
      ],
    },
  );
  drawing.shape(
    svgPath`M${left - 44} ${top + 12}L${left + width / 2} ${top - width * 0.44}L${left + width + 44} ${top + 12}C${left + width * 0.9} ${top + 4} ${left + width * 0.7} ${top - width * 0.1} ${left + width / 2} ${top - width * 0.3}C${left + width * 0.3} ${top - width * 0.1} ${left + width * 0.1} ${top + 4} ${left - 44} ${top + 12}Z`,
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
}

function drawChimneySmoke(drawing: Drawing, { baseY, height, left, width }: CabinFrame): void {
  const top = baseY - height;
  const puffs = [
    { centerX: left + width * 0.76, centerY: top - width * 0.52, radius: 18 },
    { centerX: left + width * 0.82, centerY: top - width * 0.64, radius: 24 },
    { centerX: left + width * 0.74, centerY: top - width * 0.78, radius: 28 },
  ];
  for (const { centerX, centerY, radius } of puffs) {
    const puff = ellipsePoints({
      centerX,
      centerY,
      count: 7,
      radiusX: radius,
      radiusY: radius * 0.8,
    });
    drawing.shape(scallopsAlong(puff, radius * 0.3), {
      colorWidth: 5,
      fill: CabinColor.SMOKE,
      lineWidth: 4.5,
    });
  }
}

type CabinFrame = { baseY: number; height: number; left: number; width: number };
