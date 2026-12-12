import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, lens, star } from '#drawing/kit/path.ts';
import { bell, candle, stringLights } from '#drawing/parts/decorations.ts';
import { holly } from '#drawing/parts/holly.ts';
import { skySprinkle } from '#drawing/parts/sky.ts';

const notes = [
  { left: 100, size: 1, top: 330 },
  { left: 610, size: 0.9, top: 300 },
  { left: 90, size: 0.8, top: 600 },
  { left: 640, size: 1, top: 640 },
  { left: 360, size: 0.8, top: 700 },
] as const;
const candles = [
  { baseY: 880, centerX: 200, fill: Color.RED, height: 140, shade: Color.RED_SHADE, width: 44 },
  { baseY: 880, centerX: 360, fill: Color.WHITE, height: 180, shade: Color.ICING_SHADE, width: 48 },
  { baseY: 880, centerX: 520, fill: Color.GREEN, height: 120, shade: Color.GREEN_SHADE, width: 44 },
] as const;
const bellStars = [-30, 0, 30] as const;
const skyPoints = [
  [60, 60],
  [680, 60],
  [40, 420],
  [680, 440],
  [100, 860],
  [620, 860],
  [360, 880],
] as const;
const lightPoints = [
  [-10, 100],
  [360, 200],
  [730, 100],
] as const;

export function drawBells(): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 131);
  drawing.tube('M-10 80Q360 180 730 80', { fill: Color.GREEN, innerWidth: 28 });
  for (let leafX = 20; leafX < 720; leafX += 60) {
    const leafY = 80 + 100 * (1 - ((leafX - 360) / 370) ** 2) * 0.75;
    const { path } = lens({
      angle: leafX % 120 === 0 ? -20 : 20,
      centerX: leafX,
      centerY: leafY,
      length: 44,
      width: 10,
    });
    drawing.shape(path, { colorWidth: 4, fill: Color.GREEN_LIGHT, lineWidth: 3.5 });
  }
  stringLights(drawing, { points: lightPoints, seed: 14, spacing: 46 });
  drawBellPair(drawing);
  drawCandles(drawing);
  return drawing;
}

function drawBellPair(drawing: Drawing): void {
  drawBow(drawing, 360, 330, 0.9);
  drawing.line('M300 360C260 420 230 440 220 470M420 360C460 420 490 440 500 470', {
    colorWidth: 6,
    lineWidth: 5,
  });
  bell(drawing, {
    angle: 12,
    centerX: 230,
    centerY: 560,
    fill: Color.GOLD,
    shade: Color.GOLD_SHADE,
    size: 1.4,
  });
  bell(drawing, {
    angle: -12,
    centerX: 490,
    centerY: 560,
    fill: Color.GOLD,
    shade: Color.GOLD_SHADE,
    size: 1.4,
  });
  for (const hollyX of [230, 490] as const) {
    holly(drawing, { centerX: hollyX, centerY: 470, size: 1 });
  }
  drawing.group({ left: 230, rotation: 12, scale: 1.4, top: 560 }, () => {
    drawing.line('M-40 -40Q0 -30 40 -40', {
      color: Color.GOLD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
    drawBellStars(drawing);
  });
  drawing.group({ left: 490, rotation: -12, scale: 1.4, top: 560 }, () => {
    drawBellStars(drawing);
  });
}

function drawCandles(drawing: Drawing): void {
  for (const note of notes) {
    drawNote(drawing, note);
  }
  for (const options of candles) {
    candle(drawing, options);
  }
  drawing.shape(ellipse(360, 884, 260, 30), { colorWidth: 6, fill: Color.GREEN, lineWidth: 5 });
  for (let hollyX = 130; hollyX < 600; hollyX += 60) {
    holly(drawing, {
      angle: hollyX % 120 === 0 ? 180 : 0,
      centerX: hollyX,
      centerY: 880,
      size: 0.55,
    });
  }
}

function drawBellStars(drawing: Drawing): void {
  for (const starX of bellStars) {
    drawing.shape(star(starX, -10, 7, 3), { colorWidth: 3, fill: Color.WHITE, lineWidth: 3 });
  }
}

function drawBow(drawing: Drawing, centerX: number, centerY: number, size: number): void {
  drawing.group({ left: centerX, scale: size, top: centerY }, () => {
    for (const side of [-1, 1] as const) {
      drawing.shape(
        svgPath`M0 0C${side * 60} -70 ${side * 150} -60 ${side * 130} 10C${side * 110} 60 ${side * 50} 30 0 0Z`,
        {
          fill: Color.RED,
          shades: [
            { fill: Color.RED_SHADE, path: svgPath`M0 0L${side * 160} 0L${side * 160} 80L0 80Z` },
          ],
        },
      );
      drawing.shape(
        svgPath`M${side * 10} 10C${side * 30} 70 ${side * 50} 130 ${side * 80} 170L${side * 110} 140C${side * 80} 110 ${side * 50} 60 ${side * 30} 6Z`,
        { colorWidth: 6, fill: Color.RED, lineWidth: 5 },
      );
    }
    drawing.shape(ellipse(0, 4, 28, 26), {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: ellipse(6, 10, 26, 24) }],
    });
  });
}

function drawNote(drawing: Drawing, { left, size, top }: NotePlacement): void {
  drawing.group({ left, scale: size, top }, () => {
    drawing.shape(ellipse(0, 0, 16, 12), { colorWidth: 4, fill: Color.DARK, lineWidth: 3.5 });
    drawing.line('M14 -2L14 -60L40 -50', { colorWidth: 6, lineWidth: 5 });
  });
}

type NotePlacement = { left: number; size: number; top: number };
