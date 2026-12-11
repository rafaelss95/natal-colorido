import { isCssFile, isMarkupFile, isScriptFile } from "#source/checks/file-kinds.ts";

const stateCallPattern =
  /classList\.(?:add|contains|remove|toggle)\(\s*["'`](?:has|is)-[a-z0-9-]+/u;
const stateSelectorPattern = /\.(?:has|is)-[a-z0-9-]+/u;
const stateTokenPattern = /^(?:has|is)-[a-z0-9-]+$/u;

export function classProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (hasStateClass(filePath, text)) {
    return [`${filePath} uses a state class`];
  }
  return [];
}

function hasClassAttributeState(text: string): boolean {
  for (const [, value = ""] of text.matchAll(/class="([^"]*)"/gu)) {
    if (value.split(/\s+/u).some((token) => stateTokenPattern.test(token))) {
      return true;
    }
  }
  return false;
}

function hasStateClass(filePath: string, text: string): boolean {
  if (isCssFile(filePath)) {
    return stateSelectorPattern.test(text);
  }
  if (isScriptFile(filePath) && stateCallPattern.test(text)) {
    return true;
  }
  return (isMarkupFile(filePath) || isScriptFile(filePath)) && hasClassAttributeState(text);
}
