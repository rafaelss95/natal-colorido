import { christmasClock } from '#source/christmas-clock';
import { copy, priceNote, priceNoteLastDays, pricePerPage } from '#source/copy';
import { prices } from '#source/prices';

export enum PricePhase {
  LAST_DAY = 'last-day',
  LAST_DAYS = 'last-days',
  OFFER = 'offer',
  REGULAR = 'regular',
}

const CENTS_PER_REAL_COUNT = 100;
const DECEMBER_MONTH_TEXT = '12';
const LAST_DAYS_START_DAY_NUMBER = 21;
export const OFFER_LAST_DAY_NUMBER = 24;
const priceFormat = new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' });
export const offerPriceText = formattedPrice(prices.offerInCents);
export const regularPriceText = formattedPrice(prices.regularInCents);
export const offerPhases = [PricePhase.LAST_DAY, PricePhase.LAST_DAYS, PricePhase.OFFER] as const;
export const phaseTexts = {
  offerLabel: {
    [PricePhase.LAST_DAY]: copy.text.offerLabelLastDay,
    [PricePhase.LAST_DAYS]: copy.text.offerLabelLastDays,
    [PricePhase.OFFER]: copy.text.christmasOfferLabel,
    [PricePhase.REGULAR]: copy.text.priceLabel,
  },
  price: {
    [PricePhase.LAST_DAY]: offerPriceText,
    [PricePhase.LAST_DAYS]: offerPriceText,
    [PricePhase.OFFER]: offerPriceText,
    [PricePhase.REGULAR]: regularPriceText,
  },
  priceNote: {
    [PricePhase.LAST_DAY]: copy.text.priceNoteLastDay,
    [PricePhase.LAST_DAYS]: priceNoteLastDays(OFFER_LAST_DAY_NUMBER),
    [PricePhase.OFFER]: priceNote(OFFER_LAST_DAY_NUMBER),
    [PricePhase.REGULAR]: null,
  },
  pricePerPage: {
    [PricePhase.LAST_DAY]: pricePerPage(formattedPrice(prices.offerPerDrawingInCents)),
    [PricePhase.LAST_DAYS]: pricePerPage(formattedPrice(prices.offerPerDrawingInCents)),
    [PricePhase.OFFER]: pricePerPage(formattedPrice(prices.offerPerDrawingInCents)),
    [PricePhase.REGULAR]: pricePerPage(formattedPrice(prices.regularPerDrawingInCents)),
  },
} as const satisfies Readonly<Record<string, PhaseTexts>>;

export function pricePhaseOn(now: Date): PricePhase {
  const { dayOfDecemberNumber } = christmasClock(now);
  if (dayOfDecemberNumber === 0 || dayOfDecemberNumber > OFFER_LAST_DAY_NUMBER) {
    return PricePhase.REGULAR;
  }
  if (dayOfDecemberNumber === OFFER_LAST_DAY_NUMBER) {
    return PricePhase.LAST_DAY;
  }
  if (dayOfDecemberNumber >= LAST_DAYS_START_DAY_NUMBER) {
    return PricePhase.LAST_DAYS;
  }
  return PricePhase.OFFER;
}

export function offerLastDayText(now: Date): string {
  const { christmasYearNumber } = christmasClock(now);
  return `${christmasYearNumber}-${DECEMBER_MONTH_TEXT}-${OFFER_LAST_DAY_NUMBER}`;
}

export function formattedPrice(priceInCents: number): string {
  return priceFormat.format(priceInCents / CENTS_PER_REAL_COUNT).replaceAll(' ', ' ');
}

export function phaseGroups(texts: PhaseTexts): ReadonlyArray<PhaseGroup> {
  const groups: PhaseGroup[] = [];
  for (const phase of Object.values(PricePhase)) {
    const text = texts[phase];
    if (text == null) {
      continue;
    }
    const group = groups.find((candidate) => candidate.text === text);
    if (group == null) {
      groups.push({ phases: [phase], text });
      continue;
    }
    group.phases.push(phase);
  }
  return groups;
}

export type PhaseGroup = { phases: PricePhase[]; text: string };

export type PhaseTexts = Readonly<Record<PricePhase, string | null>>;
