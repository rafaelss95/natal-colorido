import { hasWorkToPush, screenshotChangesOf } from '#source/branch-update';
import { SAME_LOOK_TEXT, screenshotReport } from '#source/screenshot-report';
import { commandLines, commandText, isCommandSuccessful, runCommand } from '#source/shell';

const branch = process.env.BRANCH ?? '';
const branchRef = `origin/${branch}`;
const repository = process.env.GITHUB_REPOSITORY ?? '';
const root = process.cwd();

function pullRequestNumbers(): ReadonlyArray<string> {
  try {
    return commandLines({
      parameters: [
        'pr',
        'list',
        `--head=${branch}`,
        '--jq=.[] | select(.isCrossRepository | not) | .number',
        '--json=isCrossRepository,number',
      ],
      program: 'gh',
      root,
    });
  } catch {
    return [];
  }
}

const isPushing = hasWorkToPush(root, branchRef);
const afterRef = commandText({
  parameters: ['rev-parse', isPushing ? 'HEAD' : branchRef],
  program: 'git',
  root,
});
const report = screenshotReport({ ...screenshotChangesOf(root, afterRef), afterRef, repository });
const commentParameters =
  report == null
    ? ['--body', SAME_LOOK_TEXT, '--edit-last']
    : ['--body', report, '--create-if-none', '--edit-last'];
for (const pullRequestNumber of pullRequestNumbers()) {
  const hasCommented = isCommandSuccessful({
    parameters: ['pr', 'comment', pullRequestNumber, ...commentParameters],
    program: 'gh',
    root,
  });
  process.stdout.write(`#${pullRequestNumber} ${hasCommented ? 'has' : 'has no'} comment\n`);
}
if (isPushing) {
  runCommand({ parameters: ['push', 'origin', `HEAD:${branch}`], program: 'git', root });
}
