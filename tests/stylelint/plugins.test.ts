import { join } from 'node:path';
import { expect, test } from 'vitest';
import { lintStyleCode } from '#source/stylelint/lint';
import { pluginRuleName } from '#source/stylelint/plugins';
import { repositoryRoot } from '#tests/repository-root';

async function warnings(code: string, fileName: string): Promise<ReadonlyArray<Warning>> {
  const {
    results: [result],
  } = await lintStyleCode(repositoryRoot(), code, join(repositoryRoot(), fileName));
  return (result?.warnings ?? []).map(({ line, rule, text }) => ({ line, rule, text }));
}

test('a plugin rule name sits in the project namespace', () => {
  expect(pluginRuleName('margin')).toBe('natal-colorido/margin');
});

test('the project checks run as Stylelint rules on a style sheet', async () => {
  const style = [
    '.card {',
    '  color: var(--text);',
    '  margin-top: 1rem;',
    '}',
    '',
    '.badge {',
    '  color: var(--text);',
    '}',
    '',
  ].join('\n');
  await expect(warnings(style, 'src/styles/card.css')).resolves.toEqual([
    {
      line: 1,
      rule: 'natal-colorido/margin',
      text: 'sets margin-top, space items with gap and center with margin-inline: auto (natal-colorido/margin)',
    },
    {
      line: 1,
      rule: 'natal-colorido/rule-order',
      text: 'rules are not alphabetical at .badge (natal-colorido/rule-order)',
    },
  ]);
});

test('a problem with a line number points at that line of the Astro style block', async () => {
  const component = [
    '---',
    '---',
    '<div class="card"></div>',
    '<style>',
    '  .card {',
    '    color: var(--text);',
    '  }',
    '',
    '  :global(.page) .card {',
    '    gap: var(--space-16);',
    '  }',
    '</style>',
    '',
  ].join('\n');
  await expect(warnings(component, 'src/components/Card.astro')).resolves.toEqual([
    {
      line: 9,
      rule: 'natal-colorido/global-escape',
      text: 'uses :global, read an inherited custom property or take a prop instead (natal-colorido/global-escape)',
    },
    {
      line: 9,
      rule: 'selector-pseudo-class-no-unknown',
      text: 'Unknown pseudo-class selector ":global" (selector-pseudo-class-no-unknown)',
    },
  ]);
});

type Warning = { line: number; rule: string; text: string };
