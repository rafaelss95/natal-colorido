import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { itemAt } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, star } from '#drawing/kit/path.ts';
import { bird } from '#drawing/parts/animals.ts';
import { lollipop } from '#drawing/parts/candy.ts';
import { bell, candle, candyCane } from '#drawing/parts/decorations.ts';
import { gift } from '#drawing/parts/gifts.ts';
import { gingerbread } from '#drawing/parts/gingerbread.ts';
import { holly } from '#drawing/parts/holly.ts';
import { lampPost, pine } from '#drawing/parts/landscape.ts';
import { OrnamentPattern, ornament } from '#drawing/parts/ornament.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { santaHat } from '#drawing/parts/santa-hat.ts';
import { rectangle } from '#drawing/parts/shapes.ts';
import { cloud, moon, snowflake, sparkleStar } from '#drawing/parts/sky.ts';
import { ball, drum, mug } from '#drawing/parts/toys.ts';
import {
  bonusFrame,
  BONUS_PAGE_HEIGHT_IN_PIXELS,
  BONUS_PAGE_WIDTH_IN_PIXELS,
} from '#drawing/scenes/bonus-frame.ts';

enum AdventIcon {
  BALL = 'ball',
  BELL = 'bell',
  BIG_STAR = 'big-star',
  BIRD = 'bird',
  CANDLE = 'candle',
  CANE = 'cane',
  CLOUD = 'cloud',
  COOKIE = 'cookie',
  DRUM = 'drum',
  GIFT = 'gift',
  HAT = 'hat',
  HEART = 'heart',
  HOLLY = 'holly',
  LAMP = 'lamp',
  LOLLIPOP = 'lollipop',
  MITTEN = 'mitten',
  MOON = 'moon',
  MUG = 'mug',
  ORNAMENT = 'ornament',
  SNOWFLAKE = 'snowflake',
  STAR = 'star',
  STOCKING = 'stocking',
  TEDDY = 'teddy',
  TREE = 'tree',
}

const COLUMN_COUNT = 4;
const DAY_COUNT = 24;
const GRID_LEFT_IN_PIXELS = 64;
const GRID_TOP_IN_PIXELS = 200;
const GRID_GAP_IN_PIXELS = 12;
const CELL_HEIGHT_IN_PIXELS = 118;
const CELL_WIDTH_IN_PIXELS =
  (BONUS_PAGE_WIDTH_IN_PIXELS - GRID_LEFT_IN_PIXELS * 2 - GRID_GAP_IN_PIXELS * (COLUMN_COUNT - 1)) /
  COLUMN_COUNT;
