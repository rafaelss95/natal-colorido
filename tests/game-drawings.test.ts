import { expect, test } from 'vitest';
import {
  ALL_LEVELS_FILTER,
  DrawingLevel,
  drawingLevelOf,
  drawingRoutes,
  gameDrawings,
  otherDrawingLevel,
} from '#source/game-drawings';

test('each drawing has a distinct nonempty path segment', () => {
  const slugs = drawingRoutes.map((route) => route.slug);
  expect(new Set(slugs).size).toBe(gameDrawings.length);
  for (const slug of slugs) {
    expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  }
});

test('drawingLevelOf reads a level and leaves the other filters out', () => {
  expect(drawingLevelOf(DrawingLevel.SIMPLE)).toBe(DrawingLevel.SIMPLE);
  expect(drawingLevelOf(ALL_LEVELS_FILTER)).toBeNull();
  expect(drawingLevelOf(undefined)).toBeNull();
});

test('otherDrawingLevel swaps the level', () => {
  expect(otherDrawingLevel(DrawingLevel.DETAILED)).toBe(DrawingLevel.SIMPLE);
  expect(otherDrawingLevel(DrawingLevel.SIMPLE)).toBe(DrawingLevel.DETAILED);
});
