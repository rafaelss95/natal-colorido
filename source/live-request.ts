import type { LiveAnswer, LiveProblem } from '#source/live-site';
import { liveProblems } from '#source/live-site';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const TIMEOUT_IN_MILLISECONDS = 30_000;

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
