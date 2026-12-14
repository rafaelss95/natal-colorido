import { expect, test } from 'vitest';
import {
  SegmentedControlRole,
  SegmentedControlSize,
  SegmentedControlWidth,
} from '#source/segmented-control';

test('a segmented control is a group of toggles or a tab list', () => {
  expect(Object.values(SegmentedControlRole)).toEqual(['group', 'tablist']);
});

test('a segmented control comes in a large and a medium size', () => {
  expect(Object.values(SegmentedControlSize)).toEqual(['large', 'medium']);
});

test('a segmented control fits its content, evens out its segments, or fills the width on phones', () => {
  expect(Object.values(SegmentedControlWidth)).toEqual(['content', 'equal', 'full-on-phone']);
});
