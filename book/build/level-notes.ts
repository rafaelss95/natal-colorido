import { escapeHtml } from '#build/html-text';
import { levelStarsHtml } from '#build/level-stars';
import { ageRangesInYears } from '#source/age-ranges';
import { bookHowToLevelDetailed, bookHowToLevelSimple } from '#source/copy';
import { DrawingLevel } from '#source/game-drawings';

const levelNotes = [
  {
    level: DrawingLevel.SIMPLE,
    text: bookHowToLevelSimple(
      ageRangesInYears.book.minimum,
      ageRangesInYears.simpleDrawings.maximum,
    ),
  },
  {
    level: DrawingLevel.DETAILED,
    text: bookHowToLevelDetailed(
      ageRangesInYears.detailedDrawings.minimum,
      ageRangesInYears.book.maximum,
    ),
  },
] as const;

export function levelNotesHtml(): string {
  const items = levelNotes.map(
    ({ level, text }) =>
      `<li class="level-note">${levelStarsHtml(level, 'level')}${escapeHtml(text)}</li>`,
  );
  return `<ul class="levels" data-part="levels">${items.join('')}</ul>`;
}
