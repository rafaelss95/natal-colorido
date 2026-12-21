import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BrokenDigestFileError } from '#source/errors/broken-digest-file-error';
import { isRecord, jsonValue, textRecord } from '#source/json-values';

const DELIVERED_FILE_NAME = 'book/delivered-files.json';
const JSON_INDENT_COUNT = 2;

export enum DeliveredProduct {
  BOOK = 'book',
  GIFT = 'gift',
}

export function deliveredDigestsText(digests: Readonly<Record<string, string>>): string {
  const sorted: Record<string, string> = {};
  for (const path of Object.keys(digests).toSorted()) {
    sorted[path] = digests[path] ?? '';
  }
  return `${JSON.stringify(sorted, null, JSON_INDENT_COUNT)}\n`;
}

export function deliveredFiles(product: DeliveredProduct): ReadonlyArray<string> {
  switch (product) {
    case DeliveredProduct.BOOK:
      return ['book/out/natal-colorido.pdf', 'book/out/pinte-por-numero.pdf'];
    case DeliveredProduct.GIFT:
      return ['book/out/correio-do-crispim-cartao.png', 'book/out/correio-do-crispim.pdf'];
  }
}

export function saveDeliveredDigests(root: string, product: DeliveredProduct): void {
  const path = join(root, DELIVERED_FILE_NAME);
  const saved = existsSync(path) ? savedDigests(path) : {};
  for (const file of deliveredFiles(product)) {
    saved[file] = createHash('sha256')
      .update(readFileSync(join(root, file)))
      .digest('hex');
  }
  writeFileSync(path, deliveredDigestsText(saved));
}

function savedDigests(path: string): Record<string, string> {
  const value = jsonValue(readFileSync(path, 'utf8'));
  const digests = textRecord(value);
  if (!isRecord(value) || Object.keys(digests).length !== Object.keys(value).length) {
    throw new BrokenDigestFileError(path);
  }
  return digests;
}
