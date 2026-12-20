import { join } from 'node:path';
import { expect, test } from 'vitest';
import { copyProblems } from '#source/checks/copy-rules';

const ROOT = '/repository';
const copyText = [
  'export const copy = {',
  "  pages: { home: { title: 'Loja Exemplo' } },",
  '  text: {',
  "    giftHeading: 'Presentes',",
  "    lights_label: 'Luzes',",
  "    snowLabel: 'Neve ❄',",
  "    starLabel: 'Estrela',",
  "    treeLabel: 'Árvore © ®',",
  '  } as const,',
  '};',
  '',
].join('\n');

test('visitor copy keys are English camelCase, referenced, and free of icons', () => {
  const sourceTexts = [
    file('source/copy.ts', copyText),
    file(
      'src/components/Gift.astro',
      '<h2>{copy.text.giftHeading}</h2>\n<p>{copy.text.bellLabel}</p>\n',
    ),
    file(
      'src/scripts/lights.ts',
      'const labels = { lights: \'lights_label\', snow: "snowLabel" };\n',
    ),
    file('src/scripts/tree.ts', 'show(copy.text.treeLabel);\nshow(copy.text.bellLabel);\n'),
    file('tests/star.test.ts', 'show(copy.text.starLabel);\n'),
  ];
  expect(copyProblems(ROOT, sourceTexts)).toEqual([
    'source/copy.ts text key lights_label must be English camelCase',
    'source/copy.ts has unreferenced text key starLabel',
    'source/copy.ts is missing text key bellLabel referenced in src/components/Gift.astro, src/scripts/tree.ts',
    'source/copy.ts contains an icon character on line 6',
  ]);
});

test('copy text is not concatenated or interpolated', () => {
  const plus = ['show(copy.text.giftHeading + ', "'!' + name);"].join('');
  const template = ['show(`', '$', '{copy.text.giftHeading} now`);'].join('');
  const astro = [
    '---',
    `const heading = ${['copy.text.giftHeading + ', "'!'"].join('')};`,
    '---',
    `<h2 title={${['`', '$', '{copy.text.giftHeading}`'].join('')}}>{heading}</h2>`,
    `<p>{${['copy.text.giftHeading + ', 'name'].join('')}}</p>`,
    '<p>{copy.text.giftHeading}</p>',
    `<script>show(${['copy.text.giftHeading + ', 'name'].join('')});</script>`,
    '',
  ].join('\n');
  const sourceTexts = [
    file('src/scripts/plus.ts', `${plus}\nshow(1 + 2);\nshow(copy.text.giftHeading);\n`),
    file('src/scripts/template.ts', `${template}\n`),
    file('src/components/Heading.astro', astro),
  ];
  expect(copyProblems(ROOT, sourceTexts)).toEqual([
    'src/scripts/plus.ts:1 composes copy text, use a source/copy.ts function that takes the value',
    'src/scripts/template.ts:1 composes copy text, use a source/copy.ts function that takes the value',
    'src/components/Heading.astro:2 composes copy text, use a source/copy.ts function that takes the value',
    'src/components/Heading.astro:7 composes copy text, use a source/copy.ts function that takes the value',
    'src/components/Heading.astro:4 composes copy text, use a source/copy.ts function that takes the value',
    'src/components/Heading.astro:5 composes copy text, use a source/copy.ts function that takes the value',
  ]);
});

test('book copy keys count as copy and are checked the same way', () => {
  const bookCopyText = [
    'export const copy = {',
    '  text: {',
    "    giftHeading: 'Presentes',",
    '  },',
    '} as const;',
    'export const bookCopy = {',
    '  text: {',
    "    coverTitle: 'Capa',",
    "    coverTitleLine: 'Linha',",
    '  },',
    '} as const;',
    '',
  ].join('\n');
  const template = ['show(`', '$', '{bookCopy.text.coverTitle} now`);'].join('');
  const sourceTexts = [
    file('source/copy.ts', bookCopyText),
    file('book/build/cover.ts', `show(bookCopy.text.coverTitleLine);\n${template}\n`),
    file('src/scripts/gift.ts', 'show(copy.text.giftHeading);\nshow(bookCopy.text.backTitle);\n'),
  ];
  expect(copyProblems(ROOT, sourceTexts)).toEqual([
    'book/build/cover.ts:2 composes copy text, use a source/copy.ts function that takes the value',
    'source/copy.ts is missing text key backTitle referenced in src/scripts/gift.ts',
  ]);
});

test('copy text keeps no placeholders for values', () => {
  const placeholderCopyText = [
    'export const copy = {',
    '  text: {',
    "    giftHeading: 'Presentes para {name}',",
    '  },',
    '} as const;',
    '',
  ].join('\n');
  const sourceTexts = [
    file('source/copy.ts', placeholderCopyText),
    file('src/scripts/gift.ts', 'show(copy.text.giftHeading);\n'),
  ];
  expect(copyProblems(ROOT, sourceTexts)).toEqual([
    'source/copy.ts text key giftHeading has a placeholder, use a function that takes the value',
  ]);
});

test('copy functions let the words agree with a count', () => {
  const countCopyText = [
    'export const copy = { text: {} } as const;',
    'export function giftCount(giftCount: number): string {',
    "  return [String(giftCount), 'presentes'].join(' ');",
    '}',
    '',
  ].join('\n');
  const sourceTexts = [
    file('source/copy.ts', countCopyText),
    file('src/scripts/gift.ts', 'show(giftCount(2));\n'),
  ];
  expect(copyProblems(ROOT, sourceTexts)).toEqual([
    'source/copy.ts writes giftCount with String(), use countedText or countForm so the words agree with the count',
  ]);
});

function file(path: string, text: string): SourceTextFixture {
  return { filePath: join(ROOT, path), text };
}

type SourceTextFixture = { filePath: string; text: string };
