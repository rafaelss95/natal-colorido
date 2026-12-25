import type { RgbColor } from '#build/rgb-color';
import { labDistance } from '#build/lab-color';
import { parseHexColor } from '#build/rgb-color';
import { ColorName } from '#source/color-name';

const namedColors = [
  { hex: '#f7c42a', name: ColorName.YELLOW },
  { hex: '#fde27a', name: ColorName.LIGHT_YELLOW },
  { hex: '#3d8fd6', name: ColorName.BLUE },
  { hex: '#a9d3ee', name: ColorName.LIGHT_BLUE },
  { hex: '#2c3e6b', name: ColorName.DARK_BLUE },
  { hex: '#e8c497', name: ColorName.BEIGE },
  { hex: '#aab4c0', name: ColorName.GRAY },
  { hex: '#e4e9ef', name: ColorName.LIGHT_GRAY },
  { hex: '#5b6573', name: ColorName.DARK_GRAY },
  { hex: '#f6e2c2', name: ColorName.CREAM },
  { hex: '#df9d0b', name: ColorName.GOLD },
  { hex: '#f6891f', name: ColorName.ORANGE },
  { hex: '#d4b3ff', name: ColorName.LILAC },
  { hex: '#8a5428', name: ColorName.BROWN },
  { hex: '#b67a43', name: ColorName.LIGHT_BROWN },
  { hex: '#5b3417', name: ColorName.DARK_BROWN },
  { hex: '#f6cfaa', name: ColorName.PEACH },
  { hex: '#2d3540', name: ColorName.BLACK },
  { hex: '#f59aaa', name: ColorName.PINK },
  { hex: '#fde3ec', name: ColorName.LIGHT_PINK },
  { hex: '#8e5cc9', name: ColorName.PURPLE },
  { hex: '#2bb3a3', name: ColorName.TURQUOISE },
  { hex: '#36a13c', name: ColorName.GREEN },
  { hex: '#5cc05a', name: ColorName.LIGHT_GREEN },
  { hex: '#1f5c3d', name: ColorName.DARK_GREEN },
  { hex: '#7be0b8', name: ColorName.MINT },
  { hex: '#e3262d', name: ColorName.RED },
  { hex: '#9c3f2c', name: ColorName.DARK_RED },
] as const;
const namedColorValues = namedColors.map(({ hex, name }) => ({ color: parseHexColor(hex), name }));

export function nearestColorName(color: RgbColor): ColorName {
  const [{ name: firstName }] = namedColors;
  let nearestDistance = Number.POSITIVE_INFINITY;
  let nearestName: ColorName = firstName;
  for (const { color: namedColor, name } of namedColorValues) {
    const distance = labDistance(color, namedColor);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestName = name;
    }
  }
  return nearestName;
}
