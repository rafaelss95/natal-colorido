import { numberFrom } from '@rafaelss95/toolkit/parsed-number';

const BINARY_BASE = 2;
const DECIMAL_BASE = 10;

export function formatFixed(value: number, digitCount: number): string {
  if (!isHalfway(value, digitCount)) {
    return value.toFixed(digitCount);
  }
  const lowerUnits = Math.floor(Math.abs(value) * DECIMAL_BASE ** digitCount);
  const evenUnits = lowerUnits % BINARY_BASE === 0 ? lowerUnits : lowerUnits + 1;
  const digits = String(evenUnits).padStart(digitCount + 1, '0');
  const integerPart = digits.slice(0, digits.length - digitCount);
  const fractionPart = digits.slice(digits.length - digitCount);
  const sign = value < 0 ? '-' : '';
  return digitCount === 0 ? `${sign}${integerPart}` : `${sign}${integerPart}.${fractionPart}`;
}

export function roundToDigits(value: number, digitCount: number): number {
  return numberFrom(formatFixed(value, digitCount));
}

function isHalfway(value: number, digitCount: number): boolean {
  const scaled = Math.abs(value) * BINARY_BASE ** (digitCount + 1);
  return Number.isInteger(scaled) && scaled % BINARY_BASE === 1;
}
