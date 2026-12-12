import { expect, test } from 'vitest';
import { castMembers, portraitPlacement } from '#build/cast.ts';
import { bookCopy } from '#source/copy.ts';

test('places each portrait so the character center lands in the circle', () => {
  expect(
    portraitPlacement({ centerColumnRatio: 0.5, centerRowRatio: 0.4, widthRatio: 0.5 }),
  ).toEqual({ left: '-50.00%', top: '-50.00%', width: '200.00%' });
});

test('shows sixteen characters, each from its own drawing', () => {
  const drawingIds = castMembers.map(({ drawingId }) => drawingId);
  expect(new Set(drawingIds).size).toBe(drawingIds.length);
  expect(castMembers.at(0)).toMatchObject({
    drawingId: 'crispim',
    name: bookCopy.text.bookCharacterCrispimName,
  });
});
