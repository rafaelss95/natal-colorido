import { christmasClock } from '#source/christmas-clock';

export enum PricePhase {
  LAST_DAY = 'last-day',
  LAST_DAYS = 'last-days',
  OFFER = 'offer',
  REGULAR = 'regular',
}

const DECEMBER_MONTH_TEXT = '12';
const LAST_DAYS_START_DAY_NUMBER = 21;
export const OFFER_LAST_DAY_NUMBER = 24;
export const offerPhases = [PricePhase.LAST_DAY, PricePhase.LAST_DAYS, PricePhase.OFFER] as const;

export function offerLastDayText(now: Date): string {
  const { christmasYearNumber } = christmasClock(now);
  return `${christmasYearNumber}-${DECEMBER_MONTH_TEXT}-${OFFER_LAST_DAY_NUMBER}`;
}

export function pricePhaseOn(now: Date): PricePhase {
  const { dayOfDecemberNumber } = christmasClock(now);
  if (dayOfDecemberNumber === 0 || dayOfDecemberNumber > OFFER_LAST_DAY_NUMBER) {
    return PricePhase.REGULAR;
  } else if (dayOfDecemberNumber === OFFER_LAST_DAY_NUMBER) {
    return PricePhase.LAST_DAY;
  } else if (dayOfDecemberNumber >= LAST_DAYS_START_DAY_NUMBER) {
    return PricePhase.LAST_DAYS;
  }
  return PricePhase.OFFER;
}
