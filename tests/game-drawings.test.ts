import { expect, test } from 'vitest';
import { drawingRoutes, gameDrawings } from '#source/game-drawings';

test('each drawing has a distinct nonempty path segment', () => {
  const slugs = drawingRoutes.map((route) => route.slug);
  expect(new Set(slugs).size).toBe(gameDrawings.length);
  for (const slug of slugs) {
    expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  }
});
