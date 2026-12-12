import { expect, test } from 'vitest';
import { hexColorProblems } from '#source/checks/hex-color-rules.ts';

test('a hex color lives in a style sheet or in the generated drawing data', () => {
  const root = '/repository';
  const sourceTexts = [
    { filePath: '/repository/source/theme.ts', text: "const gold = '#ffd700';\n" },
    {
      filePath: '/repository/src/layouts/Base.astro',
      text: '<meta content="#b22222" name="theme-color">\n<input type="color" value="#ffffff">\n<p data-tint="#123456"></p>\n',
    },
    {
      filePath: '/repository/src/assets/game/bells.ts',
      text: "  { color: '#f6891f', name: ColorName.ORANGE, number: 1 },\n",
    },
    { filePath: '/repository/src/styles/main.css', text: ':root { --gold: #ffd700; }\n' },
    { filePath: '/repository/tests/theme.test.ts', text: "const gold = '#ffd700';\n" },
  ];
  expect(hexColorProblems(root, sourceTexts)).toEqual([
    'source/theme.ts:1 must not use a hex color literal, define a CSS custom property and read it with var()',
    'src/layouts/Base.astro:3 must not use a hex color literal, define a CSS custom property and read it with var()',
  ]);
});
