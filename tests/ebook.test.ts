import { expect, test } from 'vitest';
import { SamplePage, samplePages } from '#source/ebook';
import { gameDrawings } from '#source/game-drawings';

test('the samples show every sample page once and fewer pages than the book', () => {
  const images = samplePages.map(({ image }) => image);
  expect(images.toSorted()).toStrictEqual(Object.values(SamplePage).toSorted());
  expect(gameDrawings.length).toBeGreaterThan(samplePages.length);
});
