import { expect, test } from 'vitest';
import { workflowProblems } from '#source/checks/workflow-rules.ts';

test('a pull request workflow skips drafts and cancels older runs', () => {
  const valid = [
    'on:',
    '  pull_request:',
    '    types:',
    '      - opened',
    '      - synchronize',
    '      - reopened',
    '      - ready_for_review',
    'concurrency:',
    '  cancel-in-progress: true',
    'jobs:',
    '  check:',
    '    if: github.event.pull_request.draft == false',
    '',
  ].join('\n');
  expect(workflowProblems('ci.yml', valid)).toEqual([]);
  const invalid = [
    'on:',
    '  pull_request:',
    '    types:',
    '      - opened',
    'jobs:',
    '  check:',
    '    runs-on: ubuntu-latest',
    '',
  ].join('\n');
  expect(workflowProblems('ci.yml', invalid)).toEqual([
    'ci.yml pull_request trigger is missing ready_for_review',
    'ci.yml pull_request trigger is missing reopened',
    'ci.yml pull_request trigger is missing synchronize',
    'ci.yml does not cancel the older run',
    'ci.yml job check runs on a draft pull request',
  ]);
  expect(workflowProblems('ci.yml', 'on:\n  push:\n')).toEqual([]);
  expect(workflowProblems('notes.md', invalid)).toEqual([]);
});
