import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, ellipsePoints, fixed, scallopsAlong, circle } from '#drawing/kit/path.ts';
import { cheek, cuteEye } from '#drawing/parts/face.ts';
import { pine } from '#drawing/parts/landscape.ts';
import { cornerBox } from '#drawing/parts/shapes.ts';
import { snowflake } from '#drawing/parts/sky.ts';

enum PenguinColor {
  BOOT = '#8a5aa8',
  BOOT_SHADE = '#6c4288',
  DOORWAY = '#3c4a5a',
  ICE_CRACK = '#8fbfe0',
}

const snowflakes = [
  { centerX: 80, centerY: 90, size: 26 },
  { centerX: 230, centerY: 60, size: 18 },
  { centerX: 520, centerY: 80, size: 22 },
  { centerX: 650, centerY: 170, size: 28 },
  { centerX: 60, centerY: 250, size: 18 },
  { centerX: 640, centerY: 330, size: 16 },
  { centerX: 300, centerY: 150, size: 14 },
] as const;
const pines = [
  { baseY: 500, centerX: 40, height: 200, width: 90 },
  { baseY: 470, centerX: 600, height: 230, width: 100 },
  { baseY: 520, centerX: 680, height: 170, width: 76 },
] as const;
const iceStreaks = [
  'M90 730Q200 700 300 722',
  'M470 830Q560 810 640 822',
  'M150 840Q220 856 300 846',
  'M540 712Q600 702 650 714',
] as const;
const feet = [
  { centerX: 318, direction: -1 },
  { centerX: 402, direction: 1 },
] as const;

export function drawPenguin(): Drawing {
  const drawing = new Drawing(720, 900);
  for (const flake of snowflakes) {
    snowflake(drawing, flake);
  }
  drawing.shape(
    'M-10 470C90 420 200 430 300 470C380 440 470 410 560 440C620 456 680 450 730 430L730 720L-10 720Z',
    {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.SNOW_SHADE,
          path: 'M-10 520C120 500 260 520 380 520C500 520 620 500 730 510L730 720L-10 720Z',
        },
      ],
      stroke: Color.SNOW_EDGE,
    },
  );
  for (const tree of pines) {
    pine(drawing, tree);
  }
  drawIgloo(drawing, 170, 524, 86);
  drawLake(drawing);
  drawBody(drawing);
  drawHat(drawing);
  drawScarf(drawing);
  drawFeet(drawing);
  return drawing;
}

function drawBody(drawing: Drawing): void {
  drawing.tube('M262 540C216 560 176 580 146 620', { fill: Color.DARK, innerWidth: 36 });
  drawing.tube('M458 540C504 560 544 580 574 616', { fill: Color.DARK, innerWidth: 36 });
  drawing.shape(
    'M360 290C445 290 490 380 492 500C494 630 446 724 360 724C274 724 226 630 228 500C230 380 275 290 360 290Z',
    {
      fill: Color.DARK,
      shades: [{ fill: Color.DARK_SHADE, path: 'M404 270L520 270L520 740L424 740Z' }],
    },
  );
  drawing.shape(
    'M360 520C420 520 446 570 446 622C446 682 410 708 360 708C310 708 274 682 274 622C274 570 300 520 360 520Z',
    {
      fill: Color.WHITE,
      shades: [{ fill: Color.GRAY_SHADE, path: 'M394 510L460 510L460 716L402 716Z' }],
    },
  );
  drawing.shape(
    'M360 418C334 392 292 398 290 434C288 462 306 484 334 488L386 488C414 484 432 462 430 434C428 398 386 392 360 418Z',
    {
      fill: Color.WHITE,
      shades: [{ fill: Color.GRAY_SHADE, path: 'M400 400L440 400L440 492L404 492Z' }],
    },
  );
  cuteEye(drawing, { centerX: 336, centerY: 440, radiusX: 11, radiusY: 15 });
  cuteEye(drawing, { centerX: 384, centerY: 440, radiusX: 11, radiusY: 15 });
  cheek(drawing, { centerX: 312, centerY: 470, radiusX: 12, radiusY: 8 });
  cheek(drawing, { centerX: 408, centerY: 470, radiusX: 12, radiusY: 8 });
  drawing.shape(
    'M344 458C352 452 368 452 376 458C372 474 364 482 360 484C356 482 348 474 344 458Z',
    {
      colorWidth: 5,
      fill: Color.ORANGE,
      lineWidth: 4.5,
      shades: [{ fill: Color.ORANGE_SHADE, path: 'M344 470L376 470L376 488L344 488Z' }],
    },
  );
}

