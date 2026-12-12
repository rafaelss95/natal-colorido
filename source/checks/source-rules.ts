import type { ScriptSection } from '#source/checks/astro-sections.ts';
import type { SourceText } from '#source/checks/files.ts';
import { abbreviationProblems } from '#source/checks/abbreviation-rules.ts';
import { styleSections } from '#source/checks/astro-sections.ts';
import {
  blankLineAfterImportProblems,
  blankLineBetweenMemberProblems,
  blankLineInsideFunctionProblems,
  formatterBlankLineProblems,
} from '#source/checks/blank-line-rules.ts';
import { booleanPrefixProblems } from '#source/checks/boolean-prefix-rules.ts';
import { browserTestProblems } from '#source/checks/browser-test-rules.ts';
import { classProblems } from '#source/checks/class-rules.ts';
import { componentPropProblems } from '#source/checks/component-prop-rules.ts';
import { controlFlowProblems } from '#source/checks/control-flow-rules.ts';
import { conventionProblems } from '#source/checks/convention-rules.ts';
import { copyProblems } from '#source/checks/copy-rules.ts';
import { missingKeyframeNames } from '#source/checks/css-rules.ts';
import { formatterCssProblems } from '#source/checks/css-spacing-rules.ts';
import { cssVariableProblems } from '#source/checks/css-variable-rules.ts';
import { folderDepthProblems } from '#source/checks/depth-rules.ts';
import { fileExtensionProblems } from '#source/checks/file-extension-rules.ts';
import {
  isAstroFile,
  isCssFile,
  isMarkupFile,
  isModuleImportFile,
} from '#source/checks/file-kinds.ts';
import { filenameProblems } from '#source/checks/filename-rules.ts';
import { readSourceTexts } from '#source/checks/files.ts';
import { formatterOptionProblems } from '#source/checks/formatter-rules.ts';
import { hexColorProblems } from '#source/checks/hex-color-rules.ts';
import { hrefProblems } from '#source/checks/href-rules.ts';
import { identifierProblems } from '#source/checks/identifier-rules.ts';
import { importCycleProblems, relativeImportProblems } from '#source/checks/import-rules.ts';
import { languageProblems } from '#source/checks/language-rules.ts';
import { markupProblems } from '#source/checks/markup-rules.ts';
import { reducedMotionProblems } from '#source/checks/motion-rules.ts';
import { oxlintConfigurationProblems } from '#source/checks/oxlint-rules.ts';
import { packageProblems } from '#source/checks/package-rules.ts';
import { polarityScriptProblems, polarityStyleProblems } from '#source/checks/polarity-rules.ts';
import { quantityNameProblems } from '#source/checks/quantity-rules.ts';
import { svgProblems } from '#source/checks/svg-rules.ts';
import { parsedSource, scriptTexts } from '#source/checks/syntax-tree.ts';
import { testFileProblems } from '#source/checks/test-file-rules.ts';
import { typescriptProblems } from '#source/checks/typescript-rules.ts';
import { constGapProblems, valueProblems } from '#source/checks/value-rules.ts';
import { workflowProblems } from '#source/checks/workflow-rules.ts';

export function checkSourceRules(root: string): ReadonlyArray<string> {
  const sourceTexts = readSourceTexts(root);
  const filePaths = sourceTexts.map(({ filePath }) => filePath);
  const styles: string[] = [];
  const problems = [
    oxlintConfigurationProblems(root),
    importCycleProblems(root, sourceTexts),
    copyProblems(root, sourceTexts),
    identifierProblems(sourceTexts),
    cssVariableProblems(sourceTexts),
    hexColorProblems(root, sourceTexts),
    folderDepthProblems(root, filePaths),
    filenameProblems(root, filePaths),
    testFileProblems(root, filePaths),
  ].flat();
  for (const file of sourceTexts) {
    problems.push(...fileProblems(root, file));
    styles.push(...styleTexts(file));
  }
  for (const name of missingKeyframeNames(styles.join('\n'))) {
    problems.push(`CSS animation ${name} has no keyframes`);
  }
  problems.push(...reducedMotionProblems(styles));
  return problems;
}

function fileProblems(root: string, { filePath, text }: SourceText): ReadonlyArray<string> {
  return [
    isModuleImportFile(filePath) ? relativeImportProblems(filePath, text) : [],
    abbreviationProblems(filePath, text),
    blankLineAfterImportProblems(filePath, text),
    blankLineBetweenMemberProblems(filePath, text),
    blankLineInsideFunctionProblems(filePath, text),
    formatterBlankLineProblems(filePath, text),
    formatterCssProblems(filePath, text),
    formatterOptionProblems(filePath, text),
    browserTestProblems(filePath, text),
    classProblems(filePath, text),
    componentPropProblems(filePath, text),
    fileExtensionProblems(filePath, text),
    hrefProblems(filePath, text),
    languageProblems(filePath, text),
    markupProblems(filePath, text),
    packageProblems(filePath, text),
    svgProblems(root, filePath, text),
    workflowProblems(filePath, text),
    isCssFile(filePath) || isMarkupFile(filePath) ? polarityStyleProblems(filePath, text) : [],
    scriptTexts(filePath, text).flatMap((script) => scriptProblems(filePath, script)),
  ].flat();
}

function scriptProblems(filePath: string, { kind, text }: ScriptSection): ReadonlyArray<string> {
  const source = parsedSource(filePath, text, kind);
  return [
    booleanPrefixProblems(filePath, source),
    constGapProblems(filePath, text),
    controlFlowProblems(filePath, source),
    conventionProblems(filePath, source),
    polarityScriptProblems(filePath, source),
    quantityNameProblems(filePath, source),
    typescriptProblems(filePath, source),
    valueProblems(filePath, source),
  ].flat();
}

function styleTexts({ filePath, text }: SourceText): ReadonlyArray<string> {
  if (isCssFile(filePath)) {
    return [text];
  }
  return isAstroFile(filePath) ? styleSections(text) : [];
}
