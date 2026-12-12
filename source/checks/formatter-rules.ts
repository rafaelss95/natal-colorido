import {
  isOxfmtConfigurationFile,
  isPrettierConfigurationFile,
} from '#source/checks/file-kinds.ts';

export function formatterOptionProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isOxfmtConfigurationFile(filePath) && !isPrettierConfigurationFile(filePath)) {
    return [];
  }
  const { objectWrap, singleQuote: isSingleQuote } = JSON.parse(text) as FormatterOptions;
  const problems: string[] = [];
  if (isSingleQuote !== true) {
    problems.push(`${filePath} lets the formatter write double quotes`);
  }
  if (objectWrap !== 'collapse') {
    problems.push(`${filePath} lets the formatter keep an object wrapped the way it was typed`);
  }
  return problems;
}

type FormatterOptions = { objectWrap?: string; singleQuote?: boolean };