function drawFeet(drawing: Drawing): void {
  for (const { centerX, direction } of feet) {
    drawing.shape(
      cornerBox({ bottom: 746, left: centerX - 26, right: centerX + 26, top: 704 }, 0.25),
      {
        fill: PenguinColor.BOOT,
        shades: [
          {
            fill: PenguinColor.BOOT_SHADE,
            path: svgPath`M${centerX + 6} 700L${centerX + 30} 700L${centerX + 30} 750L${centerX + 6} 750Z`,
          },
        ],
      },
    );
    drawing.shape(
      cornerBox({ bottom: 750, left: centerX - 30, right: centerX + 30, top: 736 }, 0.4),
      { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
    );
    drawing.line(
      svgPath`M${centerX - 20} 752L${centerX - 20} 770M${centerX + 20} 752L${centerX + 20} 770`,
      { colorWidth: 5, lineWidth: 4.5 },
    );
    drawing.line(
      svgPath`M${centerX - 40} 772L${centerX + 34} 772Q${centerX + 46} 772 ${centerX + 44} 760`,
      { color: Color.GRAY_DARK, colorWidth: 7, lineWidth: 5 },
    );
    for (const stitchX of [centerX - 14, centerX, centerX + 14]) {
      drawing.line(svgPath`M${stitchX} 712L${stitchX + 6 * direction} 722`, {
        color: Color.WHITE,
        colorWidth: 3.5,
        lineWidth: 3,
      });
    }
  }
}

function drawHat(drawing: Drawing): void {
  const hat = 'M268 372C268 300 308 262 360 262C412 262 452 300 452 372Z';
  drawing.shape(hat, {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M402 256L466 256L466 380L410 380Z' }],
  });
  for (const stripeX of [302, 340, 378, 416] as const) {
    drawing.line(svgPath`M${stripeX} 278L${stripeX + 4} 368`, {
      clip: hat,
      color: Color.WHITE,
      colorWidth: 7,
      lineWidth: 4,
    });
  }
  drawing.shape(cornerBox({ bottom: 392, left: 256, right: 464, top: 356 }, 0.4), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: 'M256 378L464 378L464 396L256 396Z' }],
  });
  const pompom = ellipsePoints({ centerX: 360, centerY: 250, count: 9, radiusX: 30, radiusY: 26 });
  drawing.shape(scallopsAlong(pompom, 8), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: circle(370, 260, 28) }],
  });
}

function drawIgloo(drawing: Drawing, centerX: number, baseY: number, radius: number): void {
  drawing.shape(
    svgPath`M${centerX - radius} ${baseY}A${radius} ${radius * 0.9} 0 0 1 ${centerX + radius} ${baseY}Z`,
    {
      colorWidth: 6,
      fill: Color.WHITE,
      lineWidth: 5,
      shades: [
        {
          fill: Color.SNOW_SHADE,
          path: svgPath`M${centerX + radius * 0.3} ${baseY - radius}L${centerX + radius + 6} ${baseY - radius}L${centerX + radius + 6} ${baseY + 4}L${centerX + radius * 0.3} ${baseY + 4}Z`,
        },
      ],
      stroke: Color.OUTLINE,
    },
  );
  for (let row = 1; row < 4; row += 1) {
    const rowY = baseY - row * radius * 0.24;
    const half = Math.sqrt(Math.max(radius * radius - ((row * radius * 0.24) / 0.9) ** 2, 0));
    drawing.line(
      `M${fixed(centerX - half + 4)} ${fixed(rowY)}L${fixed(centerX + half - 4)} ${fixed(rowY)}`,
      { color: Color.SNOW_EDGE, colorWidth: 4, lineWidth: 3.5 },
    );
  }
  drawing.shape(
    svgPath`M${centerX - radius * 0.32} ${baseY}L${centerX - radius * 0.32} ${baseY - radius * 0.25}A${radius * 0.32} ${radius * 0.32} 0 0 1 ${centerX + radius * 0.32} ${baseY - radius * 0.25}L${centerX + radius * 0.32} ${baseY}Z`,
    { colorWidth: 6, fill: PenguinColor.DOORWAY, lineWidth: 5 },
  );
}

function drawLake(drawing: Drawing): void {
  drawing.shape(ellipse(360, 770, 390, 150), {
    colorWidth: 6,
    fill: Color.ICE,
    lineWidth: 5,
    shades: [{ fill: Color.SNOW_BLUE, path: ellipse(420, 810, 370, 120) }],
    stroke: Color.SNOW_EDGE,
  });
  for (const path of iceStreaks) {
    drawing.line(path, { color: Color.WHITE, colorWidth: 5, lineWidth: 3.5 });
  }
  drawing.line('M140 790C220 750 300 830 380 800C440 778 470 750 520 760', {
    color: PenguinColor.ICE_CRACK,
    colorWidth: 4,
    lineWidth: 3.5,
  });
}

function drawScarf(drawing: Drawing): void {
  const scarf = 'M282 494C322 516 398 516 438 494L442 528C398 550 322 550 278 528Z';
  drawing.shape(scarf, {
    fill: Color.GREEN,
    shades: [
      { fill: Color.GREEN_SHADE, path: 'M278 518C322 540 398 540 442 518L442 556L278 556Z' },
    ],
  });
  for (const stripeX of [314, 348, 382, 416] as const) {
    drawing.line(svgPath`M${stripeX} 500L${stripeX - 4} 542`, {
      clip: scarf,
      color: Color.WHITE,
      colorWidth: 6,
      lineWidth: 4,
    });
  }
  const tail = 'M400 524L432 532L420 626L392 622Z';
  drawing.shape(tail, {
    fill: Color.GREEN,
    shades: [{ fill: Color.GREEN_SHADE, path: 'M418 514L450 514L440 636L414 636Z' }],
  });
  for (const fringeX of [396, 404, 412, 420] as const) {
    drawing.line(svgPath`M${fringeX} 624L${fringeX - 2} 642`, { colorWidth: 5, lineWidth: 4.5 });
  }
  drawing.line('M400 572L428 576', { clip: tail, color: Color.WHITE, colorWidth: 6, lineWidth: 4 });
}
