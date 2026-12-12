import type { PageText } from '#drawing/kit/save-drawing.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { enrichedPage } from '#drawing/kit/enriched-page.ts';
import { holly } from '#drawing/parts/holly.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { moon, skySprinkle } from '#drawing/parts/sky.ts';

const pines = [
  { baseY: 812, centerX: 58, height: 300, width: 120 },
  { baseY: 812, centerX: 664, height: 280, width: 112 },
] as const;
const hollies = [
  { angle: -10, centerX: 70, centerY: 856 },
  { angle: 12, centerX: 650, centerY: 860 },
] as const;
const skyPoints = [
  [230, 46],
  [480, 40],
  [600, 96],
  [680, 44],
  [40, 200],
  [690, 210],
  [300, 880],
  [420, 872],
] as const;

export function drawEnrichedNativity(original: PageText): PageText {
  const behind = new Drawing(720, 900);
  ground(behind, 800);
  for (const tree of pines) {
    pine(behind, tree);
  }
  for (const placement of hollies) {
    holly(behind, { ...placement, size: 0.9 });
  }
  const front = new Drawing(720, 900);
  moon(front, { centerX: 96, centerY: 80, radius: 38 });
  skySprinkle(front, skyPoints, 307);
  return enrichedPage({ behind, front, original });
}
