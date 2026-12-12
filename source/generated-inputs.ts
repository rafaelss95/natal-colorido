import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIGEST_FILE_NAME = 'generated-inputs.json';
const JSON_INDENT_IN_SPACES = 2;
const bookInputPrefixes = [
  'book/art/',
  'book/build/',
  'book/originals/',
  'source/color-name.ts',
  'source/copy.ts',
  'source/drawing-data.ts',
  'source/ebook.ts',
  'source/game-drawings.ts',
  'src/assets/videos/paint-by-number-poster.jpg',
] as const;
const excludedInputPrefixes = [
  'source/checkout-link.ts',
  'source/checks/',
  'source/generated-inputs.ts',
  'source/stylelint/',
  'source/worker.ts',
] as const;
const testFileSuffix = '.test.ts';

export enum GeneratedOutput {
  BOOK = 'book',
  DRAWING = 'drawing',
  GIFT = 'gift',
  VIDEO = 'video',
}

export function generatedCommand(output: GeneratedOutput): string {
  switch (output) {
    case GeneratedOutput.BOOK: {
      return 'npm run book:build';
    }
    case GeneratedOutput.DRAWING: {
      return 'npm run book:draw';
    }
    case GeneratedOutput.GIFT: {
      return 'npm run book:gift';
    }
    case GeneratedOutput.VIDEO: {
      return 'npm run record:video';
    }
  }
}

export function inputDigest(files: ReadonlyArray<InputFile>): string {
  const hash = createHash('sha256');
  for (const { content, path } of files.toSorted((one, other) =>
    one.path.localeCompare(other.path),
  )) {
    hash.update(path).update('\0').update(content).update('\0');
  }
  return hash.digest('hex');
}

export function inputPaths(
  output: GeneratedOutput,
  paths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const prefixes = inputPrefixes(output);
  return paths.filter(
    (path) =>
      !path.endsWith(testFileSuffix) &&
      !excludedInputPrefixes.some((prefix) => path.startsWith(prefix)) &&
      prefixes.some((prefix) => path.startsWith(prefix)),
  );
}

export function repositoryDigest(root: string, output: GeneratedOutput): string {
  const files = inputPaths(output, repositoryPaths(root)).map((path) => ({
    content: readFileSync(join(root, path)),
    path,
  }));
  return inputDigest(files);
}

export function saveRepositoryDigest(root: string, output: GeneratedOutput): void {
  const digests = { ...savedDigests(root), [output]: repositoryDigest(root, output) };
  const sorted: SavedDigests = {};
  for (const name of Object.values(GeneratedOutput)) {
    const digest = digests[name];
    if (digest == null) {
      continue;
    }
    sorted[name] = digest;
  }
  writeFileSync(
    join(root, DIGEST_FILE_NAME),
    `${JSON.stringify(sorted, null, JSON_INDENT_IN_SPACES)}\n`,
  );
}

export function savedDigests(root: string): SavedDigests {
  const path = join(root, DIGEST_FILE_NAME);
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as SavedDigests) : {};
}

export function staleOutputProblems(
  saved: SavedDigests,
  current: Readonly<Record<GeneratedOutput, string>>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const output of Object.values(GeneratedOutput)) {
    if (saved[output] === current[output]) {
      continue;
    }
    problems.push(
      `the ${output} output is out of date with its inputs: run ${generatedCommand(output)}`,
    );
  }
  return problems;
}

function inputPrefixes(output: GeneratedOutput): ReadonlyArray<string> {
  switch (output) {
    case GeneratedOutput.BOOK: {
      return bookInputPrefixes;
    }
    case GeneratedOutput.DRAWING: {
      return ['book/drawing/', 'book/originals/'];
    }
    case GeneratedOutput.GIFT: {
      return [...bookInputPrefixes, 'book/drawing/sprites/'];
    }
    case GeneratedOutput.VIDEO: {
      return [
        'scripts/record-paint-video.ts',
        'source/',
        'src/assets/game/teddy',
        'src/components/',
        'src/layouts/',
        'src/scripts/',
        'src/sections/GamePainting.astro',
        'src/styles/',
      ];
    }
  }
}

function repositoryPaths(root: string): ReadonlyArray<string> {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
  });
  return output.split('\n').filter((path) => path.length > 0 && existsSync(join(root, path)));
}

export type InputFile = { content: Buffer | string; path: string };

export type SavedDigests = Partial<Record<GeneratedOutput, string>>;
