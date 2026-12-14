import { expect, test } from 'vitest';
import { PaperCardSurface, paperCardSurfaceClasses } from '#source/paper-card-surface';

test('a paper card is framed, full bleed, or inset in another card', () => {
  expect(Object.values(PaperCardSurface)).toEqual(['framed', 'full-bleed', 'inset']);
});

test('only a card that stands on its own lifts on hover', () => {
  expect(paperCardSurfaceClasses(PaperCardSurface.FRAMED)).toEqual([
    'hover-lift',
    'paper-card-framed',
  ]);
  expect(paperCardSurfaceClasses(PaperCardSurface.FULL_BLEED)).toEqual([
    'hover-lift',
    'paper-card-full-bleed',
  ]);
  expect(paperCardSurfaceClasses(PaperCardSurface.INSET)).toEqual([
    'paper-card-full-bleed',
    'paper-card-inset',
  ]);
});
