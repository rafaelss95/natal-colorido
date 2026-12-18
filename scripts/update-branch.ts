import { BOT_NAME, bringMainIn, commitChanges, lastAuthor } from '#source/branch-update';
import { runCommand, setStepOutput } from '#source/shell';

const DELIVERED_FILE_NAME = 'book/delivered-files.json';
const branch = process.env.BRANCH ?? '';
const branchRef = `origin/${branch}`;
const isPullRequest = process.env.GITHUB_EVENT_NAME === 'pull_request';
const root = process.cwd();

function runScript(name: string): void {
  runCommand({ parameters: ['run', name], program: 'npm', root });
}

function updateBranch(): void {
  runCommand({
    parameters: ['switch', '--discard-changes', '--force-create', branch, branchRef],
    program: 'git',
    root,
  });
  bringMainIn(root);
  runCommand({ parameters: ['ci'], program: 'npm', root });
  runCommand({
    parameters: ['playwright', 'install', '--with-deps', 'chromium', 'webkit'],
    program: 'npx',
    root,
  });
  runScript('generated');
  const generatedPaths = commitChanges(root, '.', 'chore: make the generated files again');
  setStepOutput('has-new-delivered-files', String(generatedPaths.includes(DELIVERED_FILE_NAME)));
  runScript('build');
  runScript('test:browser:update');
  commitChanges(root, 'tests/browser/screenshots', 'test: update the browser screenshots');
}

if (isPullRequest && lastAuthor(root, branchRef) === BOT_NAME) {
  process.stdout.write('the last commit is already an update\n');
} else {
  updateBranch();
}
