import { expect, test } from 'vitest';
import { gameDataModule } from '#build/game-data.ts';
import { ColorName } from '#source/color-name.ts';

const CLAMPED_SIZE_IN_PIXELS = 10;
const LABEL_COLUMN_NUMBER = 270;
const LABEL_ROW_NUMBER = 127;
const LABEL_SIZE_IN_PIXELS = 14.66;
const SHEET_HEIGHT_IN_PIXELS = 900;
const SHEET_WIDTH_IN_PIXELS = 720;
const analysis = {
  identifiers: new Int32Array(),
  palette: [
    { color: '#f6891f', name: ColorName.ORANGE, number: 1 },
    { color: '#2c3e6b', name: ColorName.DARK_BLUE, number: 2 },
  ],
  regions: [
    { label: null, number: 0 },
    {
      label: {
        column: LABEL_COLUMN_NUMBER,
        isSizeClamped: false,
        row: LABEL_ROW_NUMBER,
        size: LABEL_SIZE_IN_PIXELS,
      },
      number: 1,
    },
    {
      label: {
        column: LABEL_COLUMN_NUMBER,
        isSizeClamped: true,
        row: LABEL_ROW_NUMBER,
        size: CLAMPED_SIZE_IN_PIXELS,
      },
      number: 2,
    },
  ],
  size: { height: SHEET_HEIGHT_IN_PIXELS, width: SHEET_WIDTH_IN_PIXELS },
} as const;

test('writes a drawing as a typed module that names its colors with the shared enum', () => {
  expect(gameDataModule(analysis)).toBe(
    [
      "import type { DrawingData } from '#source/drawing-data.ts';",
      "import { ColorName } from '#source/color-name.ts';",
      '',
      'export const drawingData = {',
      '  height: 900,',
      '  palette: [',
      "    { color: '#f6891f', name: ColorName.ORANGE, number: 1 },",
      "    { color: '#2c3e6b', name: ColorName.DARK_BLUE, number: 2 },",
      '  ],',
      '  regions: [',
      '    { label: null, number: 0 },',
      '    { label: { column: 270, row: 127, size: 14.7 }, number: 1 },',
      '    { label: { column: 270, row: 127, size: 10 }, number: 2 },',
      '  ],',
      '  width: 720,',
      '} satisfies DrawingData;',
      '',
    ].join('\n'),
  );
});
