import { createHash } from 'node:crypto';
import { appendFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCommand } from '#source/shell';

const GITLEAKS_VERSION = '8.30.1';
const archiveName = `gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz`;
const releaseAddress = `https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}`;

async function download(name: string): Promise<Buffer> {
  const response = await fetch(`${releaseAddress}/${name}`);
  if (!response.ok) {
    throw new Error(`${name} answers ${String(response.status)}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

function install(archive: Buffer): void {
  const folder = mkdtempSync(join(tmpdir(), 'gitleaks-'));
  writeFileSync(join(folder, archiveName), archive);
  runCommand({
    parameters: ['--extract', '--file', archiveName, '--gzip', 'gitleaks'],
    program: 'tar',
    root: folder,
  });
  process.stdout.write(`${folder}\n`);
  if (process.env.GITHUB_PATH != null) {
    appendFileSync(process.env.GITHUB_PATH, `${folder}\n`);
  }
}

const checksums = await download(`gitleaks_${GITLEAKS_VERSION}_checksums.txt`);
const archive = await download(archiveName);
const digest = createHash('sha256').update(archive).digest('hex');
if (checksums.toString('utf8').split('\n').includes(`${digest}  ${archiveName}`)) {
  install(archive);
} else {
  process.stdout.write(`${archiveName} does not match the checksums of its release\n`);
  process.exitCode = 1;
}
