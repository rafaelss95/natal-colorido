import type { DrawingData } from '#source/drawing-data.ts';
import { ColorName } from '#source/color-name.ts';

export const drawingData = {
  height: 900,
  palette: [
    { color: '#3a2c26', name: ColorName.BLACK, number: 1 },
    { color: '#ee8a3a', name: ColorName.ORANGE, number: 2 },
    { color: '#f7c42a', name: ColorName.YELLOW, number: 3 },
    { color: '#c8414b', name: ColorName.DARK_RED, number: 4 },
  ],
  regions: [
    { label: null, number: 0 },
    { label: null, number: 3 },
    { label: null, number: 3 },
    { label: { column: 318, row: 166, size: 26.2 }, number: 1 },
    { label: { column: 300, row: 208, size: 10 }, number: 4 },
    { label: null, number: 1 },
    { label: { column: 267, row: 249, size: 10 }, number: 1 },
    { label: null, number: 0 },
    { label: { column: 371, row: 320, size: 10 }, number: 2 },
    { label: null, number: 0 },
    { label: { column: 331, row: 409, size: 10.5 }, number: 4 },
    { label: { column: 415, row: 434, size: 17.2 }, number: 4 },
    { label: null, number: 0 },
    { label: null, number: 0 },
    { label: { column: 419, row: 471, size: 11.8 }, number: 4 },
    { label: { column: 426, row: 501, size: 13.4 }, number: 4 },
    { label: null, number: 0 },
    { label: null, number: 3 },
    { label: null, number: 0 },
  ],
  width: 720,
} satisfies DrawingData;
