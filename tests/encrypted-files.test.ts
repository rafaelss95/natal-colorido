import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import {
  encryptedPaths,
  lockedPaths,
  openFiles,
  plainCommittedPaths,
} from '#source/encrypted-files';
import { encryptedFile, gitCryptKey } from '#source/git-crypt';
import { writeTree } from '#tests/temporary-files';

const key = gitCryptKey(
  readFileSync(join(import.meta.dirname, 'fixtures', 'git-crypt', 'test.key')),
);

function committedTree(files: Readonly<Record<string, string>>): string {
  const root = writeTree({
    '.gitattributes': 'secret/** filter=git-crypt diff=git-crypt\n',
    ...files,
  });
  writeFileSync(join(root, 'secret', 'grapes.txt'), encryptedFile(Buffer.from('grapes'), key));
  execFileSync('git', ['init', '-q'], { cwd: root });
  execFileSync('git', ['add', '.'], { cwd: root });
  return root;
}

test('lists the files that git encrypts', () => {
  const root = committedTree({ 'secret/pears.txt': 'pears', 'shop.txt': 'shop' });
  expect(encryptedPaths(root)).toEqual(['secret/grapes.txt', 'secret/pears.txt']);
});

test('finds a secret file committed without encryption', () => {
  const root = committedTree({ 'secret/pears.txt': 'pears', 'shop.txt': 'shop' });
  expect(plainCommittedPaths(root)).toEqual(['secret/pears.txt']);
});

test('opens the encrypted files of a checkout with the key', () => {
  const root = committedTree({ 'secret/pears.txt': 'pears' });
  expect(lockedPaths(root)).toEqual(['secret/grapes.txt']);
  expect(openFiles(root, key)).toEqual(['secret/grapes.txt']);
  expect(readFileSync(join(root, 'secret', 'grapes.txt'), 'utf8')).toBe('grapes');
  expect(lockedPaths(root)).toEqual([]);
});
