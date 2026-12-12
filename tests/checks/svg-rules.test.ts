import { expect, test } from 'vitest';
import { svgProblems } from '#source/checks/svg-rules.ts';

test('a public svg is a single svg document', () => {
  expect(svgProblems('/repository', '/repository/public/star.svg', '<svg></svg>\n')).toEqual([]);
  expect(svgProblems('/repository', '/repository/public/star.svg', '<g></g>')).toEqual([
    'public/star.svg must contain an <svg> root element',
  ]);
  expect(svgProblems('/repository', '/repository/public/star.svg', '<svg></svg><g>')).toEqual([
    'public/star.svg must end with a closing </svg> tag',
  ]);
  expect(
    svgProblems('/repository', '/repository/public/star.svg', '<svg><!-- x --></svg>'),
  ).toEqual(['public/star.svg has a comment']);
  expect(svgProblems('/repository', '/repository/src/star.svg', '<g></g>')).toEqual([]);
});
