import { execFileSync } from 'node:child_process';
import type { CheckContext, PullRequest } from '#source/merge-readiness';
import { lastingProblems } from '#source/live-request';
import { hasSiteProblem } from '#source/live-site';
import { mergeMessage } from '#source/merge-message';
import {
  CheckState,
  checkState,
  hasHiddenPage,
  requiredRun,
  waitingReasons,
} from '#source/merge-readiness';

const OPEN_PULL_REQUESTS_QUERY = `query($name: String!, $owner: String!) {
  repository(name: $name, owner: $owner) {
    pullRequests(baseRefName: "main", first: 100, orderBy: { direction: ASC, field: CREATED_AT }, states: OPEN) { nodes {
      body headRefName headRefOid isCrossRepository isDraft mergeable number title
      commits(last: 1) { nodes { commit { statusCheckRollup { contexts(first: 100) { totalCount nodes {
        ... on CheckRun { conclusion name startedAt status }
        ... on StatusContext { context state }
      } } } } } }
      reviewThreads(first: 100) { nodes { isResolved } totalCount }
    } }
  }
}`;
const PULL_REQUESTS_FILTER = `[.data.repository.pullRequests.nodes[] | . + {
  checkTotalCount: (.commits.nodes[0].commit.statusCheckRollup.contexts.totalCount // null),
  contexts: (.commits.nodes[0].commit.statusCheckRollup.contexts.nodes // []),
  openThreadCount: ([.reviewThreads.nodes[] | select(.isResolved | not)] | length),
  shownCheckCount: ((.commits.nodes[0].commit.statusCheckRollup.contexts.nodes // []) | length),
  shownThreadCount: ((.reviewThreads.nodes // []) | length),
  threadTotalCount: (.reviewThreads.totalCount // null)
}]`;
const RUNS_FILTER = `[.[] | {
  conclusion: (.conclusion | ascii_upcase), name: .workflowName, status: (.status | ascii_upcase)
}]`;
const mainCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const repository = process.env.GITHUB_REPOSITORY ?? '';
const [owner = '', name = ''] = repository.split('/');

function gh(parameters: ReadonlyArray<string>, token = process.env.GH_TOKEN): string {
  return execFileSync('gh', [...parameters], {
    encoding: 'utf8',
    env: { ...process.env, GH_TOKEN: token },
  });
}

function mainState(workflowName: string): CheckState {
  const text = gh([
    'run',
    'list',
    '--branch=main',
    `--commit=${mainCommit}`,
    '--json=conclusion,status,workflowName',
    '--limit=1',
    `--jq=${RUNS_FILTER}`,
    `--workflow=${workflowName}`,
  ]);
  const runs = JSON.parse(text) as ReadonlyArray<CheckContext>;
  return checkState([requiredRun(runs, workflowName)]);
}

function hasMerged({ body, headRefOid, number, title }: OpenPullRequest): boolean {
  const token = process.env.MERGE_TOKEN ?? '';
  if (token.length === 0) {
    process.stdout.write(`#${String(number)} stays open, since MERGE_TOKEN is empty\n`);
    return false;
  }
  const fields = [
    'merge_method=squash',
    `commit_title=${title} (#${String(number)})`,
    `commit_message=${mergeMessage(body)}`,
    `sha=${headRefOid}`,
  ].flatMap((field) => ['--raw-field', field]);
  const address = `repos/${repository}/pulls/${String(number)}/merge`;
  try {
    gh(['api', '--method', 'PUT', address, fields].flat(), token);
    return true;
  } catch {
    process.stdout.write(`#${String(number)} was refused by GitHub and waits for a person\n`);
    return false;
  }
}

const pullRequestsText = gh([
  'api',
  'graphql',
  `--jq=${PULL_REQUESTS_FILTER}`,
  `--raw-field=name=${name}`,
  `--raw-field=owner=${owner}`,
  `--raw-field=query=${OPEN_PULL_REQUESTS_QUERY}`,
]);
const liveSiteState = mainState('Check the live site');
const mainBranch = {
  ciState: mainState('CI'),
  commit: mainCommit,
  isSiteBroken:
    liveSiteState === CheckState.FAILED && hasSiteProblem(await lastingProblems(process.cwd())),
  liveSiteState,
};
const candidates = (JSON.parse(pullRequestsText) as ReadonlyArray<ListedPullRequest>).map(
  (listed) => {
    const pullRequest = openPullRequest(listed);
    return { pullRequest, reasons: waitingReasons(pullRequest, mainBranch) };
  },
);
for (const { pullRequest, reasons } of candidates) {
  const state = reasons.length === 0 ? 'is ready' : `waits: ${reasons.join(', ')}`;
  process.stdout.write(`#${String(pullRequest.number)} ${state}\n`);
}
if (gh(['api', `repos/${repository}/commits/main`, '--jq=.sha']).trim() === mainCommit) {
  candidates.some(({ pullRequest, reasons }) => reasons.length === 0 && hasMerged(pullRequest));
} else {
  process.stdout.write('main moved on, so the next run decides\n');
}

function openPullRequest({
  checkTotalCount,
  shownCheckCount,
  shownThreadCount,
  threadTotalCount,
  ...pullRequest
}: ListedPullRequest): OpenPullRequest {
  return {
    ...pullRequest,
    hasUnreadPage:
      hasHiddenPage(checkTotalCount, shownCheckCount) ||
      hasHiddenPage(threadTotalCount, shownThreadCount),
  };
}

type ListedPullRequest = Omit<PullRequest, 'hasUnreadPage'> & MergeInput & PageCounts;

type MergeInput = { body: string; headRefOid: string; number: number };

type OpenPullRequest = MergeInput & PullRequest;

type PageCounts = {
  checkTotalCount: number | null;
  shownCheckCount: number;
  shownThreadCount: number;
  threadTotalCount: number | null;
};
