import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, expect, test, vi } from 'vitest';
import {
  closeLiveIssue,
  closeUndo,
  hasDeployEnded,
  openLiveIssue,
  undoLastMerge,
} from '#source/live-report';
import { undoBranchName } from '#source/undo-branch';
import { writeTree } from '#tests/temporary-files';

const EXECUTABLE_MODE_NUMBER = 0o755;
const LOG_NAME = 'calls.txt';

beforeEach(() => {
  vi.stubEnv('GITHUB_REPOSITORY_OWNER', 'owner');
  for (const role of ['AUTHOR', 'COMMITTER']) {
    vi.stubEnv(`GIT_${role}_EMAIL`, 'someone@example.com');
    vi.stubEnv(`GIT_${role}_NAME`, 'Someone');
  }
});

function callsOf(root: string): string {
  const path = join(root, LOG_NAME);
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

function git(root: string, parameters: ReadonlyArray<string>): string {
  return execFileSync('git', [...parameters], { cwd: root, encoding: 'utf8' });
}

function publish(root: string): string {
  const originRoot = writeTree({});
  git(originRoot, ['init', '--bare']);
  git(root, ['remote', 'add', 'origin', originRoot]);
  git(root, ['push', 'origin', 'main']);
  return originRoot;
}

function repository(answers: GitHubAnswers): string {
  const { checkStatus = '', issueNumber = '', pullRequestExitCode = 0, undoNumber = '' } = answers;
  const root = writeTree({
    '.gitignore': `programs\n${LOG_NAME}\n`,
    'page.txt': 'works\n',
    'programs/gh': [
      '#!/bin/sh',
      `printf '%s\\n' "$*" >> ${LOG_NAME}`,
      'case "$1 $2" in',
      `  "issue list") echo "${issueNumber}" ;;`,
      `  "pr list") echo "${undoNumber}" ;;`,
      `  "pr create") exit ${String(pullRequestExitCode)} ;;`,
      `  api*) echo "${checkStatus}" ;;`,
      'esac',
      '',
    ].join('\n'),
  });
  chmodSync(join(root, 'programs', 'gh'), EXECUTABLE_MODE_NUMBER);
  vi.stubEnv('PATH', `${join(root, 'programs')}:${process.env.PATH ?? ''}`);
  git(root, ['init', '--initial-branch', 'main']);
  git(root, ['add', '--all']);
  git(root, ['commit', '--message', 'start']);
  writeFileSync(join(root, 'page.txt'), 'broken\n');
  git(root, ['commit', '--all', '--message', 'feat: a new page (#9)']);
  return root;
}

test('a problem opens one issue, and the next one edits it', () => {
  const firstRoot = repository({});
  openLiveIssue(firstRoot, '- / answers 404');
  expect(callsOf(firstRoot)).toContain('issue create --assignee=owner --body=- / answers 404');
  const secondRoot = repository({ issueNumber: '7' });
  openLiveIssue(secondRoot, '- / answers 500');
  expect(callsOf(secondRoot)).toContain('issue edit 7 --body - / answers 500');
  expect(callsOf(secondRoot)).not.toContain('issue create');
});

test('the issue closes once everything is right', () => {
  const root = repository({ issueNumber: '7' });
  closeLiveIssue(root);
  expect(callsOf(root)).toContain('issue close 7');
});

test('a merge that broke the site is undone in a pull request, once', () => {
  const root = repository({});
  const originRoot = publish(root);
  undoLastMerge(root, '- / answers 404');
  expect(readFileSync(join(root, 'page.txt'), 'utf8')).toBe('works\n');
  expect(callsOf(root)).toContain('--title=revert: feat: a new page (#9)');
  expect(git(originRoot, ['log', '--format=%s', '--glob=refs/heads/revert/*', '-2'])).toBe(
    'ci: start the checks of the undo\nrevert: feat: a new page (#9)\n',
  );
  git(root, ['switch', 'main']);
  const calls = callsOf(root);
  undoLastMerge(root, '- / answers 404');
  expect(callsOf(root)).toBe(calls);
});

test('a merge is not undone once another one is on main', () => {
  const root = repository({});
  publish(root);
  git(root, ['switch', '--detach', 'HEAD~1']);
  undoLastMerge(root, '- / answers 404');
  expect(callsOf(root)).not.toContain('pr create');
});

test('the undo closes once the site works again', () => {
  const root = repository({ undoNumber: '12' });
  closeUndo(root);
  const commit = git(root, ['rev-parse', 'HEAD']).trim();
  expect(callsOf(root)).toContain(`pr list --head=${undoBranchName(commit)}`);
  expect(callsOf(root)).toContain('pr close 12');
  const quietRoot = repository({});
  closeUndo(quietRoot);
  expect(callsOf(quietRoot)).not.toContain('pr close');
});

test('an issue asks for the undo when the pull request cannot be opened', () => {
  const root = repository({ pullRequestExitCode: 1 });
  publish(root);
  undoLastMerge(root, '- / answers 404');
  expect(callsOf(root)).toContain('--title=Undo the last merge by hand');
});

test('the watch starts after the deploy of the commit', () => {
  const root = repository({ checkStatus: 'completed' });
  expect(hasDeployEnded(root)).toBe(true);
  expect(callsOf(root)).toContain(git(root, ['rev-parse', 'HEAD']).trim());
});

type GitHubAnswers = {
  checkStatus?: string;
  issueNumber?: string;
  pullRequestExitCode?: number;
  undoNumber?: string;
};
