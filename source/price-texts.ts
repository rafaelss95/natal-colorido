import {
  copy,
  exitOfferPriceText,
  exitOfferPriceTitle,
  exitOfferText,
  priceNote,
  priceNoteLastDays,
  pricePerPage,
} from '#source/copy';
import { gameDrawings } from '#source/game-drawings';
import { OFFER_LAST_DAY_NUMBER, PricePhase } from '#source/offer-calendar';
import { CENTS_PER_REAL_COUNT, prices } from '#source/prices';

const priceFormat = new Intl.NumberFormat('pt-BR', { currency: 'BRL', style: 'currency' });
export const OFFER_PRICE_TEXT = formattedPrice(prices.offerInCents);
export const REGULAR_PRICE_TEXT = formattedPrice(prices.regularInCents);
export const phaseTexts = {
  exitOfferText: offerTexts(
    exitOfferPriceText(
      gameDrawings.length,
      formattedPrice(prices.regularInCents - prices.offerInCents),
    ),
    exitOfferText(gameDrawings.length),
  ),
  exitOfferTitle: offerTexts(
    exitOfferPriceTitle(OFFER_LAST_DAY_NUMBER + 1),
    copy.text.exitOfferTitle,
  ),
  offerLabel: {
    [PricePhase.LAST_DAY]: copy.text.offerLabelLastDay,
    [PricePhase.LAST_DAYS]: copy.text.offerLabelLastDays,
    [PricePhase.OFFER]: copy.text.christmasOfferLabel,
    [PricePhase.REGULAR]: copy.text.priceLabel,
  },
  price: offerTexts(OFFER_PRICE_TEXT, REGULAR_PRICE_TEXT),
  priceNote: {
    [PricePhase.LAST_DAY]: copy.text.priceNoteLastDay,
    [PricePhase.LAST_DAYS]: priceNoteLastDays(OFFER_LAST_DAY_NUMBER),
    [PricePhase.OFFER]: priceNote(OFFER_LAST_DAY_NUMBER),
    [PricePhase.REGULAR]: null,
  },
  pricePerPage: offerTexts(
    pricePerPage(formattedPrice(prices.offerPerDrawingInCents)),
    pricePerPage(formattedPrice(prices.regularPerDrawingInCents)),
  ),
} as const satisfies Readonly<Record<string, PhaseTexts>>;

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

function offerTexts(offerText: string, regularText: string): Readonly<Record<PricePhase, string>> {
  return {
    [PricePhase.LAST_DAY]: offerText,
    [PricePhase.LAST_DAYS]: offerText,
    [PricePhase.OFFER]: offerText,
    [PricePhase.REGULAR]: regularText,
  };
}

type PhaseGroup = { phases: PricePhase[]; text: string };

export type PhaseTexts = Readonly<Record<PricePhase, string | null>>;
