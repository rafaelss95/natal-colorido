import { expect, test } from 'vitest';
import { regionIdentifiers, regionMapImage } from '#build/region-map.ts';

const IDENTIFIER_STEP = 300;
const RGB_CHANNEL_COUNT = 3;

test('numbers the kept regions in order and fills the rest from the nearest region', () => {
  const rows = ['11034', '40055'] as const;
  const labels = Int32Array.from(rows.join(''), Number);
  const keptLabels = Array.from('145', Number);
  const [firstRow] = rows;
  const identifiers = regionIdentifiers(
    labels,
    { height: rows.length, width: firstRow.length },
    keptLabels,
  );
  expect(Array.from(identifiers, String).join('')).toBe('1113222333');
});

test('stores the region identifier in the red and green channels', () => {
  const identifiers = Int32Array.from(
    { length: 2 },
    (_identifier, index) => index * IDENTIFIER_STEP,
  );
  const image = regionMapImage(identifiers, { height: 1, width: identifiers.length });
  expect(image.channelCount).toBe(RGB_CHANNEL_COUNT);
  expect(Array.from(image.pixels, String).join(' ')).toBe('0 0 0 44 1 0');
});
