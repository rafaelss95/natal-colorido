import type { Container, Declaration, Node } from 'postcss';
import { AtRule, parse, Rule } from 'postcss';
import selectorParser from 'postcss-selector-parser';

const NEXT_DECLARATION_COUNT = 1;
const OPEN_RANGE_END = Number.POSITIVE_INFINITY;
const breakpointRanges = new Map<string, WidthRange>([
  ['--below-desktop-screen', { maximum: 64, minimum: 0 }],
  ['--below-laptop-screen', { maximum: 48, minimum: 0 }],
  ['--below-wide-screen', { maximum: 80, minimum: 0 }],
  ['--desktop-screen', { maximum: OPEN_RANGE_END, minimum: 64 }],
  ['--laptop-screen', { maximum: OPEN_RANGE_END, minimum: 48 }],
  ['--phone-screen', { maximum: 40, minimum: 0 }],
  ['--tablet-screen', { maximum: OPEN_RANGE_END, minimum: 40 }],
  ['--wide-screen', { maximum: OPEN_RANGE_END, minimum: 80 }],
]);
const heightRanges = new Map<string, WidthRange>([
  ['--short-screen', { maximum: 55, minimum: 0 }],
  ['--tall-screen', { maximum: OPEN_RANGE_END, minimum: 55 }],
]);
const excludedAtRuleNames = new Set<string>(['font-face', 'keyframes']);
const layoutContexts = new Map<string, LayoutContext>([
  [
    '--card-layout',
    {
      features: [
        ['layout', 'rail'],
        ['toolbar', 'top'],
      ],
      range: { maximum: OPEN_RANGE_END, minimum: 48 },
    },
  ],
  [
    '--rail-layout',
    { features: [['layout', 'rail']], range: { maximum: OPEN_RANGE_END, minimum: 0 } },
  ],
  [
    '--side-layout',
    {
      features: [
        ['layout', 'rail'],
        ['toolbar', 'side'],
      ],
      range: { maximum: OPEN_RANGE_END, minimum: 0 },
    },
  ],
  [
    '--stacked-layout',
    {
      features: [
        ['layout', 'stacked'],
        ['toolbar', 'top'],
      ],
      range: { maximum: OPEN_RANGE_END, minimum: 0 },
    },
  ],
  [
    '--top-toolbar-layout',
    { features: [['toolbar', 'top']], range: { maximum: OPEN_RANGE_END, minimum: 0 } },
  ],
]);
const fullRange: WidthRange = { maximum: OPEN_RANGE_END, minimum: 0 };
const shorthandPrefixes = [
  ['animation-', 'animation'],
  ['background-', 'background'],
  ['column-gap', 'gap'],
  ['flex-basis', 'flex'],
  ['flex-grow', 'flex'],
  ['flex-shrink', 'flex'],
  ['font-', 'font'],
  ['grid-template-', 'grid-template'],
  ['inset-', 'inset'],
  ['margin-', 'margin'],
  ['outline-color', 'outline'],
  ['outline-style', 'outline'],
  ['outline-width', 'outline'],
  ['overflow-', 'overflow'],
  ['padding-', 'padding'],
  ['row-gap', 'gap'],
  ['transition-', 'transition'],
] as const;
const physicalInsetNames = new Set<string>(['bottom', 'left', 'right', 'top']);

export function overrideProblems(filePath: string, style: string): ReadonlyArray<string> {
  const declarations = styledDeclarations(parse(style));
  const problems = new Set<string>();
  for (const [index, one] of declarations.entries()) {
    for (const other of declarations.slice(index + NEXT_DECLARATION_COUNT)) {
      if (one.source === other.source || !isOverride(one, other)) {
        continue;
      }
      problems.add(
        `${filePath} sets ${other.property} in "${other.selector}" over "${one.selector}"`,
      );
    }
  }
  return [...problems];
}

function areExclusive(one: SelectorShape, other: SelectorShape): boolean {
  if (one.pseudoElement !== other.pseudoElement) {
    return true;
  }
  if (
    excludesAny(one.excluded, other.simpleSelectors) ||
    excludesAny(other.excluded, one.simpleSelectors)
  ) {
    return true;
  }
  return one.valued.some(([name, value]) =>
    other.valued.some(([otherName, otherValue]) => name === otherName && value !== otherValue),
  );
}

function contextsOverlap(one: MediaContext, other: MediaContext): boolean {
  if (!rangesOverlap(one.range, other.range) || !rangesOverlap(one.height, other.height)) {
    return false;
  }
  for (const [name, value] of one.features) {
    const otherValue = other.features.get(name);
    if (otherValue != null && otherValue !== value) {
      return false;
    }
  }
  return true;
}

function excludesAny(
  excluded: ReadonlyArray<ReadonlyArray<string>>,
  simpleSelectors: ReadonlyArray<string>,
): boolean {
  return excluded.some(
    (compound) =>
      compound.length > 0 && compound.every((simple) => simpleSelectors.includes(simple)),
  );
}

function familyOf(property: string): string {
  if (physicalInsetNames.has(property)) {
    return 'inset';
  }
  for (const [prefix, family] of shorthandPrefixes) {
    if (property.startsWith(prefix)) {
      return family;
    }
  }
  return property;
}

function isOverride(one: StyledDeclaration, other: StyledDeclaration): boolean {
  if (!propertiesCollide(one.property, other.property)) {
    return false;
  }
  if (!contextsOverlap(one.context, other.context)) {
    return false;
  }
  if (!sharesIdentity(one.shape, other.shape) || !sharesAncestors(one.shape, other.shape)) {
    return false;
  }
  return !areExclusive(one.shape, other.shape);
}

