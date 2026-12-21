import { expect, test } from 'vitest';
import { motionProblems } from '#source/checks/motion-rules';

const COMPONENT_PATH = 'src/components/Card.astro';
const SHEET_PATH = 'src/styles/animations.css';

test('an animation or a transition that moves waits for no-preference', () => {
  const style = [
    '.card { animation: fall 2s; }',
    '.card { transition: color 1s, transform 1s; }',
    '@media (prefers-reduced-motion: no-preference) { .card { animation: fall 2s; } }',
    '.card { @media (prefers-reduced-motion: no-preference) { transition: transform 1s; } }',
    '.card { animation: fade-in 1s, fall 2s; }',
    '@media (prefers-reduced-motion: reduce) { .card { transition: clip-path 1s; } }',
    '',
  ].join('\n');
  expect(motionProblems(COMPONENT_PATH, style)).toEqual([
    `${COMPONENT_PATH}:1 moves with animation outside prefers-reduced-motion: no-preference`,
    `${COMPONENT_PATH}:2 moves with transition outside prefers-reduced-motion: no-preference`,
    `${COMPONENT_PATH}:5 moves with animation outside prefers-reduced-motion: no-preference`,
    `${COMPONENT_PATH}:6 moves with transition outside prefers-reduced-motion: no-preference`,
  ]);
});

test('a transition finds its property anywhere in the item', () => {
  const style = [
    '.card { transition: 1s transform; }',
    '.card { transition: ease 1s transform 50ms; }',
    '.card { transition: allow-discrete 1s transform; }',
    '.card { transition: 1s cubic-bezier(0.2, 0, 0, 1) transform; }',
    '.card { transition: 200ms; }',
    '.card { transition: 1s color; }',
    '.card { transition: ease 1s color; }',
    '.card { transition: none 1s; }',
    '@media (prefers-reduced-motion: no-preference) { .card { transition: 1s transform; } }',
    '',
  ].join('\n');
  expect(motionProblems(SHEET_PATH, style)).toEqual([
    `${SHEET_PATH}:1 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:2 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:3 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:4 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:5 moves with transition outside prefers-reduced-motion: no-preference`,
  ]);
});

test('a layout property waits for no-preference', () => {
  const style = [
    '.card { transition: clip-path 1s; }',
    '.card { transition: grid-template-rows 1s; }',
    '.card { transition: inset 1s; }',
    '.card { transition: margin 1s; }',
    '.card { transition: padding 1s; }',
    '.card { transition: block-size 1s; }',
    '.card { transition: column-gap 1s; }',
    '.card { transition: inline-size 1s; }',
    '.card { transition: row-gap 1s; }',
    '@media (prefers-reduced-motion: no-preference) { .card { transition: grid-template-rows 1s; } }',
    '',
  ].join('\n');
  expect(motionProblems(SHEET_PATH, style)).toEqual([
    `${SHEET_PATH}:1 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:2 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:3 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:4 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:5 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:6 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:7 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:8 moves with transition outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:9 moves with transition outside prefers-reduced-motion: no-preference`,
  ]);
});

test('only a no-preference media query guards movement', () => {
  const style = [
    '@media (prefers-reduced-motion: no-preference) { .card { animation: fall 2s; } }',
    '@media (hover: hover) and (prefers-reduced-motion: no-preference) { .card { animation: fall 2s; } }',
    '@media (prefers-reduced-motion: reduce) { .card { animation: fall 2s; } }',
    '@media (prefers-reduced-motion) { .card { animation: fall 2s; } }',
    '.prefers-reduced-motion { animation: fall 2s; }',
    '@media not (prefers-reduced-motion: no-preference) { .card { animation: fall 2s; } }',
    '@media (not (prefers-reduced-motion: no-preference)) { .card { animation: fall 2s; } }',
    '@media (prefers-reduced-motion: no-preference), (min-width: 1px) { .card { animation: fall 2s; } }',
    '@media (prefers-reduced-motion: no-preference) or (hover: hover) { .card { animation: fall 2s; } }',
    '',
  ].join('\n');
  expect(motionProblems(SHEET_PATH, style)).toEqual([
    `${SHEET_PATH}:3 moves with animation outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:4 moves with animation outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:5 moves with animation outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:6 moves with animation outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:7 moves with animation outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:8 moves with animation outside prefers-reduced-motion: no-preference`,
    `${SHEET_PATH}:9 moves with animation outside prefers-reduced-motion: no-preference`,
  ]);
});

test('a query that can match without no-preference is not a guard', () => {
  const queries = [
    '((min-width: 1px) or (prefers-reduced-motion: no-preference))',
    '(hover: hover) and (not (prefers-reduced-motion: no-preference))',
  ];
  for (const query of queries) {
    const style = `@media ${query} { .card { animation: fall 2s; } }\n`;
    expect(motionProblems(SHEET_PATH, style)).toHaveLength(1);
  }
});

test('a time written as a function does not hide the property after it', () => {
  for (const time of ['calc(2 * 1s)', 'var(--entry-delay)']) {
    const style = `.card { transition: ${time} transform; }\n`;
    expect(motionProblems(SHEET_PATH, style)).toHaveLength(1);
  }
});

test('an animation with a fill mode of none still moves', () => {
  expect(motionProblems(SHEET_PATH, '.card { animation: 1s none fall; }\n')).toHaveLength(1);
});

test('a fade and a change of color never need the guard', () => {
  const style = [
    '.card { animation: fade-in 1s; transition: color 1s; }',
    '.card { animation: none; transition: none; }',
    '@keyframes fade-in { from { opacity: 0; } }',
    '@keyframes fall { to { transform: none; } }',
    '',
  ].join('\n');
  expect(motionProblems(SHEET_PATH, style)).toEqual([]);
});

test('a fade that moves is not a fade', () => {
  expect(
    motionProblems(SHEET_PATH, '@keyframes fade-up { from { translate: 0 1rem; } }\n'),
  ).toEqual([`${SHEET_PATH}:1 changes translate in a fade- animation, which only changes opacity`]);
});

test('a component takes its hover movement from the shared classes', () => {
  const style = '.card:hover { @media (hover: hover) { scale: 1.1; } }\n';
  expect(motionProblems(COMPONENT_PATH, style)).toEqual([
    `${COMPONENT_PATH}:1 writes its own hover movement with scale, use a class of animations.css`,
  ]);
  expect(motionProblems(SHEET_PATH, style)).toEqual([
    `${SHEET_PATH}:1 moves with scale outside prefers-reduced-motion: no-preference`,
  ]);
  expect(motionProblems(COMPONENT_PATH, '.card[data-open] { rotate: 45deg; }\n')).toEqual([]);
});
