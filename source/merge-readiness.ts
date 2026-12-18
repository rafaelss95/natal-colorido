export enum CheckState {
  FAILED = 'failed',
  PASSED = 'passed',
  RUNNING = 'running',
}

export enum MergeableState {
  CONFLICTING = 'CONFLICTING',
  MERGEABLE = 'MERGEABLE',
  UNKNOWN = 'UNKNOWN',
}

const ALL_CHECKS_NAME = 'all-checks';
const MERGE_JOB_NAME = 'merge';
const REVERT_TITLE_PREFIX = 'revert';
const passingConclusions = new Set<string>(['NEUTRAL', 'SKIPPED', 'SUCCESS']);

export function checkState(contexts: ReadonlyArray<CheckContext>): CheckState {
  let isRunning = false;
  for (const { conclusion, state, status } of latestContexts(contexts)) {
    const result = conclusion ?? state;
    if ((status != null && status !== 'COMPLETED') || result === 'PENDING') {
      isRunning = true;
      continue;
    }
    if (result == null || !passingConclusions.has(result)) {
      return CheckState.FAILED;
    }
  }
  return isRunning ? CheckState.RUNNING : CheckState.PASSED;
}

export function waitingReasons(pullRequest: PullRequest): ReadonlyArray<string> {
  const { contexts, isCrossRepository, isDraft, mergeable, openThreadCount, title } = pullRequest;
  const hasPassedAllChecks = contexts.some(
    ({ conclusion, name }) => name === ALL_CHECKS_NAME && conclusion === 'SUCCESS',
  );
  const reasons = [
    { isWaiting: isDraft, text: 'it is a draft' },
    { isWaiting: isCrossRepository, text: 'it comes from another repository' },
    { isWaiting: title.startsWith(REVERT_TITLE_PREFIX), text: 'a person decides on a revert' },
    { isWaiting: mergeable !== MergeableState.MERGEABLE, text: 'it conflicts with main' },
    { isWaiting: checkState(contexts) !== CheckState.PASSED, text: 'a check failed or still runs' },
    { isWaiting: !hasPassedAllChecks, text: `${ALL_CHECKS_NAME} did not pass` },
    { isWaiting: openThreadCount > 0, text: 'a review comment is open' },
  ];
  return reasons.flatMap(({ isWaiting, text }) => (isWaiting ? [text] : []));
}

function latestContexts(contexts: ReadonlyArray<CheckContext>): ReadonlyArray<CheckContext> {
  const latest = new Map<string, CheckContext>();
  for (const context of contexts) {
    const name = context.name ?? context.context ?? '';
    const { startedAt = '' } = latest.get(name) ?? {};
    if (name === MERGE_JOB_NAME || (context.startedAt ?? '') < startedAt) {
      continue;
    }
    latest.set(name, context);
  }
  return [...latest.values()];
}

export type CheckContext = {
  conclusion?: string | null;
  context?: string;
  name?: string;
  startedAt?: string;
  state?: string;
  status?: string;
};

export type PullRequest = {
  contexts: ReadonlyArray<CheckContext>;
  isCrossRepository: boolean;
  isDraft: boolean;
  mergeable: MergeableState;
  openThreadCount: number;
  title: string;
};
