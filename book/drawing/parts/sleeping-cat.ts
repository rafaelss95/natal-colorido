import type { Drawing } from '#drawing/kit/drawing';
import { Color } from '#drawing/kit/color';
import { circle } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';

export function sleepingCat(drawing: Drawing, centerX: number, centerY: number): void {
  drawing.tube(
    svgPath`M${centerX + 64} ${centerY + 24}C${centerX + 110} ${centerY + 20} ${centerX + 110} ${centerY - 20} ${centerX + 86} ${centerY - 30}`,
    { fill: Color.ORANGE, innerWidth: 18 },
  );
  drawing.shape(
    svgPath`M${centerX - 70} ${centerY + 30}C${centerX - 80} ${centerY - 20} ${centerX - 30} ${centerY - 40} ${centerX + 10} ${centerY - 34}C${centerX + 60} ${centerY - 30} ${centerX + 80} ${centerY} ${centerX + 70} ${centerY + 30}Z`,
    {
      fill: Color.ORANGE,
      shades: [
        {
          fill: Color.ORANGE_SHADE,
          path: svgPath`M${centerX - 80} ${centerY + 10}L${centerX + 90} ${centerY + 10}L${centerX + 90} ${centerY + 40}L${centerX - 80} ${centerY + 40}Z`,
        },
      ],
    },
  );
  for (const offset of [-30, -6, 18] as const) {
    drawing.line(
      svgPath`M${centerX + offset} ${centerY - 30}Q${centerX + offset + 6} ${centerY - 16} ${centerX + offset} ${centerY - 4}`,
      { color: Color.ORANGE_SHADE, colorWidth: 5, lineWidth: 4 },
    );
  }
  drawHead(drawing, centerX, centerY);
  for (let index = 0; index < 3; index += 1) {
    const letterX = centerX - 120 + index * 18;
    const size = 8 + index * 3;
    const letterY = centerY - 70 - index * 16;
    drawing.line(
      svgPath`M${letterX} ${letterY}L${letterX + size} ${letterY}L${letterX} ${letterY + size}L${letterX + size} ${letterY + size}`,
      { color: Color.BLUE_LIGHT, colorWidth: 4, lineWidth: 3.5 },
    );
  }
}

function drawHead(drawing: Drawing, centerX: number, centerY: number): void {
  drawing.shape(
    svgPath`M${centerX - 92} ${centerY - 20}L${centerX - 96} ${centerY - 52}L${centerX - 72} ${centerY - 30}Z`,
    { colorWidth: 5, fill: Color.ORANGE, lineWidth: 4.5 },
  );
  drawing.shape(
    svgPath`M${centerX - 50} ${centerY - 28}L${centerX - 34} ${centerY - 54}L${centerX - 34} ${centerY - 18}Z`,
    { colorWidth: 5, fill: Color.ORANGE, lineWidth: 4.5 },
  );
  drawing.shape(circle(centerX - 66, centerY + 2, 34), {
    fill: Color.ORANGE,
    shades: [{ fill: Color.ORANGE_SHADE, path: circle(centerX - 58, centerY + 10, 32) }],
  });
  drawing.line(
    svgPath`M${centerX - 84} ${centerY}Q${centerX - 78} ${centerY + 6} ${centerX - 72} ${centerY}M${centerX - 60} ${centerY}Q${centerX - 54} ${centerY + 6} ${centerX - 48} ${centerY}`,
    { colorWidth: 4.5, lineWidth: 4 },
  );
  drawing.shape(
    svgPath`M${centerX - 70} ${centerY + 12}L${centerX - 62} ${centerY + 12}L${centerX - 66} ${centerY + 17}Z`,
    { colorWidth: 3.5, fill: Color.PINK, lineWidth: 3 },
  );
  drawing.line(
    svgPath`M${centerX - 92} ${centerY + 14}L${centerX - 112} ${centerY + 10}M${centerX - 92} ${centerY + 20}L${centerX - 112} ${centerY + 24}M${centerX - 40} ${centerY + 14}L${centerX - 20} ${centerY + 10}M${centerX - 40} ${centerY + 20}L${centerX - 20} ${centerY + 24}`,
    { colorWidth: 3, lineWidth: 3 },
  );
}
