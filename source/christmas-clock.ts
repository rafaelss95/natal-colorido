const BRASILIA_TIME_ZONE = 'America/Sao_Paulo';
const CHRISTMAS_DAY_NUMBER = 25;
export const DECEMBER_MONTH_NUMBER = 12;
const MILLISECONDS_PER_DAY_COUNT = 86_400_000;
const MILLISECONDS_PER_SECOND_COUNT = 1000;
const SECONDS_PER_DAY_COUNT = 86_400;
const SECONDS_PER_HOUR_COUNT = 3600;
const SECONDS_PER_MINUTE_COUNT = 60;
const brasiliaFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  hour: 'numeric',
  hourCycle: 'h23',
  minute: 'numeric',
  month: 'numeric',
  second: 'numeric',
  timeZone: BRASILIA_TIME_ZONE,
  year: 'numeric',
});

export function christmasClock(now: Date): ChristmasClock {
  const today = brasiliaDate(now);
  const isAfterChristmas =
    today.monthNumber === DECEMBER_MONTH_NUMBER && today.dayNumber > CHRISTMAS_DAY_NUMBER;
  const christmasYearNumber = isAfterChristmas ? today.yearNumber + 1 : today.yearNumber;
  const christmasWallTime = Date.UTC(
    christmasYearNumber,
    DECEMBER_MONTH_NUMBER - 1,
    CHRISTMAS_DAY_NUMBER,
  );
  const estimatedChristmas = christmasWallTime - offsetInMilliseconds(now);
  const christmas = christmasWallTime - offsetInMilliseconds(new Date(estimatedChristmas));
  const todayWallTime = Date.UTC(today.yearNumber, today.monthNumber - 1, today.dayNumber);
  const isDecember = today.monthNumber === DECEMBER_MONTH_NUMBER;
  const remainingSecondCount = Math.floor(
    Math.max(0, christmas - now.getTime()) / MILLISECONDS_PER_SECOND_COUNT,
  );
  return {
    christmasYearNumber,
    dayOfDecemberNumber: isDecember ? today.dayNumber : 0,
    daysUntilChristmasCount: Math.round(
      (christmasWallTime - todayWallTime) / MILLISECONDS_PER_DAY_COUNT,
    ),
    isChristmas: isDecember && today.dayNumber === CHRISTMAS_DAY_NUMBER,
    isInSeason: isDecember && today.dayNumber <= CHRISTMAS_DAY_NUMBER,
    remaining: {
      days: Math.floor(remainingSecondCount / SECONDS_PER_DAY_COUNT),
      hours: Math.floor((remainingSecondCount % SECONDS_PER_DAY_COUNT) / SECONDS_PER_HOUR_COUNT),
      minutes: Math.floor(
        (remainingSecondCount % SECONDS_PER_HOUR_COUNT) / SECONDS_PER_MINUTE_COUNT,
      ),
      seconds: remainingSecondCount % SECONDS_PER_MINUTE_COUNT,
    },
  };
}

function brasiliaDate(date: Date): BrasiliaDate {
  const values = new Map<string, number>();
  for (const { type, value } of brasiliaFormat.formatToParts(date)) {
    values.set(type, Number(value));
  }
  return {
    dayNumber: values.get('day') ?? 1,
    hourNumber: values.get('hour') ?? 0,
    minuteNumber: values.get('minute') ?? 0,
    monthNumber: values.get('month') ?? 1,
    secondNumber: values.get('second') ?? 0,
    yearNumber: values.get('year') ?? date.getUTCFullYear(),
  };
}

function offsetInMilliseconds(date: Date): number {
  const wall = brasiliaDate(date);
  const wallTime = Date.UTC(
    wall.yearNumber,
    wall.monthNumber - 1,
    wall.dayNumber,
    wall.hourNumber,
    wall.minuteNumber,
    wall.secondNumber,
  );
  return (
    wallTime -
    Math.floor(date.getTime() / MILLISECONDS_PER_SECOND_COUNT) * MILLISECONDS_PER_SECOND_COUNT
  );
}

type BrasiliaDate = {
  dayNumber: number;
  hourNumber: number;
  minuteNumber: number;
  monthNumber: number;
  secondNumber: number;
  yearNumber: number;
};

type ChristmasClock = {
  christmasYearNumber: number;
  dayOfDecemberNumber: number;
  daysUntilChristmasCount: number;
  isChristmas: boolean;
  isInSeason: boolean;
  remaining: CountdownParts;
};

type CountdownParts = { days: number; hours: number; minutes: number; seconds: number };
