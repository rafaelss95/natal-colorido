import { hasWorkToPush, screenshotChangesOf } from '#source/branch-update';
import { SAME_LOOK_TEXT, screenshotReport } from '#source/screenshot-report';
import { commandText, isCommandSuccessful, runCommand } from '#source/shell';

const branch = process.env.BRANCH ?? '';
const branchRef = `origin/${branch}`;
const repository = process.env.GITHUB_REPOSITORY ?? '';
const root = process.cwd();
const isPushing = hasWorkToPush(root, branchRef);
const afterRef = commandText({
  parameters: ['rev-parse', isPushing ? 'HEAD' : branchRef],
  program: 'git',
  root,
});
const report = screenshotReport({ ...screenshotChangesOf(root, afterRef), afterRef, repository });
const pullRequestNumber = commandText({
  parameters: ['pr', 'list', '--head', branch, '--json', 'number', '--jq', '.[].number'],
  program: 'gh',
  root,
});
const commentParameters = ['pr', 'comment', pullRequestNumber, '--edit-last'];
if (pullRequestNumber.length === 0) {
  process.stdout.write('no pull request to comment on\n');
} else if (report == null) {
  isCommandSuccessful({
    parameters: [commentParameters, ['--body', SAME_LOOK_TEXT]].flat(),
    program: 'gh',
    root,
  });
} else {
  runCommand({
    parameters: [commentParameters, ['--body', report, '--create-if-none']].flat(),
    program: 'gh',
    root,
  });
}
if (isPushing) {
  runCommand({ parameters: ['push', 'origin', `HEAD:${branch}`], program: 'git', root });
}
