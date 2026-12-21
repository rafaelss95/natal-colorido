import { ageRangesInYears } from '#source/age-ranges';
import { bookHowToLevelDetailed, bookHowToLevelSimple } from '#source/copy';
import { DrawingLevel } from '#source/game-drawings';

export const levelNotes = [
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
