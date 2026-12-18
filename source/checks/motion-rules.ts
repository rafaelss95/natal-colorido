import type { Container, Declaration, Document } from 'postcss';
import { AtRule, list, parse, Rule } from 'postcss';
import { isAstroFile } from '#source/checks/file-kinds';

const FADE_PREFIX = 'fade-';
const MEDIA_PREFIX = '@media ';
const MOTION_QUERY = 'prefers-reduced-motion: no-preference';
const alternativeQueryPattern = /\b(?:not|or)\b/iu;
const animationPropertyPattern = /^animation(?:-name)?$/u;
const motionFeaturePattern = /\bprefers-reduced-motion\s*:\s*no-preference\b/iu;
const movementPattern =
  /^(?:all|block-size|bottom|clip-path|flex|grid|height|inline-size|inset|left|margin|max|min|padding|right|rotate|scale|top|transform|translate|width|(?:column-|row-)?gap)(?:-|$)/iu;
const movementProperties = new Set<string>(['rotate', 'scale', 'transform', 'translate']);
const pointerStatePattern = /:(?:active|hover)\b/u;
const timingPattern =
  /^(?:[-+]?[\d.]|allow-discrete$|cubic-bezier\(|ease|linear|normal$|step|var\(--(?:delay|duration|ease|reveal-delay))/iu;
const transitionPropertyPattern = /^transition(?:-property)?$/u;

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
  const items = list.comma(value);
  const isMoving =
    isMovedByPointer ||
    (animationPropertyPattern.test(property) && items.some((item) => !isStillAnimation(item))) ||
    (transitionPropertyPattern.test(property) && items.some((item) => isMovingTransition(item)));
  return isMoving && !ancestors.some((ancestor) => isMotionGuard(ancestor))
    ? `moves with ${property} outside ${MOTION_QUERY}`
    : null;
}

function isMotionGuard(ancestor: string): boolean {
  if (!ancestor.startsWith(MEDIA_PREFIX)) {
    return false;
  }
  return list
    .comma(ancestor.slice(MEDIA_PREFIX.length))
    .every((query) => motionFeaturePattern.test(query) && !alternativeQueryPattern.test(query));
}

function isMovingTransition(item: string): boolean {
  const property = list.space(item).find((part) => !timingPattern.test(part)) ?? 'all';
  return movementPattern.test(property);
}

function isStillAnimation(item: string): boolean {
  return item === 'none' || list.space(item).some((part) => part.startsWith(FADE_PREFIX));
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
