import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { usedCopyText } from '#source/copy-usage';
import { freeSample } from '#source/free-sample';
import { NUMBERED_BOOK_PATH } from '#source/game-drawings';
import { importedFiles } from '#source/import-graph';
import { shareImage } from '#source/share-image';

const DELIVERED_FILE_NAME = 'book/delivered-files.json';
const GENERATED_ATTRIBUTES = '-merge linguist-generated';
const JSON_INDENT_COUNT = 2;
const STATUS_PREFIX_LENGTH = 3;
const UNTRACKED_OUTPUT_FOLDER = 'book/out/';
const bookEntryPaths = ['book/build/build-book.ts'] as const;
const bookInputPrefixes = [
  'book/art/',
  'book/build/book.css',
  'book/build/logo-mark.svg',
  'book/build/numbered-book.css',
  'book/build/site-invite.css',
  'book/originals/',
  'src/assets/videos/game-preview-poster.jpg',
] as const;
const excludedInputPrefixes = [
  'source/checkout-link.ts',
  'source/checks/',
  'source/copy-usage.ts',
  'source/generated-files.ts',
  'source/import-graph.ts',
  'source/stylelint/',
  'source/worker.ts',
] as const;
const freeSampleEntryPaths = ['book/build/build-free-sample.ts'] as const;
const freeSampleInputPrefixes = [
  `book/art/${freeSample.drawing}.svg`,
  'book/build/book.css',
  'book/build/site-invite.css',
] as const;
const giftEntryPaths = ['book/build/build-crispim-mail.ts'] as const;
const giftInputPrefixes = [
  'book/art/',
  'book/build/book.css',
  'book/build/crispim-mail.css',
  'book/build/logo-mark.svg',
  'book/drawing/sprites/',
  'book/originals/',
  'src/assets/videos/game-preview-poster.jpg',
] as const;
const COPY_FILE_PATH = 'source/copy.ts';
const portraitEntryPaths = ['book/build/build-portraits.ts'] as const;
const portraitInputPrefixes = [
  'book/art/crispim-color.svg',
  'book/art/penguin-color.svg',
  'book/art/rubi-color.svg',
  'book/art/snowman-color.svg',
  'book/art/teddy-color.svg',
  'book/originals/sheet/crispim/kneeling-with-gift.svg',
] as const;
const shareImageEntryPaths = [
  'scripts/capture-share-image.ts',
  'src/components/SectionEdge.astro',
  'src/sections/Hero.astro',
] as const;
const videoEntryPaths = [
  'scripts/record-game-video.ts',
  'src/layouts/BaseLayout.astro',
  'src/scripts/game.ts',
  'src/sections/GamePainting.astro',
] as const;
const TEST_FILE_SUFFIX = '.test.ts';
const textInputExtensions = ['.astro', '.css', '.ts'] as const;

export enum GeneratedOutput {
  BOOK = 'book',
  DRAWING = 'drawing',
  FREE_SAMPLE = 'free-sample',
  GIFT = 'gift',
  PORTRAITS = 'portraits',
  SHARE_IMAGE = 'share-image',
  VIDEO = 'video',
}

export const generationOrder = [
  GeneratedOutput.DRAWING,
  GeneratedOutput.PORTRAITS,
  GeneratedOutput.FREE_SAMPLE,
  GeneratedOutput.BOOK,
  GeneratedOutput.VIDEO,
  GeneratedOutput.GIFT,
  GeneratedOutput.SHARE_IMAGE,
] as const;

export function baseFingerprint(root: string, output: GeneratedOutput, baseRef: string): string {
  const baseFiles = baseFileIdentities(root, baseRef);
  const paths = fingerprintPaths(root, output, [...baseFiles.keys()]);
  const copyText = gitText(root, ['show', `${baseRef}:${COPY_FILE_PATH}`]);
  return fingerprint(
    paths.map((path) => ({
      identity:
        path === COPY_FILE_PATH && copyText != null
          ? usedCopyIdentity(root, output, copyText)
          : (baseFiles.get(path) ?? ''),
      path,
    })),
  );
}

export function changedGeneratedFiles(root: string): ReadonlyArray<string> {
  const trackedFiles = Object.values(GeneratedOutput).flatMap((output) =>
    generatedFiles(output).filter((file) => !file.startsWith(UNTRACKED_OUTPUT_FOLDER)),
  );
  const status = execFileSync(
    'git',
    [
      'status',
      '--porcelain',
      '--untracked-files=all',
      '--',
      [trackedFiles, [DELIVERED_FILE_NAME]].flat(),
    ].flat(),
    { cwd: root, encoding: 'utf8' },
  );
  const paths: string[] = [];
  for (const line of status.split('\n')) {
    if (line.length === 0) {
      continue;
    }
    paths.push(line.slice(STATUS_PREFIX_LENGTH));
  }
  return paths;
}

