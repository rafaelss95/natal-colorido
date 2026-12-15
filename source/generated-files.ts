import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { usedCopyText } from '#source/copy-usage';
import { NUMBERED_BOOK_PATH } from '#source/game-drawings';
import { importedFiles } from '#source/import-graph';

const GENERATED_ATTRIBUTES = '-merge linguist-generated';
const SAVED_FILE_NAME = 'generated-files.json';
const UNTRACKED_OUTPUT_FOLDER = 'book/out/';
const MAXIMUM_LINE_CHARACTER_COUNT = 100;
const bookEntryPaths = ['book/build/build-book.ts'] as const;
const bookInputPrefixes = [
  'book/art/',
  'book/build/book.css',
  'book/build/logo-mark.svg',
  'book/build/numbered-book.css',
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
const videoEntryPaths = [
  'scripts/record-game-video.ts',
  'src/layouts/BaseLayout.astro',
  'src/scripts/game.ts',
  'src/sections/GamePainting.astro',
] as const;
const testFileSuffix = '.test.ts';
const textInputExtensions = ['.astro', '.css', '.ts'] as const;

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
  importedPaths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const prefixes = inputPrefixes(output);
  const imported = new Set(importedPaths);
  return paths.filter(
    (path) =>
      !path.endsWith(testFileSuffix) &&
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
  const savedFileLine = `${SAVED_FILE_NAME} ${GENERATED_ATTRIBUTES}`;
  if (!lines.has(savedFileLine)) {
    problems.push(
      `.gitattributes does not mark ${SAVED_FILE_NAME} as generated: add "${savedFileLine}"`,
    );
  }
  return problems;
}

export function generatedFiles(output: GeneratedOutput): ReadonlyArray<string> {
  switch (output) {
    case GeneratedOutput.BOOK: {
      return [
        'book/out/natal-colorido.pdf',
        `public${NUMBERED_BOOK_PATH}`,
        'src/assets/game/',
        'src/assets/pages/',
        'src/assets/samples/',
      ];
    }
    case GeneratedOutput.DRAWING: {
      return ['book/art/'];
    }
    case GeneratedOutput.GIFT: {
      return ['book/out/correio-do-crispim-cartao.png', 'book/out/correio-do-crispim.pdf'];
    }
    case GeneratedOutput.VIDEO: {
      return ['public/videos/game-preview.mp4', 'src/assets/videos/game-preview-poster.jpg'];
    }
  }
}

export function outputPaths(
  output: GeneratedOutput,
  paths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const prefixes = generatedFiles(output);
  return paths.filter((path) => prefixes.some((prefix) => path.startsWith(prefix)));
}

export function repositoryDigest(root: string, output: GeneratedOutput): string {
  const importedPaths = importedFiles(root, entryPaths(output));
  return pathsDigest(root, inputPaths(output, repositoryPaths(root), importedPaths));
}

export function repositoryOutputDigest(root: string, output: GeneratedOutput): string {
  return pathsDigest(root, outputPaths(output, repositoryPaths(root)));
}

export function savedOutputs(root: string): SavedOutputs {
  const path = join(root, SAVED_FILE_NAME);
  if (!existsSync(path)) {
    return {};
  }
  const saved = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
  const outputs: SavedOutputs = {};
  for (const output of Object.values(GeneratedOutput)) {
    const entry = saved[output];
    if (!isSavedOutput(entry)) {
      continue;
    }
    outputs[output] = entry;
  }
  return outputs;
}

export function saveRepositoryDigest(root: string, output: GeneratedOutput): void {
  const outputs: SavedOutputs = {
    ...savedOutputs(root),
    [output]: {
      command: generatedCommand(output),
      files: generatedFiles(output),
      inputDigest: repositoryDigest(root, output),
      outputDigest: repositoryOutputDigest(root, output),
    },
  };
  const sorted: SavedOutputs = {};
  for (const name of Object.values(GeneratedOutput)) {
    const entry = outputs[name];
    if (entry == null) {
      continue;
    }
    sorted[name] = entry;
  }
  writeFileSync(join(root, SAVED_FILE_NAME), savedOutputsText(sorted));
}

export function savedOutputsText(outputs: SavedOutputs): string {
  const entries: string[] = [];
  for (const [name, entry] of Object.entries(outputs)) {
    const fields = [
      `    "command": ${JSON.stringify(entry.command)}`,
      filesField(entry.files),
      `    "inputDigest": ${JSON.stringify(entry.inputDigest)}`,
      `    "outputDigest": ${JSON.stringify(entry.outputDigest)}`,
    ];
    entries.push(`  ${JSON.stringify(name)}: {\n${fields.join(',\n')}\n  }`);
  }
  return `{\n${entries.join(',\n')}\n}\n`;
}

export function staleOutputProblems(
  saved: SavedOutputs,
  current: Readonly<Record<GeneratedOutput, OutputDigests>>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const output of Object.values(GeneratedOutput)) {
    const command = generatedCommand(output);
    const entry = saved[output];
    if (entry?.inputDigest !== current[output].inputDigest) {
      problems.push(`the ${output} output is out of date with its inputs: run ${command}`);
      continue;
    }
    if (entry.outputDigest === current[output].outputDigest) {
      continue;
    }
    problems.push(
      `the files of the ${output} output changed outside ${command}: run ${command} instead of editing them`,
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
      return giftInputPrefixes;
    }
    case GeneratedOutput.VIDEO: {
      return ['src/assets/game/teddy/', 'src/styles/'];
    }
  }
}

