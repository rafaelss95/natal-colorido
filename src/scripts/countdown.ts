import { setText } from '#scripts/elements.ts';
import { christmasClock } from '#source/christmas-clock.ts';

const COUNTDOWN_INTERVAL_IN_MILLISECONDS = 1000;
const TWO_DIGIT_LENGTH = 2;
const countdowns = [...document.querySelectorAll<HTMLElement>('[data-part="countdown"]')];
const countdownDigits = [
  ...document.querySelectorAll<HTMLElement>('[data-part="countdown-digit"]'),
];

function renderCountdown(): void {
  const clock = christmasClock(new Date());
  for (const countdown of countdowns) {
    countdown.hidden = !clock.isInSeason || clock.isChristmas;
  }
  const values: Readonly<Record<string, number>> = clock.remaining;
  for (const digit of countdownDigits) {
    const value = values[digit.dataset.unit ?? ''] ?? 0;
    setText(digit, String(value).padStart(TWO_DIGIT_LENGTH, '0'));
  }
}

renderCountdown();
globalThis.setInterval(renderCountdown, COUNTDOWN_INTERVAL_IN_MILLISECONDS);
