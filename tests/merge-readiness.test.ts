import { expect, test } from 'vitest';
import type { PullRequest } from '#source/merge-readiness';
import {
  CheckState,
  checkState,
  hasHiddenPage,
  requiredRun,
  waitingReasons,
} from '#source/merge-readiness';

const ready: PullRequest = {
  contexts: [
    { conclusion: 'SUCCESS', name: 'all-checks', status: 'COMPLETED' },
    { conclusion: 'NEUTRAL', name: 'Cursor Bugbot', status: 'COMPLETED' },
    { context: 'Workers Builds', state: 'SUCCESS' },
  ],
  hasUnreadPage: false,
  isCrossRepository: false,
  isDraft: false,
  mergeable: 'MERGEABLE',
  openThreadCount: 0,
  title: 'fix: lower the notice',
};

test('a missing run counts as still running', () => {
  const passed = { conclusion: 'SUCCESS', name: 'CI', status: 'COMPLETED' };
  expect(checkState([requiredRun([], 'CI')])).toBe(CheckState.RUNNING);
  expect(checkState([requiredRun([passed], 'CI')])).toBe(CheckState.PASSED);
  expect(checkState([requiredRun([{ ...passed, conclusion: 'FAILURE' }], 'CI')])).toBe(
    CheckState.FAILED,
  );
});

test('a pull request with everything passed and answered is ready', () => {
  expect(waitingReasons(ready)).toEqual([]);
});

test('a pull request waits for each thing that is still open', () => {
  expect(waitingReasons({ ...ready, isDraft: true })).toEqual(['it is a draft']);
  expect(waitingReasons({ ...ready, isCrossRepository: true })).toEqual([
    'it comes from another repository',
  ]);
  expect(waitingReasons({ ...ready, title: 'Lower the notice' })).toEqual([
    'its title is not a Conventional Commit',
  ]);
  expect(waitingReasons({ ...ready, title: 'revert: fix: lower the notice' })).toEqual([
    'a person decides on a revert',
  ]);
  expect(waitingReasons({ ...ready, mergeable: 'CONFLICTING' })).toEqual([
    'it conflicts with main',
  ]);
  const shownCount = 100;
  expect(
    waitingReasons({ ...ready, hasUnreadPage: hasHiddenPage(shownCount + 1, shownCount) }),
  ).toEqual(['it has more checks or comments than one page']);
  expect(hasHiddenPage(shownCount, shownCount)).toBe(false);
  expect(hasHiddenPage(null, 0)).toBe(false);
  expect(waitingReasons({ ...ready, openThreadCount: 1 })).toEqual(['a review comment is open']);
  expect(waitingReasons({ ...ready, contexts: [] })).toEqual(['all-checks did not pass']);
});

test('one failed check fails them all and one running check keeps them running', () => {
  const running = { conclusion: null, name: 'update', status: 'IN_PROGRESS' };
  const failed = { conclusion: 'CANCELLED', name: 'browser', status: 'COMPLETED' };
  expect(checkState([running, ready.contexts].flat())).toBe(CheckState.RUNNING);
  expect(checkState([running, failed])).toBe(CheckState.FAILED);
  expect(checkState([{ context: 'Workers Builds', state: 'PENDING' }])).toBe(CheckState.RUNNING);
  expect(checkState([])).toBe(CheckState.PASSED);
});

test('only the last run of a check counts, and the merge job never waits for itself', () => {
  const first = { conclusion: 'FAILURE', name: 'check', startedAt: '2026-12-18T10:00:00Z' };
  const second = { conclusion: 'SUCCESS', name: 'check', startedAt: '2026-12-18T11:00:00Z' };
  const merging = { conclusion: null, name: 'merge', status: 'IN_PROGRESS' };
  expect(checkState([second, first, merging])).toBe(CheckState.PASSED);
  const queued = { conclusion: null, name: 'check', startedAt: null, status: 'QUEUED' };
  expect(checkState([queued, second])).toBe(CheckState.RUNNING);
  expect(checkState([second, queued])).toBe(CheckState.RUNNING);
});

test('all-checks has to pass in its latest run, including one that has not started', () => {
  const passed = {
    conclusion: 'SUCCESS',
    name: 'all-checks',
    startedAt: '2026-12-18T10:00:00Z',
    status: 'COMPLETED',
  };
  const queued = { conclusion: null, name: 'all-checks', startedAt: null, status: 'QUEUED' };
  const waiting = ['a check failed or still runs', 'all-checks did not pass'];
  expect(waitingReasons({ ...ready, contexts: [passed, queued] })).toEqual(waiting);
  expect(waitingReasons({ ...ready, contexts: [queued, passed] })).toEqual(waiting);
  const failed = { ...passed, conclusion: 'FAILURE', startedAt: '2026-12-18T11:00:00Z' };
  expect(waitingReasons({ ...ready, contexts: [passed, failed] })).toEqual(waiting);
  expect(waitingReasons({ ...ready, contexts: [failed, passed] })).toEqual(waiting);
  const earlier = { ...failed, startedAt: '2026-12-18T09:00:00Z' };
  expect(waitingReasons({ ...ready, contexts: [earlier, passed] })).toEqual([]);
  expect(waitingReasons({ ...ready, contexts: [passed, earlier] })).toEqual([]);
});
