import { execFileSync } from 'node:child_process';
import { screenshotReport } from '#source/screenshot-report';

const SCREENSHOT_FOLDER = 'tests/browser/screenshots';

function gitLines(parameters: ReadonlyArray<string>): ReadonlyArray<string> {
  const text = execFileSync('git', [...parameters], { encoding: 'utf8' });
  return text.split('\n').filter((line) => line.length > 0);
}

const [afterRef = ''] = gitLines(['rev-parse', 'HEAD']);
const [beforeRef = ''] = gitLines(['rev-parse', 'origin/main']);
const report = screenshotReport({
  afterRef,
  beforeRef,
  paths: gitLines(['diff', '--name-only', 'origin/main', 'HEAD', '--', SCREENSHOT_FOLDER]),
  repository: process.env.GITHUB_REPOSITORY ?? '',
});
if (report != null) {
  process.stdout.write(report);
}
