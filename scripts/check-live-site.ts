import type { LiveAnswer, LiveProblem } from '#source/live-site';
import {
  closeLiveIssue,
  closeUndo,
  hasDeployEnded,
  isDeployed,
  openLiveIssue,
  undoLastMerge,
} from '#source/live-report';
import { LiveProblemKind, liveProblems, problemList, slowDeployProblem } from '#source/live-site';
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

function hasSiteProblem(problems: ReadonlyArray<LiveProblem>): boolean {
  return problems.some(({ kind }) => kind === LiveProblemKind.SITE);
}

function problemsNow(): Promise<ReadonlyArray<LiveProblem>> {
  return liveProblems(answerOf, productionUrl(siteAddress), new Date());
}

async function lastingProblems(attemptNumber = 1): Promise<ReadonlyArray<LiveProblem>> {
  const problems = await problemsNow();
  if (problems.length === 0 || attemptNumber === MAXIMUM_ATTEMPT_COUNT) {
    return problems;
  }
  runCommand({ parameters: [String(PAUSE_IN_SECONDS)], program: 'sleep', root });
  return lastingProblems(attemptNumber + 1);
}

const isWorkingBeforeDeploy =
  isAfterMerge && !isDeployed(root) && !hasSiteProblem(await problemsNow());
const deployProblems = isReporting && !hasDeployEnded(root) ? [slowDeployProblem] : [];
const problems = [deployProblems, await lastingProblems()].flat();
for (const { text } of problems) {
  process.stdout.write(`${text}\n`);
}
if (isReporting && problems.length === 0) {
  closeLiveIssue(root);
} else if (isReporting) {
  openLiveIssue(root, problemList(problems));
}
if (isReporting && !hasSiteProblem(problems)) {
  closeUndo(root);
} else if (isWorkingBeforeDeploy) {
  undoLastMerge(root, problemList(problems));
}
process.exitCode = problems.length === 0 ? 0 : 1;
