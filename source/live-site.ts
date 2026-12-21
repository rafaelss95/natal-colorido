import { CHECKOUT_URL } from '#source/checkout-link';
import { GAME_PATH, NUMBERED_BOOK_PATH } from '#source/game-drawings';
import { PricePhase, pricePhaseOn } from '#source/offer-calendar';
import { formattedPrice } from '#source/price-texts';
import { prices } from '#source/prices';

export enum LiveProblemKind {
  CHECKOUT = 'checkout',
  DEPLOY = 'deploy',
  SITE = 'site',
}

export const slowDeployProblem: LiveProblem = {
  kind: LiveProblemKind.DEPLOY,
  text: 'The deploy of the last merge did not end in 10 minutes',
};
const SUCCESS_STATUS_NUMBER = 200;
export const livePages = [
  { neededTexts: [], path: '/crispim.pdf' },
  { neededTexts: [], path: '/share-image.jpg' },
  { neededTexts: ['data-part="game-painting"'], path: GAME_PATH },
  { neededTexts: [], path: NUMBERED_BOOK_PATH },
  { neededTexts: ['mailto:'], path: '/privacidade/' },
  { neededTexts: ['data-part="buy-button"', CHECKOUT_URL], path: '/' },
] as const satisfies ReadonlyArray<LivePage>;

export function checkoutPriceInCents(html: string): number | null {
  const [, code = ''] = /\/(\w+)$/u.exec(CHECKOUT_URL) ?? [];
  const [, cents] = new RegExp(`"${code}","[^"]*",(\\d+),`, 'u').exec(html) ?? [];
  return cents == null ? null : Number(cents);
}

export function checkoutProblems(answer: LiveAnswer, now: Date): ReadonlyArray<LiveProblem> {
  const kind = LiveProblemKind.CHECKOUT;
  if (answer.status !== SUCCESS_STATUS_NUMBER) {
    return [{ kind, text: `The checkout page answers ${String(answer.status)}` }];
  }
  const checkoutPrice = checkoutPriceInCents(answer.text);
  if (checkoutPrice == null) {
    return [{ kind, text: 'The price of the checkout page could not be read' }];
  }
  const sitePrice = sitePriceInCents(now);
  if (checkoutPrice === sitePrice) {
    return [];
  }
  return [
    {
      kind,
      text: `The site shows ${formattedPrice(sitePrice)} and the checkout charges ${formattedPrice(checkoutPrice)}. Change the price on the checkout platform`,
    },
  ];
}

export function hasSiteProblem(problems: ReadonlyArray<LiveProblem>): boolean {
  return problems.some(({ kind }) => kind === LiveProblemKind.SITE);
}

export function pageProblems(page: LivePage, answer: LiveAnswer): ReadonlyArray<LiveProblem> {
  const kind = LiveProblemKind.SITE;
  if (answer.status !== SUCCESS_STATUS_NUMBER) {
    return [{ kind, text: `${page.path} answers ${String(answer.status)}` }];
  }
  const problems: LiveProblem[] = [];
  for (const neededText of page.neededTexts) {
    if (answer.text.includes(neededText)) {
      continue;
    }
    problems.push({ kind, text: `${page.path} does not contain ${neededText}` });
  }
  return problems;
}

export async function liveProblems(
  answerOf: (address: string) => Promise<LiveAnswer>,
  siteAddress: string,
  now: Date,
): Promise<ReadonlyArray<LiveProblem>> {
  const problems = await Promise.all([
    ...livePages.map(async (page) =>
      pageProblems(page, await answerOf(new URL(page.path, siteAddress).href)),
    ),
    answerOf(CHECKOUT_URL).then((answer) => checkoutProblems(answer, now)),
  ]);
  return problems.flat();
}

export function problemList(problems: ReadonlyArray<LiveProblem>): string {
  return problems.map(({ text }) => `- ${text}`).join('\n');
}

function sitePriceInCents(now: Date): number {
  return pricePhaseOn(now) === PricePhase.REGULAR ? prices.regularInCents : prices.offerInCents;
}

export type LiveAnswer = { status: number; text: string };

export type LivePage = { neededTexts: ReadonlyArray<string>; path: string };

export type LiveProblem = { kind: LiveProblemKind; text: string };
