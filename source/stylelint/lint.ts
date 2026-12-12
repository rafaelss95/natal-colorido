import type { LinterResult } from 'stylelint';
import stylelint from 'stylelint';
import { styleFilePatterns, stylelintConfiguration } from '#source/stylelint/configuration.ts';

export function lintStyleCode(root: string, code: string, filePath: string): Promise<LinterResult> {
  return stylelint.lint({
    code,
    codeFilename: filePath,
    config: stylelintConfiguration(root),
    configBasedir: root,
    formatter: 'string',
  });
}

export function lintStyleFiles(root: string): Promise<LinterResult> {
  return stylelint.lint({
    config: stylelintConfiguration(root),
    configBasedir: root,
    cwd: root,
    files: [...styleFilePatterns],
    formatter: 'string',
  });
}

export function styleReportExitCode({ errored, report }: LinterResult): number {
  process.stdout.write(report);
  return errored ? 1 : 0;
}
