import type { PageText } from '#drawing/kit/save-drawing.ts';
import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { enrichedPage } from '#drawing/kit/enriched-page.ts';
import { bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { moon, skySprinkle } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const pines = [
  { baseY: 872, centerX: 52, height: 190, width: 96 },
  { baseY: 886, centerX: 150, height: 120, width: 70 },
  { baseY: 884, centerX: 590, height: 130, width: 74 },
  { baseY: 872, centerX: 676, height: 200, width: 100 },
] as const;
const skyPoints = [
  [56, 60],
  [210, 40],
  [380, 70],
  [520, 36],
  [36, 330],
  [684, 300],
  [690, 520],
  [30, 560],
] as const;

export function drawEnrichedSleigh(sprites: SpriteSource, original: PageText): PageText {
  const behind = new Drawing(720, 900);
  ground(behind, 812);
  for (const tree of pines) {
    pine(behind, tree);
  }
  character(behind, sprites(SpriteName.ALGODAO), { baseY: 888, centerX: 300, height: 507 * 0.3 });
  bunny(behind, { baseY: 884, centerX: 430, size: 0.42 });
  const front = new Drawing(720, 900);
  moon(front, { centerX: 648, centerY: 78, radius: 40 });
  skySprinkle(front, skyPoints, 211);
  return enrichedPage({ behind, front, original });
}
