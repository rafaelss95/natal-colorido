import { expect, test } from 'vitest';
import type { SavedProgress } from '#source/paint-progress';
import {
  ERASER_INDEX,
  PaintMode,
  coveredRatio,
  drawingProgressOf,
  hasPaint,
  isFinished,
  paintModeOf,
  savedMode,
  shownRatio,
} from '#source/paint-progress';

const FREE_RATIO = 0.25;
const SAVED_COLOR_INDEX = 2;
const HALF_RATIO = 0.5;
const NUMBER_RATIO = 0.75;
const OPEN_RATIO = 0.9;
const SOME_RATIO = 0.1;
const label = { column: 0, row: 0, size: 1 } as const;
const regions = [
  { label, number: 1 },
  { label, number: 2 },
  { label: null, number: 1 },
  { label, number: 0 },
] as const;
const COLOR_INDEX = 4;
const SECOND_REGION = 2;
const UNLABELED_REGION = 3;
const UNNUMBERED_REGION = 4;
const emptyProgress: SavedProgress = { freeColors: [], numberColors: [], paintedRatio: 0 };
const progressBook: Partial<Record<string, SavedProgress>> = {};
const missingProgress = progressBook.missing;

test('covered parts count only the numbered parts that hold a color', () => {
  expect(coveredRatio(regions, new Map())).toBe(0);
  expect(coveredRatio(regions, new Map([[1, COLOR_INDEX]]))).toBe(HALF_RATIO);
  expect(
    coveredRatio(
      regions,
      new Map([
        [1, COLOR_INDEX],
        [UNLABELED_REGION, COLOR_INDEX],
        [UNNUMBERED_REGION, COLOR_INDEX],
      ]),
    ),
  ).toBe(HALF_RATIO);
  expect(
    coveredRatio(
      regions,
      new Map([
        [1, COLOR_INDEX],
        [SECOND_REGION, ERASER_INDEX],
      ]),
    ),
  ).toBe(HALF_RATIO);
  expect(
    coveredRatio(
      regions,
      new Map([
        [1, COLOR_INDEX],
        [SECOND_REGION, 0],
      ]),
    ),
  ).toBe(1);
  expect(coveredRatio([], new Map())).toBe(0);
});

test('a drawing reopens in the mode it was last painted in', () => {
  expect(savedMode(missingProgress)).toBe(PaintMode.BY_NUMBER);
  expect(savedMode({ ...emptyProgress, lastMode: PaintMode.FREE })).toBe(PaintMode.FREE);
  expect(
    savedMode({ ...emptyProgress, freeColors: [[1, COLOR_INDEX]], lastMode: PaintMode.BY_NUMBER }),
  ).toBe(PaintMode.BY_NUMBER);
});

test('an older save without a mode reopens in free mode only when only free mode holds paint', () => {
  expect(savedMode({ ...emptyProgress, freeColors: [[1, COLOR_INDEX]] })).toBe(PaintMode.FREE);
  expect(savedMode({ ...emptyProgress, freeColors: [[1, ERASER_INDEX]] })).toBe(
    PaintMode.BY_NUMBER,
  );
  expect(
    savedMode({
      freeColors: [[1, COLOR_INDEX]],
      numberColors: [[SECOND_REGION, 1]],
      paintedRatio: HALF_RATIO,
    }),
  ).toBe(PaintMode.BY_NUMBER);
  expect(savedMode(emptyProgress)).toBe(PaintMode.BY_NUMBER);
});

test('the card shows the progress of the mode the drawing reopens in', () => {
  const progress = { ...emptyProgress, freeRatio: FREE_RATIO, paintedRatio: NUMBER_RATIO };
  expect(shownRatio(missingProgress)).toBe(0);
  expect(shownRatio(progress)).toBe(NUMBER_RATIO);
  expect(shownRatio({ ...progress, lastMode: PaintMode.FREE })).toBe(FREE_RATIO);
  expect(shownRatio({ ...emptyProgress, lastMode: PaintMode.FREE })).toBe(0);
});

test('a drawing is finished when either mode covers every numbered part', () => {
  expect(isFinished(missingProgress)).toBe(false);
  expect(isFinished({ ...emptyProgress, paintedRatio: 1 })).toBe(true);
  expect(isFinished({ ...emptyProgress, freeRatio: 1, lastMode: PaintMode.BY_NUMBER })).toBe(true);
  expect(isFinished({ ...emptyProgress, freeRatio: OPEN_RATIO, paintedRatio: OPEN_RATIO })).toBe(
    false,
  );
});

test('a drawing holds paint when either mode covers a numbered part', () => {
  expect(hasPaint(missingProgress)).toBe(false);
  expect(hasPaint(emptyProgress)).toBe(false);
  expect(hasPaint({ ...emptyProgress, freeRatio: SOME_RATIO })).toBe(true);
  expect(hasPaint({ ...emptyProgress, paintedRatio: SOME_RATIO })).toBe(true);
});

test('paintModeOf reads a mode and falls back to painting by number', () => {
  expect(paintModeOf(PaintMode.FREE)).toBe(PaintMode.FREE);
  expect(paintModeOf()).toBe(PaintMode.BY_NUMBER);
});

test('saved progress is read field by field, and a save without a painted share is dropped', () => {
  expect(
    drawingProgressOf({
      freeColors: [[1, SAVED_COLOR_INDEX], 'broken'],
      lastMode: PaintMode.FREE,
      numberColors: [],
      paintedRatio: FREE_RATIO,
    }),
  ).toEqual({
    freeColors: [[1, SAVED_COLOR_INDEX]],
    lastMode: PaintMode.FREE,
    lastPaintedAt: 0,
    numberColors: [],
    paintedRatio: FREE_RATIO,
    spentInMilliseconds: 0,
    thumbnailUrl: null,
  });
  expect(drawingProgressOf({ freeRatio: FREE_RATIO, paintedRatio: FREE_RATIO })).toMatchObject({
    freeRatio: FREE_RATIO,
  });
  expect(drawingProgressOf({ lastMode: 'other' })).toBeNull();
});
