import type { Container, Declaration, Document } from 'postcss';
import { AtRule, parse, Rule } from 'postcss';
import { isAstroFile } from '#source/checks/file-kinds';

const FADE_PREFIX = 'fade-';
const REDUCED_MOTION_QUERY = 'prefers-reduced-motion';
const fadePattern = /(?:^|[\s,])(?:none|fade-[\w-]+)(?=$|[\s,])/u;
const movementPattern = /\b(?:all|height|left|rotate|scale|top|transform|translate|width)\b/u;
const movementProperties = new Set<string>(['rotate', 'scale', 'transform', 'translate']);
const pointerStatePattern = /:(?:active|hover)\b/u;
const transitionProperties = new Set<string>(['transition', 'transition-property']);

export function motionProblems(filePath: string, style: string): ReadonlyArray<string> {
  const problems: string[] = [];
  parse(style).walkDecls((declaration) => {
    const problem = declarationProblem(filePath, declaration);
    if (problem != null) {
      problems.push(`${filePath}:${String(declaration.source?.start?.line ?? 1)} ${problem}`);
    }
  });
  return problems;
}

function declarationProblem(filePath: string, declaration: Declaration): string | null {
  const { prop: property, value } = declaration;
  const ancestors = ancestorsOf(declaration);
  const keyframes = ancestors.find((ancestor) => ancestor.startsWith('@keyframes '));
  if (keyframes != null) {
    return keyframes.startsWith(`@keyframes ${FADE_PREFIX}`) && property !== 'opacity'
      ? `changes ${property} in a ${FADE_PREFIX} animation, which only changes opacity`
      : null;
  }
  const isMovedByPointer =
    movementProperties.has(property) &&
    ancestors.some((ancestor) => pointerStatePattern.test(ancestor));
  if (isMovedByPointer && isAstroFile(filePath)) {
    return `writes its own hover movement with ${property}, use a class of animations.css`;
  }
  const isMoving =
    isMovedByPointer ||
    (/^animation(?:-name)?$/u.test(property) && !fadePattern.test(value)) ||
    (transitionProperties.has(property) && movementPattern.test(value));
  return isMoving && !ancestors.some((ancestor) => ancestor.includes(REDUCED_MOTION_QUERY))
    ? `moves with ${property} outside ${REDUCED_MOTION_QUERY}: no-preference`
    : null;
}

function ancestorsOf(declaration: Declaration): ReadonlyArray<string> {
  const ancestors: string[] = [];
  let ancestor: Container | Document | undefined = declaration.parent;
  while (ancestor != null) {
    if (ancestor instanceof AtRule) {
      ancestors.push(`@${ancestor.name} ${ancestor.params}`);
    } else if (ancestor instanceof Rule) {
      ancestors.push(ancestor.selector);
    }
    ancestor = ancestor.parent;
  }
  return ancestors;
}
