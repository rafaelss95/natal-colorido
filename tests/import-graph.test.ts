import { expect, test } from 'vitest';
import { hashImports, importedFiles, packageImportAliases } from '#source/import-graph';
import { repositoryRoot } from '#tests/repository-root';

test('hash imports are found in static, side effect, and dynamic imports', () => {
  const text = [
    "import { copy } from '#source/copy';",
    "import '#scripts/press';",
    "const data = await import('#assets/game-data');",
    "import { join } from 'node:path';",
  ].join('\n');
  expect(hashImports(text)).toEqual(['#source/copy', '#scripts/press', '#assets/game-data']);
});

test('the longest alias wins', () => {
  const aliases = packageImportAliases(
    JSON.stringify({ imports: { '#source/*': './source/*', '#source/checks/*': './checks/*' } }),
  );
  expect(aliases.map(({ prefix }) => prefix)).toEqual(['#source/checks/', '#source/']);
});

test('the files a page imports are followed through layouts and components', () => {
  const files = importedFiles(repositoryRoot(), ['src/pages/jogo/ks58zsgarhndfkrw/index.astro']);
  expect(files).toContain('src/layouts/GameLayout.astro');
  expect(files).toContain('src/sections/GamePainting.astro');
  expect(files).toContain('source/copy.ts');
  expect(files).not.toContain('src/sections/Offer.astro');
});
