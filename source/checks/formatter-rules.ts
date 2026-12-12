import {
  isOxfmtConfigurationFile,
  isPrettierConfigurationFile,
} from '#source/checks/file-kinds.ts';

export function formatterQuoteProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isOxfmtConfigurationFile(filePath) && !isPrettierConfigurationFile(filePath)) {
    return [];
  }
  const { singleQuote: isSingleQuote } = JSON.parse(text) as FormatterOptions;
  return isSingleQuote === true ? [] : [`${filePath} lets the formatter write double quotes`];
}

type FormatterOptions = {
  singleQuote?: boolean;
};
