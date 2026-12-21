const EVEN_DIVISOR = 2;
const EXACT_FRACTION_DIGIT_COUNT = 60;
const ROUNDING_TIE_FRACTION = 0.5;
const TENTH = 0.1;
const TENTHS_TIE_DIGIT = '5';
const TRAILING_ZEROS_PATTERN = /^0*$/u;

export function roundHalfToEven(value: number): number {
  const whole = Math.floor(value);
  const fraction = value - whole;
  if (fraction === ROUNDING_TIE_FRACTION) {
    return whole % EVEN_DIVISOR === 0 ? whole : whole + 1;
  }
  return fraction < ROUNDING_TIE_FRACTION ? whole : whole + 1;
}

export function roundToTenths(value: number): number {
  const [whole = '', fraction = ''] = value.toFixed(EXACT_FRACTION_DIGIT_COUNT).split('.');
  const [tenthDigit = ''] = fraction;
  const [, hundredthDigit = '', ...remainingDigits] = fraction;
  const isTie =
    hundredthDigit === TENTHS_TIE_DIGIT && TRAILING_ZEROS_PATTERN.test(remainingDigits.join(''));
  if (!isTie) {
    return Number(value.toFixed(1));
  }
  const lower = Number(`${whole}.${tenthDigit}`);
  if (Number(tenthDigit) % EVEN_DIVISOR === 0) {
    return lower;
  }
  return Number((lower + TENTH).toFixed(1));
}
