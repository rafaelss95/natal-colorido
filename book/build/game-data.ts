import type { DrawingAnalysis } from '#build/drawing-analysis';
import type { DrawingLabel } from '#source/drawing-data';

export function gameDataModule({ palette, regions, size }: DrawingAnalysis): string {
  const colors = palette.map(
    ({ color, name, number }) =>
      `    { color: '${color}', name: ColorName.${name.toUpperCase().replaceAll('-', '_')}, number: ${String(number)} },`,
  );
  const labels = regions.map(
    ({ label, number }) => `    { label: ${labelText(label)}, number: ${String(number)} },`,
  );
  return [
    "import type { DrawingData } from '#source/drawing-data';",
    "import { ColorName } from '#source/color-name';",
    '',
    'export const drawingData = {',
    `  height: ${String(size.height)},`,
    '  palette: [',
    colors,
    '  ],',
    '  regions: [',
    labels,
    '  ],',
    `  width: ${String(size.width)},`,
    '} satisfies DrawingData;',
    '',
  ]
    .flat()
    .join('\n');
}

function labelText(label: DrawingLabel | null): string {
  if (label == null) {
    return 'null';
  }
  return `{ column: ${String(label.column)}, row: ${String(label.row)}, size: ${String(label.size)} }`;
}
