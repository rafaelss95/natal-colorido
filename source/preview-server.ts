import { spawn } from 'node:child_process';
import { reportProblems } from '#source/problem-report';

const ASTRO_PATH = 'node_modules/astro/bin/astro.mjs';
const SERVER_ATTEMPT_COUNT = 60;
const SERVER_ATTEMPT_DELAY_IN_MILLISECONDS = 500;

export async function isAddressAnswering(
  address: string,
  attemptCount = SERVER_ATTEMPT_COUNT,
  delayInMilliseconds = SERVER_ATTEMPT_DELAY_IN_MILLISECONDS,
): Promise<boolean> {
  for (let attempt = 0; attempt < attemptCount; attempt += 1) {
    if (await isAnswering(address)) {
      return true;
    }
    await new Promise((resolve) => {
      globalThis.setTimeout(resolve, delayInMilliseconds);
    });
  }
  return false;
}

async function isAnswering(address: string): Promise<boolean> {
  try {
    const response = await fetch(address);
    return response.ok;
  } catch {
    return false;
  }
}

export async function runOnPreviewServer(
  portNumber: number,
  run: (address: string) => Promise<void>,
): Promise<void> {
  const server = spawn(
    process.execPath,
    [ASTRO_PATH, 'preview', '--ignore-lock', '--port', String(portNumber)],
    { env: { ...process.env, ASTRO_PREVIEW_BACKGROUND: '0' }, stdio: 'ignore' },
  );
  const address = `http://localhost:${String(portNumber)}/`;
  try {
    if (await isAddressAnswering(address)) {
      await run(address);
    } else {
      process.exitCode = reportProblems([`the preview server did not answer at ${address}`]);
    }
  } finally {
    server.kill();
  }
}
