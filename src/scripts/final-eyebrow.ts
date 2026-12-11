import { requiredElement, setText } from "#scripts/elements.ts";
import { christmasClock } from "#source/christmas-clock.ts";
import { copy, formatCopyText } from "#source/copy.ts";

const COUNTDOWN_INTERVAL_IN_MILLISECONDS = 1000;
const finalEyebrow = requiredElement<HTMLElement>('[data-part="final-eyebrow"]');
const finalEyebrowText = requiredElement<HTMLElement>('[data-part="final-eyebrow-text"]');

function finalCountdownText(days: number): string {
  switch (days) {
    case 0: {
      return copy.text.finalCountdownToday;
    }
    case 1: {
      return copy.text.finalCountdownOne;
    }
  }
  return formatCopyText(copy.text.finalCountdownMany, { days });
}

function renderFinalEyebrow(): void {
  const { daysUntilChristmasCount } = christmasClock(new Date());
  setText(finalEyebrowText, finalCountdownText(daysUntilChristmasCount));
  finalEyebrow.toggleAttribute("data-pending", false);
}

renderFinalEyebrow();
globalThis.setInterval(renderFinalEyebrow, COUNTDOWN_INTERVAL_IN_MILLISECONDS);
