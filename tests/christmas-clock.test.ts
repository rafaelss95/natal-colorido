import { expect, test } from 'vitest';
import { christmasClock } from '#source/christmas-clock';

const CHRISTMAS_EVE_DAY_NUMBER = 24;

test('the countdown runs on Brasilia time', () => {
  expect(christmasClock(new Date('2026-12-15T15:00:00Z'))).toStrictEqual({
    christmasYearNumber: 2026,
    dayOfDecemberNumber: 15,
    isChristmas: false,
    isInSeason: true,
    remaining: { days: 9, hours: 12, minutes: 0, seconds: 0 },
  });
});

test('the day before Christmas lasts until midnight in Brasilia', () => {
  const eve = christmasClock(new Date('2026-12-25T02:30:15Z'));
  expect(eve.dayOfDecemberNumber).toBe(CHRISTMAS_EVE_DAY_NUMBER);
  expect(eve.isChristmas).toBe(false);
  expect(eve.remaining).toStrictEqual({ days: 0, hours: 0, minutes: 29, seconds: 45 });
  const christmas = christmasClock(new Date('2026-12-25T03:00:00Z'));
  expect(christmas.isChristmas).toBe(true);
  expect(christmas.remaining).toStrictEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test('outside December the countdown points at the next Christmas', () => {
  const afterChristmas = christmasClock(new Date('2026-12-26T12:00:00Z'));
  expect(afterChristmas.isInSeason).toBe(false);
  expect(afterChristmas.remaining).toStrictEqual({ days: 363, hours: 15, minutes: 0, seconds: 0 });
  const november = christmasClock(new Date('2026-11-30T12:00:00Z'));
  expect(november.dayOfDecemberNumber).toBe(0);
  expect(november.remaining).toStrictEqual({ days: 24, hours: 15, minutes: 0, seconds: 0 });
});
