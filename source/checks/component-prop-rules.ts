import { isAstroFile } from '#source/checks/file-kinds';

const classPassPattern = /<([A-Z][A-Za-z0-9]*)\b[^>]*?\sclass(?::list)?=/gsu;
const dynamicTagPattern = /const ([A-Z][A-Za-z0-9]*) = [^;\n]*\? '[a-z]+' : '[a-z]+';/gu;
const elementComponents = new Set<string>(['Image', 'Picture']);
const classPropPattern = /^\s*class\??\s*:/mu;

export function componentPropProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isAstroFile(filePath)) {
    return [];
  }
  const problems: string[] = [];
  const [frontmatterBlock = '', frontmatter = ''] = /^---\n([\s\S]*?)\n---/u.exec(text) ?? [];
  const [, props = ''] = /type Props = \{([\s\S]*?)\};/u.exec(frontmatter) ?? [];
  if (classPropPattern.test(props)) {
    problems.push(`${filePath} accepts a class prop, take a prop that names the choice instead`);
  }
  const dynamicTags = new Set(
    Array.from(frontmatter.matchAll(dynamicTagPattern), ([, name = '']) => name),
  );
  for (const [, component = ''] of text.slice(frontmatterBlock.length).matchAll(classPassPattern)) {
    if (elementComponents.has(component) || dynamicTags.has(component)) {
      continue;
    }
    problems.push(`${filePath} passes a class to ${component}, give it a prop instead`);
  }
  return problems;
}
