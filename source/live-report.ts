import { commandLines, commandText, isCommandSuccessful, runCommand } from '#source/shell';

const DEPLOY_CHECK_PREFIX = 'Workers Builds';
const ISSUE_TITLE = 'The live site needs attention';
const MAXIMUM_ATTEMPT_COUNT = 60;
const PAUSE_IN_SECONDS = 10;
const WORKFLOW_FILE_NAME = 'check-live-site.yml';

export function closeLiveIssue(root: string): void {
  for (const number of liveIssueNumbers(root)) {
    gh(root, ['issue', 'close', number, '--comment', 'The site and the checkout are right again.']);
  }
}

export function openLiveIssue(root: string, body: string): void {
  const [number] = liveIssueNumbers(root);
  if (number == null) {
    openIssue(root, ISSUE_TITLE, body);
    return;
  }
  gh(root, ['issue', 'edit', number, '--body', body]);
}

export function undoLastMerge(root: string, body: string): void {
  if (!wasLastCheckSuccessful(root)) {
    process.stdout.write('the site was already broken before this merge\n');
    return;
  }
  const commit = lastCommit(root);
  const branch = `revert/${commit}`;
  const subject = commandText({ parameters: ['log', '-1', '--format=%s'], program: 'git', root });
  const title = `revert: ${subject}`;
  runCommand({ parameters: ['switch', '--create', branch], program: 'git', root });
  runCommand({ parameters: ['revert', '--no-commit', 'HEAD'], program: 'git', root });
  runCommand({ parameters: ['commit', '--message', title], program: 'git', root });
  const hasOpened =
    isCommandSuccessful({ parameters: ['push', 'origin', branch], program: 'git', root }) &&
    isCommandSuccessful({
      parameters: ['pr', 'create', '--base=main', `--body=${body}`, `--title=${title}`],
      program: 'gh',
      root,
    });
  if (!hasOpened) {
    openIssue(root, 'Undo the last merge by hand', `${commit} broke the site.\n\n${body}`);
  }
}

export function waitForDeploy(root: string, attemptNumber = 1): void {
  const filter = `.check_runs[] | select(.name | startswith("${DEPLOY_CHECK_PREFIX}")) | .status`;
  const status = commandText({
    parameters: [
      'api',
      `repos/{owner}/{repo}/commits/${lastCommit(root)}/check-runs`,
      '--jq',
      filter,
    ],
    program: 'gh',
    root,
  });
  if (status === 'completed') {
    return;
  } else if (attemptNumber === MAXIMUM_ATTEMPT_COUNT) {
    throw new Error('The deploy did not finish in 10 minutes');
  }
  runCommand({ parameters: [String(PAUSE_IN_SECONDS)], program: 'sleep', root });
  waitForDeploy(root, attemptNumber + 1);
}

function gh(root: string, parameters: ReadonlyArray<string>): void {
  runCommand({ parameters, program: 'gh', root });
}

function lastCommit(root: string): string {
  return commandText({ parameters: ['rev-parse', 'HEAD'], program: 'git', root });
}

function liveIssueNumbers(root: string): ReadonlyArray<string> {
  const filter = `.[] | select(.title == "${ISSUE_TITLE}") | .number`;
  return commandLines({
    parameters: ['issue', 'list', '--json=number,title', '--limit=100', '--jq', filter],
    program: 'gh',
    root,
  });
}

function openIssue(root: string, title: string, body: string): void {
  const owner = process.env.GITHUB_REPOSITORY_OWNER ?? '@me';
  gh(root, ['issue', 'create', `--assignee=${owner}`, `--body=${body}`, `--title=${title}`]);
}

function wasLastCheckSuccessful(root: string): boolean {
  const conclusion = commandText({
    parameters: [
      'run',
      'list',
      '--branch=main',
      '--jq=.[0].conclusion',
      '--json=conclusion',
      '--limit=1',
      '--status=completed',
      `--workflow=${WORKFLOW_FILE_NAME}`,
    ],
    program: 'gh',
    root,
  });
  return conclusion === 'success';
}