const icons = [
  AdventIcon.STAR,
  AdventIcon.TREE,
  AdventIcon.GIFT,
  AdventIcon.BELL,
  AdventIcon.ORNAMENT,
  AdventIcon.CANE,
  AdventIcon.SNOWFLAKE,
  AdventIcon.HOLLY,
  AdventIcon.HAT,
  AdventIcon.CANDLE,
  AdventIcon.MOON,
  AdventIcon.MUG,
  AdventIcon.BIRD,
  AdventIcon.BALL,
  AdventIcon.LOLLIPOP,
  AdventIcon.COOKIE,
  AdventIcon.STOCKING,
  AdventIcon.MITTEN,
  AdventIcon.DRUM,
  AdventIcon.LAMP,
  AdventIcon.HEART,
  AdventIcon.CLOUD,
  AdventIcon.TEDDY,
  AdventIcon.BIG_STAR,
] as const;
const iconPainters: Record<AdventIcon, IconPainter> = {
  [AdventIcon.BALL]: (drawing, { centerX, centerY }) => {
    ball(drawing, { centerX, centerY, fill: Color.PURPLE, radius: 34, shade: Color.PURPLE_SHADE });
  },
  [AdventIcon.BELL]: (drawing, { centerX, centerY }) => {
    bell(drawing, { centerX, centerY: centerY + 4, size: 0.42 });
  },
  [AdventIcon.BIG_STAR]: (drawing, { centerX, centerY }) => {
    drawing.shape(star(centerX, centerY, 40, 17), {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
    });
    sparkleStar(drawing, { centerX: centerX + 40, centerY: centerY - 34, size: 9 });
  },
  [AdventIcon.BIRD]: (drawing, { centerX, centerY }) => {
    bird(drawing, { centerX, centerY, fill: Color.RED, shade: Color.RED_SHADE, size: 0.62 });
  },
  [AdventIcon.CANDLE]: (drawing, { centerX, centerY }) => {
    candle(drawing, {
      baseY: centerY + 48,
      centerX,
      fill: Color.RED,
      height: 52,
      shade: Color.RED_SHADE,
      width: 24,
    });
  },
  [AdventIcon.CANE]: (drawing, { centerX, centerY }) => {
    candyCane(drawing, {
      bottom: centerY + 46,
      left: centerX - 10,
      thickness: 12,
      top: centerY - 44,
    });
  },
  [AdventIcon.CLOUD]: (drawing, { centerX, centerY }) => {
    cloud(drawing, { centerX, centerY, width: 90 });
  },
  [AdventIcon.COOKIE]: (drawing, { centerX, centerY }) => {
    gingerbread(drawing, { centerX, size: 0.48, top: centerY - 44 });
  },
  [AdventIcon.DRUM]: (drawing, { centerX, centerY }) => {
    drum(drawing, { baseY: centerY + 34, centerX, height: 44, width: 64 });
  },
  [AdventIcon.GIFT]: (drawing, { centerX, centerY }) => {
    gift(drawing, {
      fill: Color.RED,
      height: 58,
      left: centerX - 32,
      shade: Color.RED_SHADE,
      top: centerY - 26,
      width: 64,
    });
  },
  [AdventIcon.HAT]: (drawing, { centerX, centerY }) => {
    santaHat(drawing, { brimY: centerY + 24, centerX: centerX - 6, tilt: -8, width: 92 });
  },
  [AdventIcon.HEART]: (drawing, { centerX, centerY }) => {
    drawing.shape(
      svgPath`M${centerX} ${centerY + 30}C${centerX - 60} ${centerY - 4} ${centerX - 30} ${centerY - 50} ${centerX} ${centerY - 20}C${centerX + 30} ${centerY - 50} ${centerX + 60} ${centerY - 4} ${centerX} ${centerY + 30}Z`,
      { colorWidth: 6, fill: Color.RED, lineWidth: 5 },
    );
  },
  [AdventIcon.HOLLY]: (drawing, { centerX, centerY }) => {
    holly(drawing, { centerX, centerY, size: 0.9 });
  },
  [AdventIcon.LAMP]: (drawing, { centerX, centerY }) => {
    lampPost(drawing, { baseY: centerY + 50, centerX, height: 30 });
  },
  [AdventIcon.LOLLIPOP]: (drawing, { centerX, centerY }) => {
    lollipop(drawing, {
      centerX,
      centerY: centerY - 12,
      fill: Color.RED,
      radius: 28,
      shade: Color.WHITE,
      stickBottom: centerY + 50,
    });
  },
  [AdventIcon.MITTEN]: (drawing, { centerX, centerY }) => {
    drawing.group({ left: centerX - 10, scale: 0.48, top: centerY - 46 }, () => {
      drawing.shape(
        'M-40 30L-40 120C-40 160 -10 180 20 180C50 180 70 160 70 120L70 60C80 50 96 50 98 66C100 90 86 110 70 116L70 30Z',
        { fill: Color.BLUE },
      );
      drawing.shape(rectangle({ height: 40, left: -48, top: 0, width: 126 }, 0.4), {
        fill: Color.WHITE,
      });
    });
  },
  [AdventIcon.MOON]: (drawing, { centerX, centerY }) => {
    moon(drawing, { centerX, centerY, radius: 36 });
  },
  [AdventIcon.MUG]: (drawing, { centerX, centerY }) => {
    mug(drawing, {
      baseY: centerY + 42,
      centerX: centerX - 6,
      fill: Color.GREEN,
      shade: Color.GREEN_SHADE,
      size: 0.34,
    });
  },
  [AdventIcon.ORNAMENT]: (drawing, { centerX, centerY }) => {
    ornament(drawing, {
      centerX,
      centerY: centerY + 10,
      fill: Color.BLUE,
      pattern: OrnamentPattern.BAND,
      radius: 30,
      shade: Color.BLUE_SHADE,
    });
  },
  [AdventIcon.SNOWFLAKE]: (drawing, { centerX, centerY }) => {
    snowflake(drawing, { centerX, centerY, size: 36, strokeWidth: 6 });
  },
  [AdventIcon.STAR]: (drawing, { centerX, centerY }) => {
    drawing.shape(star(centerX, centerY, 34, 15), {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
    });
  },
  [AdventIcon.STOCKING]: (drawing, { centerX, centerY }) => {
    drawing.group({ left: centerX, scale: 0.27, top: centerY - 44 }, () => {
      drawing.shape(
        'M-60 30L-60 200C-60 230 -80 250 -100 262C-130 280 -120 320 -80 320L20 300C60 290 70 260 70 230L70 30Z',
        { fill: Color.RED },
      );
      drawing.shape(rectangle({ height: 50, left: -74, top: 0, width: 156 }, 0.3), {
        fill: Color.WHITE,
      });
    });
  },
  [AdventIcon.TEDDY]: (drawing, { centerX, centerY }) => {
    teddy(drawing, { baseY: centerY + 50, centerX, size: 0.26 });
  },
  [AdventIcon.TREE]: (drawing, { centerX, centerY }) => {
    pine(drawing, { baseY: centerY + 44, centerX, height: 96, width: 54 });
  },
};

export function drawBonusAdvent(): Drawing {
  const drawing = new Drawing(BONUS_PAGE_WIDTH_IN_PIXELS, BONUS_PAGE_HEIGHT_IN_PIXELS);
  bonusFrame(drawing);
  for (let index = 0; index < DAY_COUNT; index += 1) {
    const column = index % COLUMN_COUNT;
    const row = Math.floor(index / COLUMN_COUNT);
    const left = GRID_LEFT_IN_PIXELS + column * (CELL_WIDTH_IN_PIXELS + GRID_GAP_IN_PIXELS);
    const top = GRID_TOP_IN_PIXELS + row * (CELL_HEIGHT_IN_PIXELS + GRID_GAP_IN_PIXELS);
    drawing.shape(
      rectangle({ height: CELL_HEIGHT_IN_PIXELS, left, top, width: CELL_WIDTH_IN_PIXELS }, 0.1),
      { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 },
    );
    drawing.shape(circle(left + 26, top + 26, 18), {
      colorWidth: 4.5,
      fill: Color.WHITE,
      lineWidth: 4,
    });
    const center = {
      centerX: left + CELL_WIDTH_IN_PIXELS * 0.62,
      centerY: top + CELL_HEIGHT_IN_PIXELS * 0.58,
    };
    iconPainters[itemAt(icons, index)](drawing, center);
  }
  return drawing;
}

type IconCenter = { centerX: number; centerY: number };

type IconPainter = (drawing: Drawing, center: IconCenter) => void;
