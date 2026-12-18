import { expect, test } from 'vitest';
import { conflictingBranches, isMergeabilityKnown } from '#source/conflicting-branches';

const conflicting = {
  headRefName: 'fix/notice',
  isCrossRepository: false,
  isDraft: false,
  mergeable: 'CONFLICTING',
} as const;

test('only an open branch of this repository that conflicts is updated', () => {
  expect(
    conflictingBranches([
      conflicting,
      { ...conflicting, headRefName: 'draft', isDraft: true },
      { ...conflicting, headRefName: 'fork', isCrossRepository: true },
      { ...conflicting, headRefName: 'clean', mergeable: 'MERGEABLE' },
    ]),
  ).toEqual(['fix/notice']);
});

test('a branch may still be waiting for GitHub to compare it with main', () => {
  expect(isMergeabilityKnown([conflicting])).toBe(true);
  expect(isMergeabilityKnown([conflicting, { ...conflicting, mergeable: 'UNKNOWN' }])).toBe(false);
});
