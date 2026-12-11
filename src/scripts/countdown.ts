import { requiredElement, restartState, setText } from "#scripts/elements.ts";
import { christmasClock } from "#source/christmas-clock.ts";
import { copy } from "#source/copy.ts";

const COUNTDOWN_INTERVAL_IN_MILLISECONDS = 1000;
const TWO_DIGIT_LENGTH = 2;
const advent = document.querySelector<HTMLElement>('[data-part="advent"]');
const countdownTitle = document.querySelector<HTMLElement>('[data-part="countdown-title"]');
const countdownUnits = requiredElement<HTMLElement>('[data-part="countdown-units"]');
const countdownDigits = [
  ...document.querySelectorAll<HTMLElement>('[data-part="countdown-digit"]'),
];
const dayCells = [...document.querySelectorAll<HTMLElement>('[data-part="day-cell"]')];

function renderCountdown(): void {
  const clock = christmasClock(new Date());
  if (advent != null) {
    advent.hidden = !clock.isInSeason;
  }
  if (!clock.isInSeason || countdownTitle == null) {
    return;
  }
  const values: Readonly<Record<string, number>> = clock.remaining;
  setText(
    countdownTitle,
    clock.isChristmas ? copy.text.countdownChristmasTitle : copy.text.countdownComingTitle,
  );
  countdownUnits.hidden = clock.isChristmas;
  for (const digit of countdownDigits) {
    const value = values[digit.dataset["unit"] ?? ""] ?? 0;
    if (!setText(digit, String(value).padStart(TWO_DIGIT_LENGTH, "0"))) {
      continue;
    }
    restartState(digit, "data-changing");
  }
  for (const cell of dayCells) {
    const dayNumber = Number(cell.dataset["day"]);
    cell.toggleAttribute("data-done", clock.dayOfDecemberNumber > dayNumber);
    cell.toggleAttribute("data-today", clock.dayOfDecemberNumber === dayNumber);
    if (clock.dayOfDecemberNumber === dayNumber) {
      cell.setAttribute("aria-current", "date");
    } else {
      cell.removeAttribute("aria-current");
    }
  }
}

renderCountdown();
globalThis.setInterval(renderCountdown, COUNTDOWN_INTERVAL_IN_MILLISECONDS);
