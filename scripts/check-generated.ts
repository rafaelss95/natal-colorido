import type { OutputDigests } from '#source/generated-files';
import { reportProblems } from '#source/checks/report';
import {
  GeneratedOutput,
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

process.exitCode = reportProblems(
  staleOutputProblems(savedOutputs(root), {
    [GeneratedOutput.BOOK]: currentDigests(GeneratedOutput.BOOK),
    [GeneratedOutput.DRAWING]: currentDigests(GeneratedOutput.DRAWING),
    [GeneratedOutput.GIFT]: currentDigests(GeneratedOutput.GIFT),
    [GeneratedOutput.VIDEO]: currentDigests(GeneratedOutput.VIDEO),
  }),
);
