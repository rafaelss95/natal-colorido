import { expect, test, vi } from 'vitest';
import {
  compactInlineScript,
  inlineScripts,
  scriptHash,
  servedInlineScript,
} from '#source/inline-scripts';

const READABLE_SCRIPT = "const message = 'hello';\nconsole.log(message);";

test('a compact script fits on one line', () => {
  const compacted = compactInlineScript(READABLE_SCRIPT);
  expect(compacted).not.toContain('\n');
  expect(compacted.length).toBeLessThan(READABLE_SCRIPT.length);
});

test('a script hash is the base64 SHA-256 that a content security policy expects', async () => {
  await expect(scriptHash('abc')).resolves.toBe(
    'sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=',
  );
});

test('every inline script has code to run', () => {
  for (const code of Object.values(inlineScripts)) {
    expect(code.trim().length).toBeGreaterThan(0);
  }
});

test('the dev server serves a script as written', () => {
  expect(servedInlineScript(READABLE_SCRIPT)).toBe(READABLE_SCRIPT);
});

test('a built page serves every inline script compacted', async () => {
  vi.stubEnv('PROD', true);
  vi.resetModules();
  try {
    const built = await import('#source/inline-scripts');
    expect(built.servedInlineScript(READABLE_SCRIPT)).toBe(compactInlineScript(READABLE_SCRIPT));
    for (const code of Object.values(built.inlineScripts)) {
      expect(code).not.toContain('\n');
    }
  } finally {
    vi.unstubAllEnvs();
  }
});
