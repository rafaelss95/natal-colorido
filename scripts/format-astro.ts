import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { stripMarkupBlankLines } from '#source/checks/astro-format.ts';
import { isAstroFile } from '#source/checks/file-kinds.ts';
import { readSourceTexts } from '#source/checks/files.ts';
import { reportProblems } from '#source/checks/report.ts';

const root = process.cwd();
const isCheckMode = process.argv.includes('--check');
const formatterOptions = await resolveConfig(join(root, 'page.astro'));
const problems: string[] = [];
for (const { filePath, text } of readSourceTexts(root)) {
  if (!isAstroFile(filePath)) {
    continue;
  }
  const formatted = stripMarkupBlankLines(
    await format(text, {
      ...formatterOptions,
      filepath: join(root, 'page.astro'),
      parser: 'astro',
      plugins: ['prettier-plugin-astro'],
    }),
  );
  if (formatted === text) {
    continue;
  }
  if (isCheckMode) {
    problems.push(`${filePath} is not formatted`);
    continue;
  }
  writeFileSync(filePath, formatted);
}
process.exitCode = reportProblems(problems);
