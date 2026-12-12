import { expect, test } from 'vitest';
import { inlineScripts, scriptHash } from '#source/inline-scripts.ts';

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
