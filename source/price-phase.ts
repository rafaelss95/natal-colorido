import { christmasClock } from "#source/christmas-clock.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { ebook } from "#source/ebook.ts";

export enum PricePhase {
  LAST_DAY = "last-day",
  LAST_DAYS = "last-days",
  OFFER = "offer",
  REGULAR = "regular",
}

const CENTS_PER_REAL_COUNT = 100;
const LAST_DAY_NUMBER = 24;
const LAST_DAYS_START_DAY_NUMBER = 21;
const PERCENT_COUNT = 100;
const priceFormat = new Intl.NumberFormat("pt-BR", { currency: "BRL", style: "currency" });
export const discountPercentNumber = Math.round(
  (1 - ebook.offerPriceInCents / ebook.regularPriceInCents) * PERCENT_COUNT,
);
export const offerPhases = [PricePhase.LAST_DAY, PricePhase.LAST_DAYS, PricePhase.OFFER] as const;
export const phaseTexts = {
  adventEyebrow: {
    [PricePhase.LAST_DAY]: copy.text.deadlineLastDay,
    [PricePhase.LAST_DAYS]: copy.text.deadlineLastDays,
    [PricePhase.OFFER]: copy.text.untilDecember24,
    [PricePhase.REGULAR]: copy.text.adventEyebrowRegular,
  },
  adventOffer: {
    [PricePhase.LAST_DAY]: copy.text.adventOfferLastDay,
    [PricePhase.LAST_DAYS]: copy.text.adventOfferLastDays,
    [PricePhase.OFFER]: copy.text.adventOffer,
    [PricePhase.REGULAR]: null,
  },
  offerLabel: {
    [PricePhase.LAST_DAY]: copy.text.offerLabelLastDay,
    [PricePhase.LAST_DAYS]: copy.text.offerLabelLastDays,
    [PricePhase.OFFER]: copy.text.christmasOfferLabel,
    [PricePhase.REGULAR]: copy.text.priceLabel,
  },
  price: {
    [PricePhase.LAST_DAY]: copy.text.price,
    [PricePhase.LAST_DAYS]: copy.text.price,
    [PricePhase.OFFER]: copy.text.price,
    [PricePhase.REGULAR]: copy.text.compareAtPrice,
  },
  priceNote: {
    [PricePhase.LAST_DAY]: copy.text.priceNoteLastDay,
    [PricePhase.LAST_DAYS]: copy.text.priceNoteLastDays,
    [PricePhase.OFFER]: copy.text.priceNote,
    [PricePhase.REGULAR]: null,
  },
  pricePerPage: {
    [PricePhase.LAST_DAY]: pricePerPageText(ebook.offerPriceInCents),
    [PricePhase.LAST_DAYS]: pricePerPageText(ebook.offerPriceInCents),
    [PricePhase.OFFER]: pricePerPageText(ebook.offerPriceInCents),
    [PricePhase.REGULAR]: pricePerPageText(ebook.regularPriceInCents),
  },
} as const satisfies Readonly<Record<string, PhaseTexts>>;

export function pricePhaseOn(now: Date): PricePhase {
  const { dayOfDecemberNumber } = christmasClock(now);
  if (dayOfDecemberNumber === 0 || dayOfDecemberNumber > LAST_DAY_NUMBER) {
    return PricePhase.REGULAR;
  }
  if (dayOfDecemberNumber === LAST_DAY_NUMBER) {
    return PricePhase.LAST_DAY;
  }
  if (dayOfDecemberNumber >= LAST_DAYS_START_DAY_NUMBER) {
    return PricePhase.LAST_DAYS;
  }
  return PricePhase.OFFER;
}

export function formattedPrice(priceInCents: number): string {
  return priceFormat.format(priceInCents / CENTS_PER_REAL_COUNT).replaceAll(" ", " ");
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

function pricePerPageText(priceInCents: number): string {
  const pageCount = ebook.pageCount ?? 1;
  return formatCopyText(copy.text.pricePerPage, {
    price: formattedPrice(Math.round(priceInCents / pageCount)),
  });
}

export type PhaseGroup = {
  phases: PricePhase[];
  text: string;
};

export type PhaseTexts = Readonly<Record<PricePhase, string | null>>;
