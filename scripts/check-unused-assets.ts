import { readFileSync } from 'node:fs';
import type { SourceText } from '#source/checks/files.ts';
import { assetUsageProblems, isAssetUsageSource } from '#source/checks/asset-usage-rules.ts';
import { listFiles } from '#source/checks/files.ts';
import { reportProblems } from '#source/checks/report.ts';

const filePaths = listFiles('.');
const sourceTexts: SourceText[] = [];
for (const filePath of filePaths) {
  if (!isAssetUsageSource(filePath)) {
    continue;
  }
  sourceTexts.push({ filePath, text: readFileSync(filePath, 'utf8') });
}
process.exitCode = reportProblems(assetUsageProblems(filePaths, sourceTexts));
