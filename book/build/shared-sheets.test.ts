import { expect, test } from 'vitest';
import { pageGroups } from '#build/shared-sheets';

const PAGE_ITEM_COUNT = 2;
const items = ['crispim', 'rubi', 'algodao', 'mel', 'tico'] as const;

test('splits items into pages and keeps the last page short', () => {
  expect(pageGroups(items, PAGE_ITEM_COUNT)).toStrictEqual([
    ['crispim', 'rubi'],
    ['algodao', 'mel'],
    ['tico'],
  ]);
  expect(pageGroups([], PAGE_ITEM_COUNT)).toStrictEqual([]);
});
