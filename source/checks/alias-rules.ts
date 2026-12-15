import typescript from 'typescript';

export function aliasProblems(
  filePath: string,
  source: typescript.SourceFile,
): ReadonlyArray<string> {
  const moduleNames = moduleConstantNames(source);
  const problems: string[] = [];
  const visit = (node: typescript.Node): void => {
    if (
      typescript.isVariableDeclaration(node) &&
      typescript.isIdentifier(node.name) &&
      node.initializer != null &&
      typescript.isIdentifier(node.initializer) &&
      isConstDeclaration(node) &&
      moduleNames.has(node.initializer.text)
    ) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
      const { text } = node.initializer;
      problems.push(
        `${filePath}:${String(line + 1)} renames ${text} to ${node.name.text}, use ${text} directly`,
      );
    }
    typescript.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}

function importedNames(statement: typescript.ImportDeclaration): ReadonlyArray<string> {
  const clause = statement.importClause;
  if (clause == null) {
    return [];
  }
  const names = clause.name == null ? [] : [clause.name.text];
  const bindings = clause.namedBindings;
  if (bindings == null) {
    return names;
  }
  if (typescript.isNamespaceImport(bindings)) {
    return [names, [bindings.name.text]].flat();
  }
  return [names, bindings.elements.map((element) => element.name.text)].flat();
}

function isConstDeclaration(node: typescript.VariableDeclaration): boolean {
  return (node.parent.flags & typescript.NodeFlags.Const) !== 0;
}

function moduleConstantNames(source: typescript.SourceFile): ReadonlySet<string> {
  const names = new Set<string>();
  for (const statement of source.statements) {
    if (typescript.isImportDeclaration(statement)) {
      for (const name of importedNames(statement)) {
        names.add(name);
      }
      continue;
    }
    if (
      !typescript.isVariableStatement(statement) ||
      (statement.declarationList.flags & typescript.NodeFlags.Const) === 0
    ) {
      continue;
    }
    for (const declaration of statement.declarationList.declarations) {
      if (!typescript.isIdentifier(declaration.name)) {
        continue;
      }
      names.add(declaration.name.text);
    }
  }
  return names;
}
