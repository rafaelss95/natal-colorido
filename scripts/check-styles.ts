import { lintStyleFiles, styleReportExitCode } from '#source/stylelint/lint.ts';

process.exitCode = styleReportExitCode(await lintStyleFiles(process.cwd()));
