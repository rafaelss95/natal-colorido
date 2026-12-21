import type { DrawingAnalysis } from '#build/drawing-analysis';
import type { RegionLabel } from '#build/label-placement';
import type { CodeValue } from '#build/typescript-text';
import { CodeReference, formatTypeScriptValue } from '#build/typescript-text';
import { ColorName } from '#source/color-name';
import { MissingColorNameError } from '#source/errors/missing-color-name-error';

const LABEL_FRACTION_DIGIT_COUNT = 1;
const colorNameMembers = new Map(
  Object.entries(ColorName).map(([member, value]) => [value, member] as const),
);
const DATA_DECLARATION = 'export const drawingData = ';
const DATA_TYPE_CHECK = ' satisfies DrawingData;';
const moduleImports = [
  "import type { DrawingData } from '#source/drawing-data';",
  "import { ColorName } from '#source/color-name';",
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
  const dataText = formatTypeScriptValue(data, DATA_DECLARATION.length + DATA_TYPE_CHECK.length);
  return [...moduleImports, '', `${DATA_DECLARATION}${dataText}${DATA_TYPE_CHECK}`, ''].join('\n');
}

function colorNameMember(name: ColorName): string {
  const member = colorNameMembers.get(name);
  if (member == null) {
    throw new MissingColorNameError(name);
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
