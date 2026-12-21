import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { reportProblems } from '#source/checks/report';
import { isCommandSuccessful, runCommand } from '#source/shell';

const DELIVERED_FILE_NAME = 'book/delivered-files.json';
const DELIVERY_FOLDER = 'delivered';
const root = process.cwd();
const { BRANCH, DELIVERY_REPOSITORY, TOOLKIT_TOKEN } = process.env;

function deliver(repository: string, token: string): void {
  const folder = mkdtempSync(join(tmpdir(), 'delivery-'));
  try {
    const clone = join(folder, 'repository');
    const address = `https://x-access-token:${token}@github.com/${repository}.git`;
    runCommand({ parameters: ['clone', '--depth=1', address, clone], program: 'git', root });
    mkdirSync(join(clone, DELIVERY_FOLDER), { recursive: true });
    const digests: unknown = JSON.parse(readFileSync(join(root, DELIVERED_FILE_NAME), 'utf8'));
    const paths = Object.keys(digests ?? {});
    for (const path of paths) {
      copyFileSync(join(root, path), join(clone, DELIVERY_FOLDER, basename(path)));
    }
    runCommand({ parameters: ['add', DELIVERY_FOLDER], program: 'git', root: clone });
    if (
      isCommandSuccessful({
        parameters: ['diff', '--cached', '--quiet'],
        program: 'git',
        root: clone,
      })
    ) {
      process.stdout.write(`${repository} already has these files\n`);
      return;
    }
    const message = `feat: deliver the files of ${BRANCH ?? 'main'}`;
    runCommand({ parameters: ['commit', '--message', message], program: 'git', root: clone });
    runCommand({ parameters: ['push', 'origin', 'HEAD'], program: 'git', root: clone });
  } finally {
    rmSync(folder, { force: true, recursive: true });
  }
}

if (DELIVERY_REPOSITORY == null || TOOLKIT_TOKEN == null || TOOLKIT_TOKEN.length === 0) {
  process.exitCode = reportProblems([
    'npm run deliver:files needs DELIVERY_REPOSITORY and TOOLKIT_TOKEN, a token that writes to it',
  ]);
} else {
  deliver(DELIVERY_REPOSITORY, TOOLKIT_TOKEN);
}
