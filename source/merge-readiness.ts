import { isConventionalCommitSubject } from '#source/checks/commit-type';
import { undoBranchName } from '#source/undo-branch';

export enum CheckState {
  FAILED = 'failed',
  PASSED = 'passed',
  RUNNING = 'running',
}

const ALL_CHECKS_NAME = 'all-checks';
const LATEST_START_TEXT = '9999';
const MERGEABLE_STATE_NAME = 'MERGEABLE';
const MERGE_JOB_NAME = 'merge';
const REVERT_TITLE_PREFIX = 'revert';
const COMPLETED_STATUS_NAME = 'COMPLETED';
const QUEUED_STATUS_NAME = 'QUEUED';
const passingConclusions = new Set<string>(['NEUTRAL', 'SKIPPED', 'SUCCESS']);

export function checkState(contexts: ReadonlyArray<CheckContext>): CheckState {
  let isRunning = false;
  for (const { conclusion, state, status } of latestContexts(contexts)) {
    const result = conclusion ?? state;
    if ((status != null && status !== COMPLETED_STATUS_NAME) || result === 'PENDING') {
      isRunning = true;
      continue;
    }
    if (result == null || !passingConclusions.has(result)) {
      return CheckState.FAILED;
    }
  }
  return isRunning ? CheckState.RUNNING : CheckState.PASSED;
}

export function hasHiddenPage(totalCount: number | null, shownCount: number): boolean {
  return totalCount != null && totalCount > shownCount;
}

export function requiredRun(runs: ReadonlyArray<CheckContext>, workflowName: string): CheckContext {
  const [run = { name: workflowName, status: QUEUED_STATUS_NAME }] = runs;
  return run;
}

export function waitingReasons(
  pullRequest: PullRequest,
  { ciState, commit, isSiteBroken, liveSiteState }: MainBranch,
): ReadonlyArray<string> {
  const {
    contexts,
    hasUnreadPage,
    headRefName,
    isCrossRepository,
    isDraft,
    mergeable,
    openThreadCount,
    title,
  } = pullRequest;
  const isUndo = headRefName === undoBranchName(commit);
  const hasPassedAllChecks = latestContexts(contexts).some(
    ({ conclusion, name }) => name === ALL_CHECKS_NAME && conclusion === 'SUCCESS',
  );
  const reasons = [
    { isWaiting: isDraft, text: 'it is a draft' },
    { isWaiting: isCrossRepository, text: 'it comes from another repository' },
    {
      isWaiting: !isConventionalCommitSubject(title),
      text: 'its title is not a Conventional Commit',
    },
    {
      isWaiting: !isUndo && title.startsWith(REVERT_TITLE_PREFIX),
      text: 'a person decides on a revert',
    },
    {
      isWaiting: isUndo && !isSiteBroken,
      text: 'the live site works, so there is nothing to undo',
    },
    {
      isWaiting: !isUndo && ciState !== CheckState.PASSED,
      text: `the CI of main ${stateText(ciState)}`,
    },
    {
      isWaiting: !isUndo && liveSiteState !== CheckState.PASSED,
      text: `the check of the live site ${stateText(liveSiteState)}`,
    },
    { isWaiting: mergeable !== MERGEABLE_STATE_NAME, text: 'it conflicts with main' },
    { isWaiting: checkState(contexts) !== CheckState.PASSED, text: 'a check failed or still runs' },
    { isWaiting: !hasPassedAllChecks, text: `${ALL_CHECKS_NAME} did not pass` },
    { isWaiting: hasUnreadPage, text: 'it has more checks or comments than one page' },
    { isWaiting: !isUndo && openThreadCount > 0, text: 'a review comment is open' },
  ];
  return reasons.flatMap(({ isWaiting, text }) => (isWaiting ? [text] : []));
}

function latestContexts(contexts: ReadonlyArray<CheckContext>): ReadonlyArray<CheckContext> {
  const latest = new Map<string, CheckContext>();
  for (const context of contexts) {
    const name = context.name ?? context.context ?? '';
    const previous = latest.get(name);
    if (name === MERGE_JOB_NAME || (previous != null && startOf(context) < startOf(previous))) {
      continue;
    }
    latest.set(name, context);
  }
  return [...latest.values()];
}

function stateText(state: CheckState): string {
  return state === CheckState.RUNNING ? 'still runs' : state;
}

function startOf({ startedAt, status }: CheckContext): string {
  if (startedAt != null) {
    return startedAt;
  }
  return status == null || status === COMPLETED_STATUS_NAME ? '' : LATEST_START_TEXT;
}

export type CheckContext = {
  conclusion?: string | null;
  context?: string;
  name?: string;
  startedAt?: string | null;
  state?: string;
  status?: string;
};

export type MainBranch = {
  ciState: CheckState;
  commit: string;
  isSiteBroken: boolean;
  liveSiteState: CheckState;
};

export type PullRequest = {
  contexts: ReadonlyArray<CheckContext>;
  hasUnreadPage: boolean;
  headRefName: string;
  isCrossRepository: boolean;
  isDraft: boolean;
  mergeable: string;
  openThreadCount: number;
  title: string;
};
