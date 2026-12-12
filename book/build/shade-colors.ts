import type { RgbColor } from '#build/rgb-color.ts';
import { labDistance } from '#build/lab-color.ts';
import { parseHexColor } from '#build/rgb-color.ts';

const SHADE_MATCH_DELTA = 4;
const WHITE_MATCH_DELTA = 6;
const shadeColors = [
  { base: '#3d8fd6', shade: '#2a6aa8' },
  { base: '#8a5428', shade: '#643a18' },
  { base: '#f7c42a', shade: '#df9d0b' },
  { base: '#36a13c', shade: '#22792b' },
  { base: '#f6891f', shade: '#d4680d' },
  { base: '#e3262d', shade: '#b5161e' },
  { base: '#c2563f', shade: '#9c3f2c' },
  { base: '#2d3540', shade: '#1f252d' },
  { base: '#a8692f', shade: '#83501f' },
  { base: '#aab4c0', shade: '#e4e9ef' },
  { base: '#cfe7f7', shade: '#a9d3ee' },
  { base: '#2c3e6b', shade: '#22305a' },
  { base: '#f59aaa', shade: '#e07b8e' },
  { base: '#8e5cc9', shade: '#6c3fa6' },
  { base: '#f6cfaa', shade: '#e9b48a' },
  { base: '#e8c497', shade: '#d1a56f' },
  { base: '#2bb3a3', shade: '#1d8a7d' },
  { base: '#b67a43', shade: '#8f5a2b' },
  { base: '#ffffff', shade: '#dcecf8' },
  { base: '#ffffff', shade: '#e9eef4' },
  { base: '#e3e8ee', shade: '#cfd6df' },
] as const;
const whiteColors = ['#ffffff', '#fff4e0', '#fcf6ec'] as const;
const shadeColorValues = shadeColors.map(({ base, shade }) => ({
  base: parseHexColor(base),
  shade: parseHexColor(shade),
}));
const whiteColorValues = whiteColors.map((hex) => parseHexColor(hex));

export function baseColor(color: RgbColor): RgbColor {
  let [nearest] = shadeColorValues;
  let nearestDistance = Infinity;
  for (const candidate of shadeColorValues) {
    const distance = labDistance(color, candidate.shade);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = candidate;
    }
  }
  if (nearest == null || nearestDistance >= SHADE_MATCH_DELTA) {
    return color;
  }
  return nearest.base;
}

export function isWhiteColor(color: RgbColor): boolean {
  return whiteColorValues.some((white) => labDistance(color, white) < WHITE_MATCH_DELTA);
}
