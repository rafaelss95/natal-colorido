import { expect, test } from 'vitest';
import { Connectivity, labelComponents } from '#drawing/sprites/components.ts';
import { maskFromRows } from '#drawing/sprites/mask-fixture.ts';

const COMPONENT_COUNT = 5;
const SEPARATE_DIAGONAL_COUNT = 4;
const JOINED_DIAGONAL_COUNT = 2;
const specks = maskFromRows(['11001', '01011', '00000', '10110']);
const diagonal = maskFromRows(['100', '010', '001']);

test.each([Connectivity.EDGES, Connectivity.EDGES_AND_CORNERS])(
  'labelComponents numbers the regions in raster order with %s',
  (connectivity) => {
    const { areas, count, labels } = labelComponents(specks, connectivity);
    expect(count).toBe(COMPONENT_COUNT);
    expect(labels.join('')).toBe('11002010220000030440');
    expect(areas.join(' ')).toBe('11 3 3 1 2');
  },
);

test('labelComponents joins diagonal neighbors only when corners count', () => {
  expect(labelComponents(diagonal, Connectivity.EDGES).count).toBe(SEPARATE_DIAGONAL_COUNT);
  expect(labelComponents(diagonal, Connectivity.EDGES_AND_CORNERS).count).toBe(
    JOINED_DIAGONAL_COUNT,
  );
});
