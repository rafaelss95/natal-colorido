import type { SourceText } from '#source/checks/files.ts';
import { isModuleImportFile } from '#source/checks/file-kinds.ts';

const assetFolders = [
  { path: 'public/', referencePrefix: '/' },
  { path: 'src/assets/', referencePrefix: 'assets/' },
] as const;
const sourceFolders = ['source/', 'src/'] as const;
const checkFolder = 'source/checks/';
const globCallPattern = /import\.meta\.glob(?:<[^>]*>)?\(\s*['"]\/([^'"]+)['"]/gu;
const globWildcardPattern = /\*/gu;
const regularExpressionCharacters = /[$()+.?[\\\]^{|}]/gu;
const platformFilePaths = new Set<string>(['public/_headers']);
const siteConfigPath = 'astro.config.ts';

export function isAssetUsageSource(filePath: string): boolean {
  if (filePath.startsWith(checkFolder) || !isModuleImportFile(filePath)) {
    return false;
  }
  return filePath === siteConfigPath || sourceFolders.some((folder) => filePath.startsWith(folder));
}

export function assetUsageProblems(
  filePaths: ReadonlyArray<string>,
  sourceTexts: ReadonlyArray<SourceText>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  const globPatterns = sourceTexts.flatMap(({ text }) => globFilePatterns(text));
  for (const filePath of filePaths) {
    const reference = assetReference(filePath);
    if (
      reference == null ||
      sourceTexts.some(({ text }) => text.includes(reference)) ||
      globPatterns.some((pattern) => pattern.test(filePath))
    ) {
      continue;
    }
    problems.push(`${filePath} is not used by the site`);
  }
  return problems;
}

function assetReference(filePath: string): string | null {
  if (isModuleImportFile(filePath) || platformFilePaths.has(filePath)) {
    return null;
  }
  for (const { path, referencePrefix } of assetFolders) {
    if (filePath.startsWith(path)) {
      return `${referencePrefix}${filePath.slice(path.length)}`;
    }
  }
  return null;
}

function globFilePatterns(text: string): ReadonlyArray<RegExp> {
  const patterns: RegExp[] = [];
  for (const [, glob = ''] of text.matchAll(globCallPattern)) {
    const escaped = glob.replaceAll(regularExpressionCharacters, String.raw`\$&`);
    patterns.push(new RegExp(`^${escaped.replaceAll(globWildcardPattern, '[^/]*')}$`, 'u'));
  }
  return patterns;
}
