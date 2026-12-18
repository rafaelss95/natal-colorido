import { expect, test } from 'vitest';
import type { MainBranch, PullRequest } from '#source/merge-readiness';
import {
  CheckState,
  checkState,
  hasHiddenPage,
  requiredRun,
  waitingReasons,
} from '#source/merge-readiness';
import { undoBranchName } from '#source/undo-branch';

const working: MainBranch = {
  ciState: CheckState.PASSED,
  commit: '4ddc354',
  liveSiteState: CheckState.PASSED,
};
const ready: PullRequest = {
  contexts: [
    { conclusion: 'SUCCESS', name: 'all-checks', status: 'COMPLETED' },
    { conclusion: 'NEUTRAL', name: 'Cursor Bugbot', status: 'COMPLETED' },
    { context: 'Workers Builds', state: 'SUCCESS' },
  ],
  hasUnreadPage: false,
  headRefName: 'fix/lower-notice',
  isCrossRepository: false,
  isDraft: false,
  mergeable: 'MERGEABLE',
  openThreadCount: 0,
  title: 'fix: lower the notice',
};
const undo: PullRequest = {
  ...ready,
  headRefName: undoBranchName(working.commit),
  title: 'revert: fix: lower the notice',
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
  expect(waitingReasons(ready, working)).toEqual([]);
});

test('a pull request waits for each thing that is still open', () => {
  expect(waitingReasons({ ...ready, isDraft: true }, working)).toEqual(['it is a draft']);
  expect(waitingReasons({ ...ready, isCrossRepository: true }, working)).toEqual([
    'it comes from another repository',
  ]);
  expect(waitingReasons({ ...ready, title: 'Lower the notice' }, working)).toEqual([
    'its title is not a Conventional Commit',
  ]);
  expect(waitingReasons({ ...ready, title: 'revert: fix: lower the notice' }, working)).toEqual([
    'a person decides on a revert',
  ]);
  expect(waitingReasons({ ...ready, mergeable: 'CONFLICTING' }, working)).toEqual([
    'it conflicts with main',
  ]);
  const shownCount = 100;
  expect(
    waitingReasons({ ...ready, hasUnreadPage: hasHiddenPage(shownCount + 1, shownCount) }, working),
  ).toEqual(['it has more checks or comments than one page']);
  expect(hasHiddenPage(shownCount, shownCount)).toBe(false);
  expect(hasHiddenPage(null, 0)).toBe(false);
  expect(waitingReasons({ ...ready, openThreadCount: 1 }, working)).toEqual([
    'a review comment is open',
  ]);
  expect(waitingReasons({ ...ready, contexts: [] }, working)).toEqual(['all-checks did not pass']);
});

test('a pull request waits while main is broken or still runs', () => {
  expect(waitingReasons(ready, { ...working, ciState: CheckState.RUNNING })).toEqual([
    'the CI of main still runs',
  ]);
  expect(waitingReasons(ready, { ...working, liveSiteState: CheckState.FAILED })).toEqual([
    'the check of the live site failed',
  ]);
});

test('the undo of the last merge is ready only while the live site fails', () => {
  const broken = { ...working, ciState: CheckState.FAILED, liveSiteState: CheckState.FAILED };
  expect(waitingReasons(undo, broken)).toEqual([]);
  expect(waitingReasons({ ...undo, openThreadCount: 1 }, broken)).toEqual([]);
  expect(waitingReasons({ ...undo, contexts: [] }, broken)).toEqual(['all-checks did not pass']);
  for (const liveSiteState of [CheckState.PASSED, CheckState.RUNNING]) {
    expect(waitingReasons(undo, { ...broken, liveSiteState })).toEqual([
      'the live site did not fail, so there is nothing to undo',
    ]);
  }
  expect(waitingReasons(undo, { ...broken, commit: '786cce9' })).toContain(
    'a person decides on a revert',
  );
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
  expect(waitingReasons({ ...ready, contexts: [passed, queued] }, working)).toEqual(waiting);
  expect(waitingReasons({ ...ready, contexts: [queued, passed] }, working)).toEqual(waiting);
  const failed = { ...passed, conclusion: 'FAILURE', startedAt: '2026-12-18T11:00:00Z' };
  expect(waitingReasons({ ...ready, contexts: [passed, failed] }, working)).toEqual(waiting);
  expect(waitingReasons({ ...ready, contexts: [failed, passed] }, working)).toEqual(waiting);
  const earlier = { ...failed, startedAt: '2026-12-18T09:00:00Z' };
  expect(waitingReasons({ ...ready, contexts: [earlier, passed] }, working)).toEqual([]);
  expect(waitingReasons({ ...ready, contexts: [passed, earlier] }, working)).toEqual([]);
});
