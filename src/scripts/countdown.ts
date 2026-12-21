import { christmasClock } from '#source/christmas-clock';

const COUNTDOWN_INTERVAL_IN_MILLISECONDS = 1000;
const TWO_DIGIT_LENGTH = 2;
const countdowns = [...document.querySelectorAll<HTMLElement>('[data-part="countdown"]')];
const countdownDigits = [
  ...document.querySelectorAll<HTMLElement>('[data-part="countdown-digit"]'),
];

function renderCountdown(): void {
  const clock = christmasClock(new Date());
  const values: Readonly<Record<string, number>> = clock.remaining;
  for (const digit of countdownDigits) {
    const text = String(values[digit.dataset.unit ?? ''] ?? 0).padStart(TWO_DIGIT_LENGTH, '0');
    if (digit.textContent !== text) {
      digit.textContent = text;
    }
  }
  for (const countdown of countdowns) {
    countdown.hidden = !clock.isInSeason || clock.isChristmas;
  }
}

renderCountdown();
globalThis.setInterval(renderCountdown, COUNTDOWN_INTERVAL_IN_MILLISECONDS);
