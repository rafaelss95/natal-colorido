import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { DeliveredProduct, deliveredFiles, saveDeliveredDigests } from '#source/delivered-files';
import { BrokenDigestFileError } from '#source/errors/broken-digest-file-error';
import { jsonValue, textRecord } from '#source/json-values';
import { writeTree } from '#tests/temporary-files';

test('a book saves the digests of its files and keeps the others, sorted by path', () => {
  const files = madeFiles(DeliveredProduct.GIFT);
  const root = writeTree({
    ...files,
    'book/delivered-files.json': '{ "book/out/natal-colorido.pdf": "kept" }\n',
  });
  saveDeliveredDigests(root, DeliveredProduct.GIFT);
  const savedText = readFileSync(join(root, 'book/delivered-files.json'), 'utf8');
  const saved = textRecord(jsonValue(savedText));
  expect(savedText).toBe(`${JSON.stringify(saved, null, '  ')}\n`);
  expect(saved['book/out/natal-colorido.pdf']).toBe('kept');
  expect(Object.keys(saved)).toStrictEqual([
    'book/out/correio-do-crispim-cartao.png',
    'book/out/correio-do-crispim.pdf',
    'book/out/natal-colorido.pdf',
  ]);
  expect(deliveredFiles(DeliveredProduct.BOOK)).toContain('book/out/pinte-por-numero.pdf');
});

test('a book without saved digests starts a new file', () => {
  const files = madeFiles(DeliveredProduct.BOOK);
  const root = writeTree(files);
  saveDeliveredDigests(root, DeliveredProduct.BOOK);
  expect(readFileSync(join(root, 'book/delivered-files.json'), 'utf8')).toContain(
    'book/out/natal-colorido.pdf',
  );
});

test('a book stops on saved digests it cannot read instead of dropping them', () => {
  const files = madeFiles(DeliveredProduct.BOOK);
  for (const savedText of ['<<<<<<< ours\n', '{ "book/out/correio-do-crispim.pdf": 7 }\n']) {
    const root = writeTree({ ...files, 'book/delivered-files.json': savedText });
    expect(() => {
      saveDeliveredDigests(root, DeliveredProduct.BOOK);
    }).toThrow(BrokenDigestFileError);
    expect(readFileSync(join(root, 'book/delivered-files.json'), 'utf8')).toBe(savedText);
  }
});

function madeFiles(product: DeliveredProduct): Record<string, string> {
  return Object.fromEntries(deliveredFiles(product).map((path) => [path, `made ${path}`]));
}
