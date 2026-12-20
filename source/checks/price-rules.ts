import { isAstroFile, isCssFile, normalizedPath } from '#source/checks/file-kinds';

const COMPARE_AT_PRICE_FILE = 'src/components/CompareAtPrice.astro';
const PRICE_FILE = 'src/components/Price.astro';
const currentPricePattern = /phaseTexts\.price\b/u;
const struckTextPattern = /<(?:s|strike)[\s>]|line-through/u;

export function priceProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isAstroFile(filePath) && !isCssFile(filePath)) {
    return [];
  }
  const path = normalizedPath(filePath);
  const problems: string[] = [];
  if (!path.endsWith(COMPARE_AT_PRICE_FILE) && struckTextPattern.test(text)) {
    problems.push(`${filePath} strikes a price of its own, show it with the Price component`);
  }
  if (!path.endsWith(PRICE_FILE) && currentPricePattern.test(text)) {
    problems.push(`${filePath} shows the price of its own, show it with the Price component`);
  }
  return problems;
}