export function currentFingerprint(root: string, output: GeneratedOutput): string {
  const paths = fingerprintPaths(root, output, []);
  const identities = currentFileIdentities(root, paths);
  const copyPath = join(root, COPY_FILE_PATH);
  const copyText = existsSync(copyPath) ? readFileSync(copyPath, 'utf8') : '';
  return fingerprint(
    paths.map((path) => ({
      identity:
        path === COPY_FILE_PATH
          ? usedCopyIdentity(root, output, copyText)
          : (identities.get(path) ?? ''),
      path,
    })),
  );
}

export function deliveredDigestsText(digests: Readonly<Record<string, string>>): string {
  const sorted: Record<string, string> = {};
  for (const path of Object.keys(digests).toSorted()) {
    sorted[path] = digests[path] ?? '';
  }
  return `${JSON.stringify(sorted, null, JSON_INDENT_COUNT)}\n`;
}

export function fingerprint(files: ReadonlyArray<FileIdentity>): string {
  const hash = createHash('sha256');
  for (const { identity, path } of files.toSorted((one, other) =>
    one.path.localeCompare(other.path),
  )) {
    hash.update(path).update('\0').update(identity).update('\0');
  }
  return hash.digest('hex');
}

export function outputsOfFile(file: string): ReadonlyArray<GeneratedOutput> {
  return Object.values(GeneratedOutput).filter((output) =>
    generatedFiles(output).some((prefix) =>
      file === DELIVERED_FILE_NAME
        ? prefix.startsWith(UNTRACKED_OUTPUT_FOLDER)
        : file.startsWith(prefix),
    ),
  );
}

export function saveDeliveredDigests(root: string, output: GeneratedOutput): void {
  const path = join(root, DELIVERED_FILE_NAME);
  const saved = existsSync(path)
    ? (JSON.parse(readFileSync(path, 'utf8')) as Record<string, string>)
    : {};
  for (const file of generatedFiles(output)) {
    if (!file.startsWith(UNTRACKED_OUTPUT_FOLDER)) {
      continue;
    }
    saved[file] = createHash('sha256')
      .update(readFileSync(join(root, file)))
      .digest('hex');
  }
  writeFileSync(path, deliveredDigestsText(saved));
}

export function generatedCommand(output: GeneratedOutput): string {
  switch (output) {
    case GeneratedOutput.BOOK:
      return 'npm run book:build';
    case GeneratedOutput.DRAWING:
      return 'npm run book:draw';
    case GeneratedOutput.FREE_SAMPLE:
      return 'npm run book:free-sample';
    case GeneratedOutput.GIFT:
      return 'npm run book:gift';
    case GeneratedOutput.PORTRAITS:
      return 'npm run book:portraits';
    case GeneratedOutput.SHARE_IMAGE:
      return 'npm run capture:share-image';
    case GeneratedOutput.VIDEO:
      return 'npm run record:video';
  }
}

export function inputPaths(
  output: GeneratedOutput,
  paths: ReadonlyArray<string>,
  importedPaths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const prefixes = inputPrefixes(output);
  const imported = new Set(importedPaths);
  return paths.filter(
    (path) =>
      !path.endsWith(TEST_FILE_SUFFIX) &&
      !excludedInputPrefixes.some((prefix) => path.startsWith(prefix)) &&
      (imported.has(path) || prefixes.some((prefix) => path.startsWith(prefix))),
  );
}

export function generatedAttributeProblems(gitAttributesText: string): ReadonlyArray<string> {
  const lines = new Set(gitAttributesText.split('\n'));
  const problems: string[] = [];
  for (const output of Object.values(GeneratedOutput)) {
    for (const path of generatedFiles(output)) {
      if (path.startsWith(UNTRACKED_OUTPUT_FOLDER)) {
        continue;
      }
      const pattern = path.endsWith('/') ? `${path}**` : path;
      const line = `${pattern} ${GENERATED_ATTRIBUTES}`;
      if (lines.has(line)) {
        continue;
      }
      problems.push(`.gitattributes does not mark ${pattern} as generated: add "${line}"`);
    }
  }
  const deliveredFileLine = `${DELIVERED_FILE_NAME} ${GENERATED_ATTRIBUTES}`;
  if (!lines.has(deliveredFileLine)) {
    problems.push(
      `.gitattributes does not mark ${DELIVERED_FILE_NAME} as generated: add "${deliveredFileLine}"`,
    );
  }
  return problems;
}

