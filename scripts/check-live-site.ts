import type { LiveProblem } from '#source/live-site';
import {
  closeLiveIssue,
  closeUndo,
  hasDeployEnded,
  isDeployed,
  openLiveIssue,
  undoLastMerge,
} from '#source/live-report';
import { problemsNow } from '#source/live-request';
import { hasSiteProblem, problemList, slowDeployProblem } from '#source/live-site';
import { runCommand } from '#source/shell';

const MAXIMUM_ATTEMPT_COUNT = 3;
const PAUSE_IN_SECONDS = 20;
const isReporting = process.argv.includes('--report');
const isAfterMerge = isReporting && process.env.GITHUB_EVENT_NAME === 'push';
const root = process.cwd();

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
