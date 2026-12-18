import {
  closeLiveIssue,
  closeUndo,
  hasDeployEnded,
  isDeployed,
  openLiveIssue,
  undoLastMerge,
} from '#source/live-report';
import { lastingProblems, problemsNow } from '#source/live-request';
import { hasSiteProblem, problemList, slowDeployProblem } from '#source/live-site';

const isReporting = process.argv.includes('--report');
const isAfterMerge = isReporting && process.env.GITHUB_EVENT_NAME === 'push';
const root = process.cwd();

const isWorkingBeforeDeploy =
  isAfterMerge && !isDeployed(root) && !hasSiteProblem(await problemsNow());
const deployProblems = isReporting && !hasDeployEnded(root) ? [slowDeployProblem] : [];
const problems = [deployProblems, await lastingProblems(root)].flat();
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
