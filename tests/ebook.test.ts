import { expect, test } from 'vitest';
import { SamplePage, samplePages } from '#source/ebook';
import { gameDrawings } from '#source/game-drawings';
import { DRAWING_COUNT } from '#source/store-numbers';

test('the samples show every sample page once and fewer pages than the book', () => {
  const images = samplePages.map(({ image }) => image);
  expect(images.toSorted()).toEqual(Object.values(SamplePage).toSorted());
  expect(DRAWING_COUNT).toBeGreaterThan(samplePages.length);
});

test('the drawing count is the number of drawings in the book', () => {
  expect(gameDrawings).toHaveLength(DRAWING_COUNT);
});
