import type { Container, Declaration, Document } from 'postcss';
import { AtRule, list, parse, Rule } from 'postcss';
import { isAstroFile } from '#source/checks/file-kinds';

const FADE_PREFIX = 'fade-';
const MEDIA_PREFIX = '@media ';
const MOTION_QUERY = 'prefers-reduced-motion: no-preference';
const directQueryPattern = /^(?!not\b)(?!\(\s*not\b)/iu;
const fadePattern = /(?:^|\s)(?:none|fade-[\w-]+)(?=$|\s)/u;
const motionFeaturePattern = /\bprefers-reduced-motion\s*:\s*no-preference\b/iu;
const movementPattern =
  /^(?:all|block-size|bottom|clip-path|flex|grid|height|inline-size|inset|left|margin|max|min|padding|right|rotate|scale|top|transform|translate|width|(?:column-|row-)?gap)(?:-|$)/u;
const timingPattern =
  /^(?:[-+]?[\d.]|allow-discrete|cubic-bezier|ease|linear|normal|steps?\b|var\(--(?:duration|ease|delay|reveal-delay))/u;
const movementProperties = new Set<string>(['rotate', 'scale', 'transform', 'translate']);
const pointerStatePattern = /:(?:active|hover)\b/u;
const timePattern = /^(?:\d+\.?\d*|\.\d+)m?s$/iu;
const transitionKeywords = new Set<string>([
  'allow-discrete',
  'ease',
  'ease-in',
  'ease-in-out',
  'ease-out',
  'linear',
  'none',
  'normal',
  'step-end',
  'step-start',
]);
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
  const items = list.comma(value);
  const isMoving =
    isMovedByPointer ||
    (/^animation(?:-name)?$/u.test(property) && items.some((item) => !fadePattern.test(item))) ||
  /^(?:all|block-size|bottom|clip-path|flex|grid|height|inline-size|inset|left|margin|max|min|padding|right|rotate|scale|top|transform|translate|width|(?:column-|row-)?gap)(?:-|$)/u;
const timingPattern =
  /^(?:[-+]?[\d.]|allow-discrete|cubic-bezier|ease|linear|normal|steps?\b|var\(--(?:duration|ease|delay|reveal-delay))/u;
  return isMoving && !ancestors.some((ancestor) => isMotionGuard(ancestor))
    ? `moves with ${property} outside ${MOTION_QUERY}`
    : null;
}

function isTransitionProperty(token: string): boolean {
  const name = token.toLowerCase();
  return !transitionKeywords.has(name) && !timePattern.test(name) && !name.includes('(');
}

function transitionItemMoves(item: string): boolean {
  const tokens = list.space(item);
  if (tokens.length === 0 || tokens.some((token) => token.toLowerCase() === 'none')) {
    return false;
  }
  const properties = tokens.filter((token) => isTransitionProperty(token));
  if (properties.length === 0) {
    return true;
  }
  return properties.some((property) => movementPattern.test(property.toLowerCase()));
}

function isMotionAlternative(alternative: string): boolean {
  const query = alternative.trim();
  return (
    directQueryPattern.test(query) && !/\bor\b/iu.test(query) && motionFeaturePattern.test(query)
  );
}

function isMovingTransition(item: string): boolean {
  const property = list.space(item).find((part) => !timingPattern.test(part)) ?? 'all';
  return movementPattern.test(property);
}

function isMotionGuard(ancestor: string): boolean {
  if (!ancestor.startsWith(MEDIA_PREFIX)) {
    return false;
  }
  return list
    .comma(ancestor.slice(MEDIA_PREFIX.length))
    .every((alternative) => isMotionAlternative(alternative));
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
