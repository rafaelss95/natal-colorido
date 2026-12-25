import { expect, test } from 'vitest';
import { Connectivity, labelComponents } from '#drawing/sprites/components';
import { maskFromRows } from '#drawing/sprites/mask-fixture';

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

test('labelComponents reports the area and the bounds of each component', () => {
  const { components } = labelComponents(maskFromRows(['0110', '1100']), Connectivity.EDGES);
  expect(components).toStrictEqual([
    { area: 4, bottomRow: 1, label: 1, leftColumn: 0, rightColumn: 2, topRow: 0 },
  ]);
});