export function generatedFiles(output: GeneratedOutput): ReadonlyArray<string> {
  switch (output) {
    case GeneratedOutput.BOOK:
      return [
        'book/out/natal-colorido.pdf',
        'book/out/pinte-por-numero.pdf',
        `public${NUMBERED_BOOK_PATH}`,
        'src/assets/game/',
        'src/assets/pages/',
        'src/assets/samples/',
      ];
    case GeneratedOutput.DRAWING:
      return ['book/art/'];
    case GeneratedOutput.FREE_SAMPLE:
      return [`public${freeSample.path}`];
    case GeneratedOutput.GIFT:
      return ['book/out/correio-do-crispim-cartao.png', 'book/out/correio-do-crispim.pdf'];
    case GeneratedOutput.PORTRAITS:
      return ['src/assets/characters/'];
    case GeneratedOutput.SHARE_IMAGE:
      return [`public${shareImage.path}`];
    case GeneratedOutput.VIDEO:
      return [
        'public/videos/game-preview.mp4',
        'src/assets/videos/game-preview-painted.jpg',
        'src/assets/videos/game-preview-poster.jpg',
      ];
  }
}

export function outputPaths(
  output: GeneratedOutput,
  paths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const prefixes = generatedFiles(output);
  return paths.filter((path) => prefixes.some((prefix) => path.startsWith(prefix)));
}

function inputPrefixes(output: GeneratedOutput): ReadonlyArray<string> {
  switch (output) {
    case GeneratedOutput.BOOK:
      return bookInputPrefixes;
    case GeneratedOutput.DRAWING:
      return ['book/drawing/', 'book/originals/'];
    case GeneratedOutput.FREE_SAMPLE:
      return freeSampleInputPrefixes;
    case GeneratedOutput.GIFT:
      return giftInputPrefixes;
    case GeneratedOutput.PORTRAITS:
      return portraitInputPrefixes;
    case GeneratedOutput.SHARE_IMAGE:
      return ['src/styles/'];
    case GeneratedOutput.VIDEO:
      return ['src/assets/game/teddy/', 'src/styles/'];
  }
}

function entryPaths(output: GeneratedOutput): ReadonlyArray<string> {
  switch (output) {
    case GeneratedOutput.BOOK:
      return bookEntryPaths;
    case GeneratedOutput.DRAWING:
      return [];
    case GeneratedOutput.FREE_SAMPLE:
      return freeSampleEntryPaths;
    case GeneratedOutput.GIFT:
      return giftEntryPaths;
    case GeneratedOutput.PORTRAITS:
      return portraitEntryPaths;
    case GeneratedOutput.SHARE_IMAGE:
      return shareImageEntryPaths;
    case GeneratedOutput.VIDEO:
      return videoEntryPaths;
  }
}

function baseFileIdentities(root: string, baseRef: string): ReadonlyMap<string, string> {
  const identities = new Map<string, string>();
  const listing = gitText(root, ['ls-tree', '-r', '--full-tree', baseRef]);
  if (listing == null) {
    return identities;
  }
  for (const line of listing.split('\n')) {
    const [details = '', path] = line.split('\t');
    const identity = details.slice(details.lastIndexOf(' ') + 1);
    if (path == null) {
      continue;
    }
    identities.set(path, identity);
  }
  return identities;
}

function currentFileIdentities(
  root: string,
  paths: ReadonlyArray<string>,
): ReadonlyMap<string, string> {
  const existingPaths = paths.filter((path) => existsSync(join(root, path)));
  if (existingPaths.length === 0) {
    return new Map();
  }
  const identities = execFileSync('git', ['hash-object', '--stdin-paths'], {
    cwd: root,
    encoding: 'utf8',
    input: existingPaths.join('\n'),
  }).split('\n');
  return new Map(existingPaths.map((path, index) => [path, identities[index] ?? '']));
}

function fingerprintPaths(
  root: string,
  output: GeneratedOutput,
  extraPaths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const paths = [...new Set([repositoryPaths(root), extraPaths].flat())];
  const importedPaths = importedFiles(root, entryPaths(output));
  return [inputPaths(output, paths, importedPaths), outputPaths(output, paths)].flat().toSorted();
}

function gitText(root: string, gitArguments: ReadonlyArray<string>): string | null {
  try {
    return execFileSync('git', gitArguments, { cwd: root, encoding: 'utf8' });
  } catch {
    return null;
  }
}

function usedCopyIdentity(root: string, output: GeneratedOutput, copyText: string): string {
  const consumerTexts: string[] = [];
  for (const path of importedFiles(root, entryPaths(output))) {
    if (
      path === COPY_FILE_PATH ||
      !textInputExtensions.some((extension) => path.endsWith(extension))
    ) {
      continue;
    }
    consumerTexts.push(readFileSync(join(root, path), 'utf8'));
  }
  return createHash('sha256')
    .update(usedCopyText(copyText, consumerTexts.join('\n')))
    .digest('hex');
}

function repositoryPaths(root: string): ReadonlyArray<string> {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
  });
  return output.split('\n').filter((path) => path.length > 0 && existsSync(join(root, path)));
}

export type FileIdentity = { identity: string; path: string };
