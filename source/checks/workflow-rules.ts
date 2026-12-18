import { isWorkflowFile, normalizedPath } from '#source/checks/file-kinds';

const ALL_CHECKS_JOB_NAME = 'all-checks';
const DRAFT_CONDITION = 'github.event.pull_request.draft == false';
const MERGE_WORKFLOW_FILE = 'merge-pull-requests.yml';
const OWNER_TOKEN_NAME = 'GENERATED_FILES_TOKEN';
const expressionPattern = /\$\{\{.*?\}\}/gu;
const inlineCodePattern = /^\s*(?:- )?run: (?:[|>]|.*(?:&&|\|\||[;|`]|\$\())/u;
const jobNamePattern = /^ {2}([a-z0-9-]+):\s*$/u;
const runStepPattern = /^\s*- run: (npm run [\w:-]+|npm test)\s*$/u;
const setupCommands = new Set<string>(['npm run build', 'npm run install:gitleaks']);
const pullRequestTypes = ['opened', 'ready_for_review', 'reopened', 'synchronize'] as const;
const mergeEvents = ['pull_request', 'pull_request_review', 'pull_request_review_comment'] as const;
const reviewEvents = ['pull_request_review', 'pull_request_review_comment'] as const;

export function workflowProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isWorkflowFile(filePath) || !/^on:/mu.test(text)) {
    return [];
  }
  const problems = [inlineCodeProblems(filePath, text), ownerTokenProblems(filePath, text)].flat();
  if (!/^[ \t]*pull_request:/mu.test(text)) {
    return problems;
  }
  for (const type of pullRequestTypes) {
    if (new RegExp(`^[ \\t]*-[ \\t]+${type}[ \\t]*$`, 'mu').test(text)) {
      continue;
    }
    problems.push(`${filePath} pull_request trigger is missing ${type}`);
  }
  if (!text.includes('cancel-in-progress: true')) {
    problems.push(`${filePath} does not cancel the older run`);
  }
  for (const [name, body] of jobBodies(text)) {
    problems.push(...unsortedStepProblems(filePath, name, body));
    if (body.includes(DRAFT_CONDITION)) {
      continue;
    }
    problems.push(`${filePath} job ${name} runs on a draft pull request`);
  }
  return [problems, uncountedJobProblems(filePath, text)].flat();
}

function inlineCodeProblems(filePath: string, text: string): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const [index, line] of text.split('\n').entries()) {
    if (!inlineCodePattern.test(line.replaceAll(expressionPattern, ''))) {
      continue;
    }
    problems.push(`${filePath}:${String(index + 1)} has code in the workflow, move it to scripts`);
  }
  return problems;
}

function uncountedJobProblems(filePath: string, text: string): ReadonlyArray<string> {
  const bodies = jobBodies(text);
  const allChecksBody = bodies.get(ALL_CHECKS_JOB_NAME);
  if (allChecksBody == null) {
    return [];
  }
  const problems: string[] = [];
  for (const name of bodies.keys()) {
    if (name === ALL_CHECKS_JOB_NAME || allChecksBody.includes(`      - ${name}\n`)) {
      continue;
    }
    problems.push(`${filePath} job ${ALL_CHECKS_JOB_NAME} does not wait for ${name}`);
  }
  return problems;
}

function unsortedStepProblems(filePath: string, name: string, body: string): ReadonlyArray<string> {
  const problems: string[] = [];
  let group: string[] = [];
  for (const line of [body.split('\n'), ['']].flat()) {
    const [, command] = runStepPattern.exec(line) ?? [];
    if (command != null && !setupCommands.has(command)) {
      group.push(command);
      continue;
    }
    if (group.join('\n') !== group.toSorted().join('\n')) {
      problems.push(`${filePath} job ${name} runs ${group.join(', ')} out of alphabetical order`);
    }
    group = [];
  }
  return problems;
}

function ownerTokenProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!text.includes(OWNER_TOKEN_NAME)) {
    return [];
  }
  const isMergeWorkflow = normalizedPath(filePath).endsWith(MERGE_WORKFLOW_FILE);
  const events = isMergeWorkflow ? mergeEvents : reviewEvents;
  const problems = events.flatMap((eventName) =>
    hasEvent(text, eventName)
      ? [
          `${filePath} passes ${OWNER_TOKEN_NAME} to ${eventName}, and that event runs the pull request workflow`,
        ]
      : [],
  );
  if (isMergeWorkflow && !/^ *ref: main\s*$/mu.test(text)) {
    return [...problems, `${filePath} has to check out main while it can read ${OWNER_TOKEN_NAME}`];
  }
  return problems;
}

function hasEvent(text: string, eventName: string): boolean {
  return new RegExp(`^[ \\t]*${eventName}:[ \\t]*$`, 'mu').test(text);
}

function jobBodies(text: string): ReadonlyMap<string, string> {
  const [, jobs = ''] = text.split(/^jobs:\s*$/mu);
  const bodies = new Map<string, string>();
  let currentName = '';
  for (const line of jobs.split('\n')) {
    const [, name] = jobNamePattern.exec(line) ?? [];
    if (name != null) {
      currentName = name;
      bodies.set(name, '');
      continue;
    }
    if (currentName.length > 0) {
      bodies.set(currentName, `${bodies.get(currentName) ?? ''}${line}\n`);
    }
  }
  return bodies;
}
