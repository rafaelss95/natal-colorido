import type { LiveAnswer, LiveProblem } from '#source/live-site';
import { closeLiveIssue, openLiveIssue, undoLastMerge, waitForDeploy } from '#source/live-report';
import { LiveProblemKind, liveProblems, problemList } from '#source/live-site';
import { runCommand } from '#source/shell';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const MAXIMUM_ATTEMPT_COUNT = 3;
const PAUSE_IN_SECONDS = 20;
const TIMEOUT_IN_MILLISECONDS = 30_000;
const isReporting = process.argv.includes('--report');
const isAfterMerge = isReporting && process.env.GITHUB_EVENT_NAME === 'push';
const root = process.cwd();

async function answerOf(address: string): Promise<LiveAnswer> {
  try {
    const response = await fetch(address, {
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
    });
    return { status: response.status, text: await response.text() };
  } catch {
    return { status: 0, text: '' };
  }
}

async function lastingProblems(attemptNumber = 1): Promise<ReadonlyArray<LiveProblem>> {
  const problems = await liveProblems(answerOf, productionUrl(siteAddress), new Date());
  if (problems.length === 0 || attemptNumber === MAXIMUM_ATTEMPT_COUNT) {
    return problems;
  }
  runCommand({ parameters: [String(PAUSE_IN_SECONDS)], program: 'sleep', root });
  return lastingProblems(attemptNumber + 1);
}

if (isAfterMerge) {
  waitForDeploy(root);
}
const problems = await lastingProblems();
const isSiteBroken = problems.some(({ kind }) => kind === LiveProblemKind.SITE);
for (const { text } of problems) {
  process.stdout.write(`${text}\n`);
}
if (isReporting && problems.length === 0) {
  closeLiveIssue(root);
} else if (isReporting) {
  openLiveIssue(root, problemList(problems));
}
if (isAfterMerge && isSiteBroken) {
  undoLastMerge(root, problemList(problems));
}
process.exitCode = problems.length === 0 ? 0 : 1;
