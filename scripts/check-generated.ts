import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { reportProblems } from '#source/checks/report';
import {
  GeneratedOutput,
  baseFingerprint,
  changedGeneratedFiles,
  currentFingerprint,
  generatedAttributeProblems,
  generatedCommand,
  generationOrder,
  outputsOfFile,
} from '#source/generated-files';
import { hasSameLook, isPictureFile } from '#source/picture-comparison';

const MAXIMUM_PASS_COUNT = 3;
const root = process.cwd();
const baseRef = process.env.GENERATED_BASE_REF ?? 'origin/main';
const isCheck = process.argv.includes('--check');

function runGenerator(output: GeneratedOutput): void {
  switch (output) {
    case GeneratedOutput.BOOK:
      runScript('book:build', {});
      break;
    case GeneratedOutput.DRAWING:
      runScript('book:draw', {});
      break;
    case GeneratedOutput.FREE_SAMPLE:
      runScript('book:free-sample', {});
      break;
    case GeneratedOutput.GIFT:
      runScript('book:gift', {});
      break;
    case GeneratedOutput.PORTRAITS:
      runScript('book:portraits', {});
      break;
    case GeneratedOutput.SHARE_IMAGE:
      runScript('build', {});
      runScript('capture:share-image', {});
      break;
    case GeneratedOutput.VIDEO:
      runScript('build', { WORKERS_CI_BRANCH: 'main' });
      runScript('record:video', {});
      runScript('build', {});
      break;
  }
}

function keepCommittedLooks(): void {
  for (const file of changedGeneratedFiles(root)) {
    if (!isPictureFile(file) || !hasSameLook(root, file)) {
      continue;
    }
    execFileSync('git', ['checkout', '--', file], { cwd: root });
    process.stdout.write(`${file} only differs in antialiasing, so the committed file stays\n`);
  }
}

function runScript(script: string, environment: Readonly<Record<string, string>>): void {
  execFileSync('npm', ['run', '-s', script], {
    cwd: root,
    env: { ...process.env, ...environment },
    stdio: 'inherit',
  });
}

const lastFingerprints = new Map<GeneratedOutput, string>(
  generationOrder.map((output) => [output, baseFingerprint(root, output, baseRef)]),
);
const generatedOutputs: GeneratedOutput[] = [];
for (let pass = 0; pass < MAXIMUM_PASS_COUNT; pass += 1) {
  let hasGenerated = false;
  for (const output of generationOrder) {
    if (currentFingerprint(root, output) === lastFingerprints.get(output)) {
      continue;
    }
    process.stdout.write(`${generatedCommand(output)}\n`);
    runGenerator(output);
    keepCommittedLooks();
    generatedOutputs.push(output);
    lastFingerprints.set(output, currentFingerprint(root, output));
    hasGenerated = true;
  }
  if (!hasGenerated) {
    break;
  }
}
if (generatedOutputs.length === 0) {
  process.stdout.write(`no generated output reads a file that changed since ${baseRef}\n`);
}
const changedFiles = changedGeneratedFiles(root);
const problems = [
  generatedAttributeProblems(readFileSync(join(root, '.gitattributes'), 'utf8')),
  isCheck
    ? changedFiles.map(
        (file) =>
          `${file} changes when ${outputsOfFile(file)
            .map((output) => generatedCommand(output))
            .join(
              ' and ',
            )} runs again in CI: run the Update generated files workflow on this branch`,
      )
    : [],
].flat();
if (!isCheck && changedFiles.length > 0) {
  process.stdout.write(`these generated files changed:\n${changedFiles.join('\n')}\n`);
}
process.exitCode = reportProblems(problems);
