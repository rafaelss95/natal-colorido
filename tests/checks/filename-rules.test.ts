import { expect, test } from 'vitest';
import { filenameProblems } from '#source/checks/filename-rules.ts';

test('files outside the routes are named in English', () => {
  const root = '/repository';
  const filePaths = [
    '/repository/src/components/cards/gift/Card.astro',
    '/repository/src/components/cards/gift/large/Card.astro',
    '/repository/vendor/a/b/c/d/e.ts',
    '/repository/src/pages/lista-de-presentes.astro',
    '/repository/src/components/lista-de-presentes.astro',
    '/repository/public/gift-list.svg',
  ];
  expect(filenameProblems(root, filePaths)).toEqual([
    'src/components/lista-de-presentes.astro must name the component in PascalCase',
    'src/components/lista-de-presentes.astro must name the file in English',
  ]);
});

test('components are PascalCase and every other file is kebab-case', () => {
  const root = '/repository';
  const filePaths = [
    '/repository/src/components/GiftCard.astro',
    '/repository/src/components/gift-card.astro',
    '/repository/src/components/cards/GiftCard.astro',
    '/repository/src/components/Cards/GiftCard.astro',
    '/repository/src/layouts/Base.astro',
    '/repository/src/sections/Hero.astro',
    '/repository/src/sections/final-call.astro',
    '/repository/src/pages/index.astro',
    '/repository/src/pages/404.astro',
    '/repository/src/pages/presentes/[slug].astro',
    '/repository/src/pages/blog/[...caminho].astro',
    '/repository/src/pages/Presentes.astro',
    '/repository/src/scripts/snow-fall.ts',
    '/repository/src/scripts/snowFall.ts',
    '/repository/src/styles/GiftCard.css',
    '/repository/public/_headers',
    '/repository/public/open-graph.png',
    '/repository/public/.well-known/security.txt',
    '/repository/source/checks/file-kinds.ts',
    '/repository/tests/file_rules.test.ts',
    '/repository/.github/CODEOWNERS',
    '/repository/README.md',
  ];
  expect(filenameProblems(root, filePaths)).toEqual([
    'src/components/gift-card.astro must name the component in PascalCase',
    'src/components/Cards/GiftCard.astro must use kebab-case folder names',
    'src/sections/final-call.astro must name the component in PascalCase',
    'src/pages/Presentes.astro must use kebab-case',
    'src/scripts/snowFall.ts must use kebab-case',
    'src/styles/GiftCard.css must use kebab-case',
    'tests/file_rules.test.ts must use kebab-case',
  ]);
});
