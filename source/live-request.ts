import type { LiveAnswer, LiveProblem } from '#source/live-site';
import { liveProblems } from '#source/live-site';
import { runCommand } from '#source/shell';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const MAXIMUM_ATTEMPT_COUNT = 3;
const PAUSE_IN_SECONDS = 20;
const TIMEOUT_IN_MILLISECONDS = 30_000;

export async function lastingProblems(
  root: string,
  attemptNumber = 1,
): Promise<ReadonlyArray<LiveProblem>> {
  const problems = await problemsNow();
  if (problems.length === 0 || attemptNumber === MAXIMUM_ATTEMPT_COUNT) {
    return problems;
  }
  runCommand({ parameters: [String(PAUSE_IN_SECONDS)], program: 'sleep', root });
  return lastingProblems(root, attemptNumber + 1);
}

export function problemsNow(): Promise<ReadonlyArray<LiveProblem>> {
  return liveProblems(answerOf, productionUrl(siteAddress), new Date());
}

async function answerOf(address: string): Promise<LiveAnswer> {
  try {
    const response = await fetch(address, {
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
    });
    return { status: response.status, text: await response.text() };
  } catch {
    return { status: 0, text: '' };
  }
}
