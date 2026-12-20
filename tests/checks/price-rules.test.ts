import { expect, test } from 'vitest';
import { priceProblems } from '#source/checks/price-rules';

const struckPrice = ['<', 's class="old">R$ 29,90</s>'].join('');

test('only the compare at price component strikes a price', () => {
  expect(priceProblems('src/sections/Card.astro', struckPrice)).toEqual([
    'src/sections/Card.astro strikes a price of its own, show it with the Price component',
  ]);
  expect(priceProblems('src/styles/card.css', '.old { text-decoration: line-through; }')).toEqual([
    'src/styles/card.css strikes a price of its own, show it with the Price component',
  ]);
  expect(priceProblems('src/components/CompareAtPrice.astro', struckPrice)).toEqual([]);
  expect(priceProblems('src/sections/Card.astro', '<span class="lead">Tudo por</span>')).toEqual(
    [],
  );
});

test('only the price component shows the current price', () => {
  const currentPrice = '<PhaseText texts={phaseTexts.price} />';
  expect(priceProblems('src/sections/Card.astro', currentPrice)).toEqual([
    'src/sections/Card.astro shows the price of its own, show it with the Price component',
  ]);
  expect(priceProblems('src/components/Price.astro', currentPrice)).toEqual([]);
  expect(
    priceProblems('src/sections/Hero.astro', '<PhaseText texts={phaseTexts.priceNote} />'),
  ).toEqual([]);
  expect(priceProblems('source/price-phase.ts', currentPrice)).toEqual([]);
});