function entryPaths(output: GeneratedOutput): ReadonlyArray<string> {
  switch (output) {
    case GeneratedOutput.BOOK: {
      return bookEntryPaths;
    }
    case GeneratedOutput.DRAWING: {
      return [];
    }
    case GeneratedOutput.GIFT: {
      return giftEntryPaths;
    }
    case GeneratedOutput.VIDEO: {
      return videoEntryPaths;
    }
  }
}

function filesField(files: ReadonlyArray<string>): string {
  const quotedFiles = files.map((file) => JSON.stringify(file));
  const oneLine = `    "files": [${quotedFiles.join(', ')}]`;
  if (oneLine.length < MAXIMUM_LINE_CHARACTER_COUNT) {
    return oneLine;
  }
  return `    "files": [\n${quotedFiles.map((file) => `      ${file}`).join(',\n')}\n    ]`;
}

function isSavedOutput(entry: unknown): entry is SavedOutput {
  return (
    typeof entry === 'object' && entry != null && 'inputDigest' in entry && 'outputDigest' in entry
  );
}

function pathsDigest(root: string, paths: ReadonlyArray<string>): string {
  return inputDigest(
    usedInputFiles(paths.map((path) => ({ content: readFileSync(join(root, path)), path }))),
  );
}

function usedInputFiles(files: ReadonlyArray<InputFile>): ReadonlyArray<InputFile> {
  const copyFile = files.find(({ path }) => path === COPY_FILE_PATH);
  if (copyFile == null) {
    return files;
  }
  const consumerTexts: string[] = [];
  for (const { content, path } of files) {
    if (
      path === COPY_FILE_PATH ||
      !textInputExtensions.some((extension) => path.endsWith(extension))
    ) {
      continue;
    }
    consumerTexts.push(content.toString());
  }
  const copyText = usedCopyText(copyFile.content.toString(), consumerTexts.join('\n'));
  return files.map((file) => (file === copyFile ? { content: copyText, path: file.path } : file));
}

function repositoryPaths(root: string): ReadonlyArray<string> {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
  });
  return output.split('\n').filter((path) => path.length > 0 && existsSync(join(root, path)));
}

export type InputFile = { content: Buffer | string; path: string };

export type OutputDigests = { inputDigest: string; outputDigest: string };

type SavedOutput = {
  command: string;
  files: ReadonlyArray<string>;
  inputDigest: string;
  outputDigest: string;
};

export type SavedOutputs = Partial<Record<GeneratedOutput, SavedOutput>>;
