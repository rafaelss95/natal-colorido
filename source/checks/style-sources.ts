import type { SourceText } from "#source/checks/files.ts";
import { styleSections } from "#source/checks/astro-sections.ts";
import { isAstroFile, isCssFile } from "#source/checks/file-kinds.ts";

export function styleSources(sourceTexts: ReadonlyArray<SourceText>): ReadonlyArray<SourceText> {
  return sourceTexts.flatMap(({ filePath, text }) => {
    if (isCssFile(filePath)) {
      return [{ filePath, text }];
    }
    if (isAstroFile(filePath)) {
      return styleSections(text).map((section) => ({ filePath, text: section }));
    }
    return [];
  });
}
