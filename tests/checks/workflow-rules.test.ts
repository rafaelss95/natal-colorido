import { expect, test } from 'vitest';
import { workflowProblems } from '#source/checks/workflow-rules';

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

test('the npm steps between two setup steps run in alphabetical order', () => {
  const steps = [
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
    '    steps:',
    '      - run: npm ci',
    '      - run: npm run lint',
    '      - run: npm run check:source',
    '      - run: npm test',
    '      - run: npm run build',
    '      - run: npm run check:lighthouse',
    '      - run: npm run test:browser',
    '',
  ].join('\n');
  expect(workflowProblems('ci.yml', steps)).toEqual([
    'ci.yml job check runs npm run lint, npm run check:source, npm test out of alphabetical order',
  ]);
  expect(
    workflowProblems(
      'ci.yml',
      steps.replace(
        'npm run lint\n      - run: npm run check:source',
        'npm run check:source\n      - run: npm run lint',
      ),
    ),
  ).toEqual([]);
});

test('the job that sums up the checks waits for every other job', () => {
  const steps = [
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
    '  all-checks:',
    '    if: always() && github.event.pull_request.draft == false',
    '    needs:',
    '      - check',
    '  browser:',
    '    if: github.event.pull_request.draft == false',
    '  check:',
    '    if: github.event.pull_request.draft == false',
    '',
  ].join('\n');
  expect(workflowProblems('ci.yml', steps)).toEqual([
    'ci.yml job all-checks does not wait for browser',
  ]);
});

const MERGE_WORKFLOW = '.github/workflows/merge-pull-requests.yml';
const ownerToken = `MERGE_TOKEN: ${'$'}{{ secrets.GENERATED_FILES_TOKEN }}`;

function reviewWorkflow(eventName: string): string {
  return [
    'on:',
    `  ${eventName}:`,
    '    types:',
    '      - created',
    'jobs:',
    '  merge:',
    '    steps:',
    '      - run: npm run merge:pull-request',
    '        env:',
    `          ${ownerToken}`,
    '',
  ].join('\n');
}

test('the merge workflow checks out main and ignores a review comment', () => {
  const workflow = reviewWorkflow('pull_request_review_comment');
  expect(workflowProblems(MERGE_WORKFLOW, workflow)).toEqual([
    `${MERGE_WORKFLOW} passes GENERATED_FILES_TOKEN to pull_request_review_comment, and that event runs the pull request workflow`,
    `${MERGE_WORKFLOW} has to check out main while it can read GENERATED_FILES_TOKEN`,
  ]);
  const withCheckout = `${workflow}          ref: main\n`;
  expect(workflowProblems(MERGE_WORKFLOW, withCheckout)).toEqual([
    `${MERGE_WORKFLOW} passes GENERATED_FILES_TOKEN to pull_request_review_comment, and that event runs the pull request workflow`,
  ]);
  const onMain = withCheckout.replace(
    '  pull_request_review_comment:\n    types:\n      - created\n',
    '  schedule:\n    - cron: 37 * * * *\n',
  );
  expect(workflowProblems(MERGE_WORKFLOW, onMain)).toEqual([]);
});

test('a review comment cannot receive the merge token from any workflow', () => {
  expect(
    workflowProblems('update-generated-files.yml', reviewWorkflow('pull_request_review')),
  ).toEqual([
    'update-generated-files.yml passes GENERATED_FILES_TOKEN to pull_request_review, and that event runs the pull request workflow',
  ]);
});

test('another workflow can still pass the token to a pull request event', () => {
  const pullRequest = [
    'on:',
    '  pull_request:',
    '    types:',
    '      - opened',
    '      - ready_for_review',
    '      - reopened',
    '      - synchronize',
    'concurrency:',
    '  cancel-in-progress: true',
    'jobs:',
    '  merge:',
    '    if: github.event.pull_request.draft == false',
    '        env:',
    `          ${ownerToken}`,
    '          ref: main',
    '',
  ].join('\n');
  expect(workflowProblems(MERGE_WORKFLOW, pullRequest)).toEqual([
    `${MERGE_WORKFLOW} passes GENERATED_FILES_TOKEN to pull_request, and that event runs the pull request workflow`,
  ]);
  expect(workflowProblems('update-generated-files.yml', pullRequest)).toEqual([]);
});

test('a workflow calls a script instead of carrying code', () => {
  const steps = [
    'on:',
    '  push:',
    'jobs:',
    '  check:',
    '    steps:',
    '      - run: npm ci',
    `      - run: npx playwright install ${'$'}{{ matrix.isPhone && 'webkit' || 'chromium' }}`,
    '      - run: |',
    '          echo hello',
    '      - name: Push',
    '        run: git add . && git push',
    '      - run: echo "$(date)"',
    '',
  ].join('\n');
  expect(workflowProblems('watch.yml', steps)).toEqual([
    'watch.yml:8 has code in the workflow, move it to scripts',
    'watch.yml:11 has code in the workflow, move it to scripts',
    'watch.yml:12 has code in the workflow, move it to scripts',
  ]);
});
