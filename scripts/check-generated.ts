import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { OutputDigests } from '#source/generated-files';
import { reportProblems } from '#source/checks/report';
import {
  GeneratedOutput,
  generatedAttributeProblems,
  repositoryDigest,
  repositoryOutputDigest,
  savedOutputs,
  staleOutputProblems,
} from '#source/generated-files';

const root = process.cwd();

function currentDigests(output: GeneratedOutput): OutputDigests {
  return {
    inputDigest: repositoryDigest(root, output),
    outputDigest: repositoryOutputDigest(root, output),
  };
}

const gitAttributesText = readFileSync(join(root, '.gitattributes'), 'utf8');

process.exitCode = reportProblems(
  [
    staleOutputProblems(savedOutputs(root), {
      [GeneratedOutput.BOOK]: currentDigests(GeneratedOutput.BOOK),
      [GeneratedOutput.DRAWING]: currentDigests(GeneratedOutput.DRAWING),
      [GeneratedOutput.GIFT]: currentDigests(GeneratedOutput.GIFT),
      [GeneratedOutput.VIDEO]: currentDigests(GeneratedOutput.VIDEO),
    }),
    generatedAttributeProblems(gitAttributesText),
  ].flat(),
);
