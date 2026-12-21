import { lintStyleFiles, styleReportExitCode } from '#source/stylelint/lint';

process.exitCode = styleReportExitCode(await lintStyleFiles(process.cwd()));