function mediaContext(conditions: ReadonlyArray<string>): MediaContext {
  let range = fullRange;
  let height = fullRange;
  const features = new Map<string, string>();
  for (const condition of conditions) {
    for (const part of condition.split(/\band\b/u)) {
      const text = part.trim().replaceAll(/^\(+|\)+$/gu, '');
      const layout = layoutContexts.get(text);
      const breakpoint = layout?.range ?? breakpointRanges.get(text);
      const heightRange = heightRanges.get(text);
      for (const [name, value] of layout?.features ?? []) {
        features.set(name, value);
      }
      if (breakpoint != null) {
        range = tighten(range, breakpoint);
        continue;
      }
      if (heightRange != null) {
        height = tighten(height, heightRange);
        continue;
      }
      const [name = '', value = ''] = text.split(':').map((piece) => piece.trim());
      features.set(name, value);
    }
  }
  return { features, height, range };
}

function propertiesCollide(one: string, other: string): boolean {
  if (one === other) {
    return true;
  }
  return familyOf(one) === other || familyOf(other) === one;
}

function rangesOverlap(one: WidthRange, other: WidthRange): boolean {
  return Math.max(one.minimum, other.minimum) < Math.min(one.maximum, other.maximum);
}

function selectorShape(selector: string): SelectorShape {
  const simpleSelectors: string[] = [];
  const excluded: string[][] = [];
  const valued: [string, string][] = [];
  let pseudoElement = '';
  const root = selectorParser().astSync(selector);
  const [first] = root.nodes;
  const nodes = first?.nodes ?? [];
  const lastCombinator = nodes.findLastIndex((node) => node.type === 'combinator');
  const ancestors: string[] = [];
  for (const node of nodes.slice(0, Math.max(lastCombinator, 0))) {
    if (node.type === 'combinator') {
      continue;
    }
    ancestors.push(node.toString().trim());
  }
  for (const node of nodes.slice(lastCombinator + NEXT_DECLARATION_COUNT)) {
    if (node.type === 'pseudo' && node.value.startsWith('::')) {
      pseudoElement = node.toString();
      continue;
    }
    if (node.type === 'pseudo' && node.value === ':not') {
      for (const argument of node.nodes) {
        excluded.push(argument.nodes.map((part) => part.toString().trim()));
      }
      continue;
    }
    if (node.type === 'attribute' && node.value != null) {
      valued.push([node.attribute, node.value]);
    }
    if (node.type === 'pseudo' && node.nodes.length > 0) {
      valued.push([node.value, node.nodes.toString()]);
    }
    simpleSelectors.push(node.toString().trim());
  }
  const identity = simpleSelectors.filter(
    (simple) => !simple.startsWith(':') || simple.startsWith(':nth'),
  );
  return { ancestors, excluded, identity, pseudoElement, simpleSelectors, valued };
}

function sharesAncestors(one: SelectorShape, other: SelectorShape): boolean {
  const isOneInOther = one.ancestors.every((simple) => other.ancestors.includes(simple));
  const isOtherInOne = other.ancestors.every((simple) => one.ancestors.includes(simple));
  return isOneInOther || isOtherInOne;
}

function sharesIdentity(one: SelectorShape, other: SelectorShape): boolean {
  const isOneInOther = one.identity.every((simple) => other.simpleSelectors.includes(simple));
  const isOtherInOne = other.identity.every((simple) => one.simpleSelectors.includes(simple));
  return isOneInOther || isOtherInOne;
}

function styledDeclarations(root: Container): ReadonlyArray<StyledDeclaration> {
  const declarations: StyledDeclaration[] = [];
  root.walkDecls((declaration: Declaration) => {
    const conditions: string[] = [];
    let selectors: ReadonlyArray<string> = [];
    let parent: Node | undefined = declaration.parent;
    while (parent != null) {
      if (parent instanceof AtRule && excludedAtRuleNames.has(parent.name)) {
        return;
      }
      if (parent instanceof AtRule && parent.name === 'media') {
        conditions.push(parent.params);
      }
      if (parent instanceof Rule && selectors.length === 0) {
        ({ selectors } = parent);
      }
      parent = parent.parent;
    }
    const context = mediaContext(conditions);
    for (const selector of selectors) {
      declarations.push({
        context,
        property: declaration.prop.toLowerCase(),
        selector,
        shape: selectorShape(selector),
        source: declaration,
      });
    }
  });
  return declarations;
}

function tighten(range: WidthRange, limit: WidthRange): WidthRange {
  return {
    maximum: Math.min(range.maximum, limit.maximum),
    minimum: Math.max(range.minimum, limit.minimum),
  };
}

type LayoutContext = { features: ReadonlyArray<readonly [string, string]>; range: WidthRange };

type MediaContext = {
  features: ReadonlyMap<string, string>;
  height: WidthRange;
  range: WidthRange;
};

type SelectorShape = {
  ancestors: ReadonlyArray<string>;
  excluded: ReadonlyArray<ReadonlyArray<string>>;
  identity: ReadonlyArray<string>;
  pseudoElement: string;
  simpleSelectors: ReadonlyArray<string>;
  valued: ReadonlyArray<readonly [string, string]>;
};

type StyledDeclaration = {
  context: MediaContext;
  property: string;
  selector: string;
  shape: SelectorShape;
  source: Declaration;
};

type WidthRange = { maximum: number; minimum: number };
