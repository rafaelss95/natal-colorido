import { expect, test } from 'vitest';
import { ruleOrderProblems } from '#source/checks/rule-order-rules.ts';

const commentOpening = ['/', '*'].join('');

test('rules are alphabetical with their media queries inside them', () => {
  const sorted = [
    '@import "#styles/layout.css";\n@import "#styles/reset.css";',
    `${commentOpening} note */`,
    '.day2 {}',
    '.day2 .title {}',
    '.day:nth-child(2) {}',
    '.day:nth-child(10) {}',
    '.title {\n  gap: 1rem;\n\n  @media (--tablet-screen) {\n    gap: 2rem;\n  }\n}',
    '@keyframes fade {\n  from {\n    opacity: 0;\n  }\n}',
    '@keyframes rise {}',
    `${commentOpening} open`,
  ].join('\n\n');
  expect(ruleOrderProblems('style.css', sorted)).toEqual([]);
  expect(ruleOrderProblems('main.css', '@import "b.css";\n@import "a.css";\n')).toEqual([
    'main.css imports are not alphabetical at @import "a.css"',
  ]);
  expect(ruleOrderProblems('style.css', '.title {}\n\n.card {}\n')).toEqual([
    'style.css rules are not alphabetical at .card',
  ]);
  expect(ruleOrderProblems('style.css', '.day2 .title {}\n\n.day2 {}\n')).toEqual([
    'style.css rules are not alphabetical at .day2',
  ]);
  expect(ruleOrderProblems('style.css', '.card {\n  .title {}\n\n  .body {}\n}\n')).toEqual([
    'style.css rules are not alphabetical at .body',
  ]);
  expect(ruleOrderProblems('style.css', '@media print {\n  .card {}\n}\n')).toEqual([
    'style.css has a top-level @media print, nest it in the rule it changes',
  ]);
  expect(ruleOrderProblems('style.css', '@keyframes rise {}\n\n.card {}\n')).toEqual([
    'style.css rule .card comes after an at-rule',
  ]);
  expect(ruleOrderProblems('style.css', '@keyframes rise {}\n\n@keyframes fade {}\n')).toEqual([
    'style.css at-rules are not alphabetical at @keyframes fade',
  ]);
});
