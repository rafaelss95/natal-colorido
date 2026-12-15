import { expect, test } from 'vitest';
import { componentClassName, componentClassProblems } from '#source/checks/component-class-rules';

test('a component class is the file name in kebab case', () => {
  expect(componentClassName('src/components/BuyButton.astro')).toBe('buy-button');
  expect(componentClassName('src/components/Footer.astro')).toBe('footer');
});

test('every class a component styles starts with its name', () => {
  const style = [
    '.footer { gap: 1rem; }',
    '.footer-link:not(.footer-link-testing) { gap: 0.5rem; }',
    '.footer .container { padding: 0.5rem; }',
    '.footer-link { content: ".site-footer"; }',
  ].join('\n');
  expect(componentClassProblems('src/components/Footer.astro', style)).toEqual([]);
  expect(
    componentClassProblems('src/components/Footer.astro', '.site-footer { gap: 1rem; }'),
  ).toEqual(['src/components/Footer.astro styles .site-footer, name it footer or footer-*']);
  expect(
    componentClassProblems('src/components/BuyButton.astro', '.buy-button.buy-bar { gap: 1rem; }'),
  ).toEqual(['src/components/BuyButton.astro styles .buy-bar, name it buy-button or buy-button-*']);
});

test('shared style sheets keep their own class names', () => {
  expect(componentClassProblems('src/styles/layout.css', '.section { gap: 1rem; }')).toEqual([]);
});
