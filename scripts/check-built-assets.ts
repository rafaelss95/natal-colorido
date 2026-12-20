import { existsSync, readFileSync } from 'node:fs';
import { isBuiltImageAsset, unshownAssetProblems } from '#source/checks/built-asset-rules';
import { isCssFile, isHtmlFile, isScriptFile } from '#source/checks/file-kinds';
import { listFiles } from '#source/checks/files';
import { reportProblems } from '#source/checks/report';

const BUILD_FOLDER = 'dist';

if (existsSync(BUILD_FOLDER)) {
  const assetPaths = listFiles('.').filter((filePath) => isBuiltImageAsset(filePath));
  const builtTexts: string[] = [];
  for (const filePath of listFiles(BUILD_FOLDER)) {
    if (!isCssFile(filePath) && !isHtmlFile(filePath) && !isScriptFile(filePath)) {
      continue;
    }
    builtTexts.push(readFileSync(filePath, 'utf8'));
  }
  process.exitCode = reportProblems(unshownAssetProblems(assetPaths, builtTexts));
} else {
  process.exitCode = reportProblems(['run npm run build before checking the built images']);
}
