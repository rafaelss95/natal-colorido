import { expect, test } from 'vitest';
import { globalProblems } from '#source/checks/global-rules';

test('astro global escapes are limited to document and data state', () => {
  const text = [
    '<style>',
    '  :global(:root) .card {}',
    "  :global([data-theme='dark']) .card {}",
    '  :global(.runtime-tooltip) {}',
    '  :global(.broken',
    '</style>',
    '',
  ].join('\n');
  expect(globalProblems('card.astro', text)).toEqual([
    'card.astro:4 :global is not approved for .runtime-tooltip',
    'card.astro:5 malformed :global escape',
  ]);
  expect(globalProblems('card.css', text)).toEqual([]);
});
