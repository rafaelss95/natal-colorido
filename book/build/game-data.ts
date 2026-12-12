import type { DrawingAnalysis } from '#build/drawing-analysis.ts';
import type { RegionLabel } from '#build/label-placement.ts';
import type { CodeValue } from '#build/typescript-text.ts';
import { CodeReference, formatTypeScriptValue } from '#build/typescript-text.ts';
import { ColorName } from '#source/color-name.ts';

const LABEL_FRACTION_DIGIT_COUNT = 1;
const colorNameMembers = new Map(
  Object.entries(ColorName).map(([member, value]) => [value, member] as const),
);
const dataDeclaration = 'export const drawingData = ';
const dataTypeCheck = ' satisfies DrawingData;';
const moduleImports = [
  "import type { DrawingData } from '#source/drawing-data.ts';",
  "import { ColorName } from '#source/color-name.ts';",
] as const;

export function gameDataModule({ palette, regions, size }: DrawingAnalysis): string {
  const data = {
    height: size.height,
    palette: palette.map(({ color, name, number }) => ({
      color,
      name: new CodeReference(`ColorName.${colorNameMember(name)}`),
      number,
    })),
    regions: regions.map(({ label, number }) => ({ label: labelValue(label), number })),
    width: size.width,
  };
  const dataText = formatTypeScriptValue(data, dataDeclaration.length + dataTypeCheck.length);
  return [...moduleImports, '', `${dataDeclaration}${dataText}${dataTypeCheck}`, ''].join('\n');
}

function colorNameMember(name: ColorName): string {
  const member = colorNameMembers.get(name);
  if (member == null) {
    throw new Error(`Missing color name member for ${name}`);
  }
  return member;
}

function labelValue(label: RegionLabel | null): CodeValue {
  if (label == null) {
    return null;
  }
  const size = label.isSizeClamped
    ? label.size
    : Number(label.size.toFixed(LABEL_FRACTION_DIGIT_COUNT));
  return { column: label.column, row: label.row, size };
}
