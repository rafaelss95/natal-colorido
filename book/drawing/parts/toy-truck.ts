import type { Drawing, GroupPlacement } from '#drawing/kit/drawing';
import { Color } from '#drawing/kit/color';
import { circle } from '#drawing/kit/path';
import { disc, rectangle, rightShade } from '#drawing/parts/shapes';

const cabin = { height: 44, left: -40, top: -150, width: 50 } as const;
const truckBody = { height: 80, left: -60, top: -110, width: 120 } as const;
const wheelPositions = [-34, 34] as const;
const truckWindow = { height: 34, left: 20, top: -140, width: 26 } as const;

export function toyTruck(drawing: Drawing, options: ToyTruckOptions): void {
  const { cabinFill, isDetailed, placement } = options;
  drawing.group(placement, () => {
    drawing.shape(rectangle(truckBody, 0.08), {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: rightShade(truckBody) }],
    });
    drawing.shape(rectangle(cabin, 0.08), { colorWidth: 6, fill: cabinFill, lineWidth: 5 });
    if (isDetailed) {
      drawing.shape(rectangle(truckWindow, 0.15), {
        colorWidth: 6,
        fill: Color.DARK,
        lineWidth: 5,
      });
    }
    for (const wheelX of wheelPositions) {
      disc(drawing, {
        centerX: wheelX,
        centerY: -26,
        fill: Color.DARK,
        radius: 26,
        shade: Color.DARK_SHADE,
      });
      if (isDetailed) {
        drawing.shape(circle(wheelX, -26, 9), { colorWidth: 4, fill: Color.GOLD, lineWidth: 3.5 });
      }
    }
  });
}

export type ToyTruckOptions = { cabinFill: Color; isDetailed: boolean; placement: GroupPlacement };
