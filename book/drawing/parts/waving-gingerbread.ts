import type { Drawing } from '#drawing/kit/drawing';
import { Color } from '#drawing/kit/color';
import { circle, ellipse } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';
import { cheek, cuteEye } from '#drawing/parts/face';

const buttons = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.GREEN, shade: Color.GREEN_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
] as const;

export function wavingGingerbread(drawing: Drawing, centerX: number, top: number): void {
  const headY = top + 38;
  drawing.tube(svgPath`M${centerX - 26} ${top + 100}L${centerX - 66} ${top + 82}`, {
    fill: Color.BROWN,
    innerWidth: 30,
  });
  drawing.tube(svgPath`M${centerX + 26} ${top + 100}L${centerX + 66} ${top + 116}`, {
    fill: Color.BROWN,
    innerWidth: 30,
  });
  drawing.tube(svgPath`M${centerX - 18} ${top + 150}L${centerX - 34} ${top + 208}`, {
    fill: Color.BROWN,
    innerWidth: 32,
  });
  drawing.tube(svgPath`M${centerX + 18} ${top + 150}L${centerX + 34} ${top + 208}`, {
    fill: Color.BROWN,
    innerWidth: 32,
  });
  drawing.shape(ellipse(centerX, top + 120, 44, 52), {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: ellipse(centerX + 14, top + 126, 40, 50) }],
  });
  drawing.shape(circle(centerX, headY, 38), {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: circle(centerX + 10, headY + 8, 36) }],
  });
  cuteEye(drawing, { centerX: centerX - 13, centerY: headY - 4, radiusX: 5.5, radiusY: 7.5 });
  cuteEye(drawing, { centerX: centerX + 13, centerY: headY - 4, radiusX: 5.5, radiusY: 7.5 });
  cheek(drawing, { centerX: centerX - 22, centerY: headY + 10, radiusX: 7, radiusY: 4.5 });
  cheek(drawing, { centerX: centerX + 22, centerY: headY + 10, radiusX: 7, radiusY: 4.5 });
  drawing.line(
    svgPath`M${centerX - 11} ${headY + 12}Q${centerX} ${headY + 22} ${centerX + 11} ${headY + 12}`,
    { color: Color.WHITE, colorWidth: 4.5, lineWidth: 3.5 },
  );
  for (const [index, { fill, shade }] of buttons.entries()) {
    const buttonY = top + 96 + index * 24;
    drawing.shape(circle(centerX, buttonY, 8), {
      colorWidth: 4.5,
      fill,
      lineWidth: 4,
      shades: [{ fill: shade, path: circle(centerX + 2.5, buttonY + 2.5, 7) }],
    });
  }
  drawIcing(drawing, centerX, top);
}

function drawIcing(drawing: Drawing, centerX: number, top: number): void {
  const icing = [
    svgPath`M${centerX - 60} ${top + 72}l6 8l6 -8l6 8`,
    svgPath`M${centerX + 50} ${top + 108}l6 8l6 -8l6 8`,
    svgPath`M${centerX - 44} ${top + 196}l6 -8l6 8l6 -8`,
    svgPath`M${centerX + 22} ${top + 196}l6 -8l6 8l6 -8`,
  ];
  for (const path of icing) {
    drawing.line(path, { color: Color.WHITE, colorWidth: 4.5, lineWidth: 3.5 });
  }
  drawing.shape(
    svgPath`M${centerX - 30} ${top + 64}C${centerX - 34} ${top + 52} ${centerX - 14} ${top + 54} ${centerX} ${top + 66}C${centerX + 14} ${top + 54} ${centerX + 34} ${top + 52} ${centerX + 30} ${top + 64}C${centerX + 26} ${top + 76} ${centerX + 8} ${top + 72} ${centerX} ${top + 66}C${centerX - 8} ${top + 72} ${centerX - 26} ${top + 76} ${centerX - 30} ${top + 64}Z`,
    {
      colorWidth: 4.5,
      fill: Color.RED,
      lineWidth: 4,
      shades: [
        {
          fill: Color.RED_SHADE,
          path: svgPath`M${centerX - 34} ${top + 68}L${centerX + 34} ${top + 68}L${centerX + 34} ${top + 80}L${centerX - 34} ${top + 80}Z`,
        },
      ],
    },
  );
  drawing.shape(circle(centerX, top + 65, 6), {
    colorWidth: 4,
    fill: Color.RED_SHADE,
    lineWidth: 3.5,
  });
}
