import type { RgbColor } from '#build/rgb-color.ts';
import { labDistance } from '#build/lab-color.ts';
import { parseHexColor } from '#build/rgb-color.ts';
import { bookCopy } from '#source/copy.ts';

const namedColors = [
  { hex: '#f7c42a', name: bookCopy.text.bookColorYellow },
  { hex: '#fde27a', name: bookCopy.text.bookColorLightYellow },
  { hex: '#3d8fd6', name: bookCopy.text.bookColorBlue },
  { hex: '#a9d3ee', name: bookCopy.text.bookColorLightBlue },
  { hex: '#2c3e6b', name: bookCopy.text.bookColorDarkBlue },
  { hex: '#e8c497', name: bookCopy.text.bookColorBeige },
  { hex: '#aab4c0', name: bookCopy.text.bookColorGray },
  { hex: '#e4e9ef', name: bookCopy.text.bookColorLightGray },
  { hex: '#5b6573', name: bookCopy.text.bookColorDarkGray },
  { hex: '#f6e2c2', name: bookCopy.text.bookColorCream },
  { hex: '#df9d0b', name: bookCopy.text.bookColorGold },
  { hex: '#f6891f', name: bookCopy.text.bookColorOrange },
  { hex: '#d4b3ff', name: bookCopy.text.bookColorLilac },
  { hex: '#8a5428', name: bookCopy.text.bookColorBrown },
  { hex: '#b67a43', name: bookCopy.text.bookColorLightBrown },
  { hex: '#5b3417', name: bookCopy.text.bookColorDarkBrown },
  { hex: '#f6cfaa', name: bookCopy.text.bookColorPeach },
  { hex: '#2d3540', name: bookCopy.text.bookColorBlack },
  { hex: '#f59aaa', name: bookCopy.text.bookColorPink },
  { hex: '#fde3ec', name: bookCopy.text.bookColorLightPink },
  { hex: '#8e5cc9', name: bookCopy.text.bookColorPurple },
  { hex: '#2bb3a3', name: bookCopy.text.bookColorTurquoise },
  { hex: '#36a13c', name: bookCopy.text.bookColorGreen },
  { hex: '#5cc05a', name: bookCopy.text.bookColorLightGreen },
  { hex: '#1f5c3d', name: bookCopy.text.bookColorDarkGreen },
  { hex: '#7be0b8', name: bookCopy.text.bookColorMint },
  { hex: '#e3262d', name: bookCopy.text.bookColorRed },
  { hex: '#9c3f2c', name: bookCopy.text.bookColorDarkRed },
] as const;
const namedColorValues = namedColors.map(({ hex, name }) => ({ color: parseHexColor(hex), name }));

export function nearestColorName(color: RgbColor): string {
  let nearestName = '';
  let nearestDistance = Infinity;
  for (const { color: candidate, name } of namedColorValues) {
    const distance = labDistance(color, candidate);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestName = name;
    }
  }
  return nearestName;
}
