import { reportProblems } from '#source/checks/report';
import {
  GeneratedOutput,
  repositoryDigest,
  savedDigests,
  staleOutputProblems,
} from '#source/generated-inputs';

const root = process.cwd();
const currentDigests = {
  [GeneratedOutput.BOOK]: repositoryDigest(root, GeneratedOutput.BOOK),
  [GeneratedOutput.DRAWING]: repositoryDigest(root, GeneratedOutput.DRAWING),
  [GeneratedOutput.GIFT]: repositoryDigest(root, GeneratedOutput.GIFT),
  [GeneratedOutput.VIDEO]: repositoryDigest(root, GeneratedOutput.VIDEO),
};
process.exitCode = reportProblems(staleOutputProblems(savedDigests(root), currentDigests));
