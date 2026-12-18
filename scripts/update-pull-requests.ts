import type { ListedPullRequest } from '#source/conflicting-branches';
import { conflictingBranches, isMergeabilityKnown } from '#source/conflicting-branches';
import { commandText, runCommand } from '#source/shell';

const MAXIMUM_ATTEMPT_COUNT = 12;
const PAUSE_IN_SECONDS = 10;
const root = process.cwd();

function listedPullRequests(attemptNumber = 1): ReadonlyArray<ListedPullRequest> {
  const text = commandText({
    parameters: [
      'pr',
      'list',
      '--base=main',
      '--json=headRefName,isCrossRepository,isDraft,mergeable',
      '--limit=100',
    ],
    program: 'gh',
    root,
  });
  const pullRequests = JSON.parse(text) as ReadonlyArray<ListedPullRequest>;
  if (isMergeabilityKnown(pullRequests) || attemptNumber === MAXIMUM_ATTEMPT_COUNT) {
    return pullRequests;
  }
  runCommand({ parameters: [String(PAUSE_IN_SECONDS)], program: 'sleep', root });
  return listedPullRequests(attemptNumber + 1);
}

for (const branch of conflictingBranches(listedPullRequests())) {
  process.stdout.write(`${branch} conflicts with main\n`);
  runCommand({
    parameters: [
      'workflow',
      'run',
      'update-generated-files.yml',
      `--raw-field=branch=${branch}`,
      '--ref=main',
    ],
    program: 'gh',
    root,
  });
}
