export function conflictingBranches(
  pullRequests: ReadonlyArray<ListedPullRequest>,
): ReadonlyArray<string> {
  const branches: string[] = [];
  for (const { headRefName, isCrossRepository, isDraft, mergeable } of pullRequests) {
    if (isCrossRepository || isDraft || mergeable !== 'CONFLICTING') {
      continue;
    }
    branches.push(headRefName);
  }
  return branches;
}

export function isMergeabilityKnown(pullRequests: ReadonlyArray<ListedPullRequest>): boolean {
  return pullRequests.every(({ mergeable }) => mergeable !== 'UNKNOWN');
}

export type ListedPullRequest = {
  headRefName: string;
  isCrossRepository: boolean;
  isDraft: boolean;
  mergeable: string;
};
