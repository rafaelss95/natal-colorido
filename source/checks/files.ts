import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const skippedDirectoryNames = new Set<string>([
  '.astro',
  '.git',
  '.wrangler',
  'coverage',
  'dist',
  'dist-pixel',
  'node_modules',
  'out',
  'playwright-report',
  'test-results',
]);

export function listFiles(root: string): ReadonlyArray<string> {
  return collectFilePaths(root).toSorted();
}

export function readSourceTexts(root: string): ReadonlyArray<SourceText> {
  return listFiles(root).map((filePath) => ({ filePath, text: readFileSync(filePath, 'utf8') }));
}

function collectFilePaths(directory: string): string[] {
  const filePaths: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory() && !skippedDirectoryNames.has(entry.name)) {
      filePaths.push(...collectFilePaths(entryPath));
      continue;
    }
    if (entry.isFile()) {
      filePaths.push(entryPath);
    }
  }
  return filePaths;
}

export type SourceText = { filePath: string; text: string };
