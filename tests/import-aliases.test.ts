import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { typeScriptPaths } from '#source/import-aliases';

test('an import alias becomes a TypeScript path with one target', () => {
  expect(typeScriptPaths({ '#source/*': './source/*' })).toEqual({ '#source/*': ['./source/*'] });
});

test('the TypeScript paths match the package import aliases', () => {
  const { imports } = JSON.parse(readFileSync('package.json', 'utf8')) as PackageFile;
  const { compilerOptions } = JSON.parse(readFileSync('tsconfig.json', 'utf8')) as TypeScriptConfig;
  expect(compilerOptions.paths).toEqual(typeScriptPaths(imports));
});

type CompilerOptions = { paths: Readonly<Record<string, ReadonlyArray<string>>> };

type PackageFile = { imports: Readonly<Record<string, string>> };

type TypeScriptConfig = { compilerOptions: CompilerOptions };
