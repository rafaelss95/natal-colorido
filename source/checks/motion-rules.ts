import { blankedStrings, withoutComments } from '#source/checks/css-text.ts';

const motionDeclarationPattern =
  /(?:^|[\s;{])(?:animation|animation-name|transition)\s*:\s*([^;{}]+)/giu;
const reducedMotionPattern = /prefers-reduced-motion\s*:\s*reduce/u;

export function reducedMotionProblems(styles: ReadonlyArray<string>): ReadonlyArray<string> {
  const text = withoutComments(blankedStrings(styles.join('\n')));
  if (reducedMotionPattern.test(text)) {
    return [];
  }
  for (const [, value = ''] of text.matchAll(motionDeclarationPattern)) {
    if (value.trim().toLowerCase() === 'none') {
      continue;
    }
    return ['styles animate without a prefers-reduced-motion: reduce rule'];
  }
  return [];
}
