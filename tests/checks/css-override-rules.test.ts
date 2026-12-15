import { expect, test } from 'vitest';
import { overrideProblems } from '#source/checks/css-override-rules';

test('a declaration may not override another one on the same element', () => {
  expect(
    overrideProblems(
      'card.css',
      '.card {\n  display: flex;\n}\n\n.list .card {\n  display: block;\n}\n',
    ),
  ).toEqual(['card.css sets display in ".list .card" over ".card"']);
  expect(
    overrideProblems(
      'card.css',
      '.card {\n  gap: 1rem;\n\n  @media (--tablet-screen) {\n    gap: 2rem;\n  }\n}\n',
    ),
  ).toEqual(['card.css sets gap in ".card" over ".card"']);
  expect(
    overrideProblems(
      'card.css',
      '.card {\n  padding: 1rem;\n}\n\n.card:hover {\n  padding-top: 2rem;\n}\n',
    ),
  ).toEqual(['card.css sets padding-top in ".card:hover" over ".card"']);
  expect(
    overrideProblems(
      'card.css',
      '.gallery .card {\n  color: red;\n}\n\n.gallery[data-mode] .card {\n  color: blue;\n}\n',
    ),
  ).toEqual(['card.css sets color in ".gallery[data-mode] .card" over ".gallery .card"']);
});

test('exclusive conditions keep declarations apart', () => {
  const exclusive = [
    '.card {\n  @media (--phone-screen) {\n    gap: 1rem;\n  }\n\n  @media (--tablet-screen) {\n    gap: 2rem;\n  }\n}',
    '.card {\n  @media (prefers-reduced-motion: no-preference) {\n    transition: opacity 0.2s;\n  }\n\n  @media (prefers-reduced-motion: reduce) {\n    transition: none;\n  }\n}',
    '.card:hover {\n  @media (hover: hover) {\n    color: red;\n  }\n}',
    '.card:not(:hover) {\n  color: blue;\n}',
    '.tab[aria-selected="false"] {\n  color: gray;\n}',
    '.tab[aria-selected="true"] {\n  color: green;\n}',
    '.list:not([data-open]) .item {\n  opacity: 0;\n}',
    '.list[data-open] .item {\n  opacity: 1;\n}',
    '.link {\n  outline: 0.125rem solid;\n}',
    '.link:focus-visible {\n  outline-offset: 0.125rem;\n}',
    '@keyframes fade {\n  from {\n    opacity: 0;\n  }\n\n  to {\n    opacity: 1;\n  }\n}',
  ].join('\n\n');
  expect(overrideProblems('card.css', exclusive)).toEqual([]);
});

test('a short screen and a tall screen never overlap', () => {
  expect(
    overrideProblems(
      'offer.css',
      '.card {\n  @media (--desktop-screen) and (--short-screen) {\n    gap: 0.5rem;\n  }\n\n  @media (--desktop-screen) and (--tall-screen) {\n    gap: 1.5rem;\n  }\n}\n',
    ),
  ).toEqual([]);
  expect(
    overrideProblems(
      'offer.css',
      '.card {\n  gap: 1rem;\n\n  @media (--short-screen) {\n    gap: 0.5rem;\n  }\n}\n',
    ),
  ).toEqual(['offer.css sets gap in ".card" over ".card"']);
});

test('the card and stacked layouts never overlap', () => {
  expect(
    overrideProblems(
      'player.css',
      '.panel {\n  @media (--stacked-layout) {\n    display: block;\n  }\n\n  @media (--card-layout) {\n    display: flex;\n  }\n}\n',
    ),
  ).toEqual([]);
  expect(
    overrideProblems(
      'player.css',
      '.panel {\n  @media (--phone-screen) {\n    gap: 1rem;\n  }\n\n  @media (--card-layout) {\n    gap: 2rem;\n  }\n}\n',
    ),
  ).toEqual([]);
  expect(
    overrideProblems(
      'player.css',
      '.panel {\n  @media (--phone-screen) {\n    gap: 1rem;\n  }\n\n  @media (--stacked-layout) {\n    gap: 2rem;\n  }\n}\n',
    ),
  ).toEqual(['player.css sets gap in ".panel" over ".panel"']);
});

test('the side layout shares the rail with the card layout but not its toolbar', () => {
  expect(
    overrideProblems(
      'player.css',
      '.bar {\n  @media (--card-layout) {\n    top: 0;\n  }\n\n  @media (--side-layout) {\n    top: 1rem;\n  }\n\n  @media (--stacked-layout) {\n    top: 2rem;\n  }\n}\n',
    ),
  ).toEqual([]);
  expect(
    overrideProblems(
      'player.css',
      '.rail {\n  @media (--rail-layout) {\n    gap: 1rem;\n  }\n\n  @media (--stacked-layout) {\n    gap: 2rem;\n  }\n}\n',
    ),
  ).toEqual([]);
  expect(
    overrideProblems(
      'player.css',
      '.rail {\n  @media (--rail-layout) {\n    gap: 1rem;\n  }\n\n  @media (--side-layout) {\n    gap: 2rem;\n  }\n}\n',
    ),
  ).toEqual(['player.css sets gap in ".rail" over ".rail"']);
});
