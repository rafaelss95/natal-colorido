import { isWorkflowFile } from '#source/checks/file-kinds.ts';

const draftCondition = 'github.event.pull_request.draft == false';
const jobNamePattern = /^ {2}([a-z0-9-]+):\s*$/u;
const pullRequestTypes = ['opened', 'ready_for_review', 'reopened', 'synchronize'] as const;

export function workflowProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isWorkflowFile(filePath) || !/^on:/mu.test(text) || !/^[ \t]*pull_request:/mu.test(text)) {
    return [];
  }
  const problems: string[] = [];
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
    if (body.includes(draftCondition)) {
      continue;
    }
    problems.push(`${filePath} job ${name} runs on a draft pull request`);
  }
  return problems;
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
