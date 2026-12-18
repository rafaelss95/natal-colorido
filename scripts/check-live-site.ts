import { appendFileSync } from 'node:fs';
import type { LiveAnswer, LiveProblem } from '#source/live-site';
import { CHECKOUT_URL } from '#source/checkout-link';
import { LiveProblemKind, checkoutProblems, livePages, pageProblems } from '#source/live-site';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const NO_ANSWER_STATUS_NUMBER = 0;
const TIMEOUT_IN_MILLISECONDS = 30_000;
const siteUrl = productionUrl(siteAddress);

async function answerOf(address: string): Promise<LiveAnswer> {
  try {
    const response = await fetch(address, {
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
    });
    return { status: response.status, text: await response.text() };
  } catch {
    return { status: NO_ANSWER_STATUS_NUMBER, text: '' };
  }
}

async function currentProblems(): Promise<ReadonlyArray<LiveProblem>> {
  const problems = await Promise.all([
    ...livePages.map(async (page) =>
      pageProblems(page, await answerOf(new URL(page.path, siteUrl).href)),
    ),
    answerOf(CHECKOUT_URL).then((answer) => checkoutProblems(answer, new Date())),
  ]);
  return problems.flat();
}

const problems = await currentProblems();
const isSiteBroken = problems.some((problem) => problem.kind === LiveProblemKind.SITE);
if (process.env.GITHUB_OUTPUT != null) {
  appendFileSync(process.env.GITHUB_OUTPUT, `is-site-broken=${String(isSiteBroken)}\n`);
}
for (const { text } of problems) {
  process.stdout.write(`- ${text}\n`);
}
process.exitCode = problems.length === 0 ? 0 : 1;
