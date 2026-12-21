export function typeScriptPaths(
  imports: Readonly<Record<string, string>>,
): Readonly<Record<string, ReadonlyArray<string>>> {
  return Object.fromEntries(Object.entries(imports).map(([alias, target]) => [alias, [target]]));
}
