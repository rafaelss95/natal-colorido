import typescript from "typescript";

const minimumChainLength = 2;

export function controlFlowProblems(
  filePath: string,
  source: typescript.SourceFile,
): ReadonlyArray<string> {
  const problems: string[] = [];
  const visit = (node: typescript.Node): void => {
    if (typescript.isIfStatement(node)) {
      problems.push(...ifStatementProblems(filePath, source, node));
    }
    if (
      typescript.isBlock(node) ||
      typescript.isCaseClause(node) ||
      typescript.isModuleBlock(node) ||
      typescript.isSourceFile(node)
    ) {
      problems.push(...exclusiveIfProblems(filePath, source, node.statements));
    }
    typescript.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}

function comparedName(
  expression: typescript.Expression,
  source: typescript.SourceFile,
): string | null {
  if (
    !typescript.isBinaryExpression(expression) ||
    expression.operatorToken.kind !== typescript.SyntaxKind.EqualsEqualsEqualsToken
  ) {
    return null;
  }
  if (isComparableLiteral(expression.right)) {
    return expression.left.getText(source);
  }
  if (isComparableLiteral(expression.left)) {
    return expression.right.getText(source);
  }
  return null;
}

function equalityChainName(
  statement: typescript.IfStatement,
  source: typescript.SourceFile,
): string | null {
  const names: string[] = [];
  let current: typescript.Statement | undefined = statement;
  while (current != null && typescript.isIfStatement(current)) {
    const name = comparedName(current.expression, source);
    const [firstName = name] = names;
    if (name == null || firstName !== name) {
      return null;
    }
    names.push(name);
    current = current.elseStatement;
  }
  const [comparedValue = null] = names;
  return names.length < minimumChainLength ? null : comparedValue;
}

function exclusiveIfProblems(
  filePath: string,
  source: typescript.SourceFile,
  statements: ReadonlyArray<typescript.Statement>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  let runCount = 0;
  let compared = "";
  const flush = (): void => {
    if (runCount >= minimumChainLength) {
      problems.push(`${filePath} compares ${compared} with separate if statements`);
    }
    runCount = 0;
    compared = "";
  };
  const firstIndex = statements.findIndex((statement) => !isGuard(statement));
  for (const statement of firstIndex === -1 ? [] : statements.slice(firstIndex)) {
    const name = separateComparisonName(statement, source);
    if (name != null && (compared.length === 0 || compared === name)) {
      compared = name;
      runCount += 1;
      continue;
    }
    flush();
  }
  flush();
  return problems;
}

function ifStatementProblems(
  filePath: string,
  source: typescript.SourceFile,
  statement: typescript.IfStatement,
): ReadonlyArray<string> {
  const problems: string[] = [];
  if (isNegatedLogicalCondition(statement.expression)) {
    problems.push(`${filePath} negates a logical group instead of negating each condition`);
  }
  const isChainStart =
    statement.elseStatement != null && !typescript.isIfStatement(statement.parent);
  const compared = isChainStart ? equalityChainName(statement, source) : null;
  if (compared != null) {
    problems.push(`${filePath} compares ${compared} with if instead of switch`);
  }
  return problems;
}

function isComparableLiteral(expression: typescript.Expression): boolean {
  return typescript.isStringLiteral(expression) || typescript.isNumericLiteral(expression);
}

function isExit(statement: typescript.Statement): boolean {
  if (typescript.isBlock(statement)) {
    return statement.statements.every((entry) => isExit(entry));
  }
  return (
    typescript.isBreakStatement(statement) ||
    typescript.isContinueStatement(statement) ||
    typescript.isReturnStatement(statement) ||
    typescript.isThrowStatement(statement)
  );
}

function isGuard(statement: typescript.Statement): boolean {
  return (
    typescript.isIfStatement(statement) &&
    statement.elseStatement == null &&
    isExit(statement.thenStatement)
  );
}

function isNegatedLogicalCondition(expression: typescript.Expression): boolean {
  const condition = unwrapped(expression);
  if (
    !typescript.isPrefixUnaryExpression(condition) ||
    condition.operator !== typescript.SyntaxKind.ExclamationToken
  ) {
    return false;
  }
  const operand = unwrapped(condition.operand);
  return (
    typescript.isBinaryExpression(operand) &&
    (operand.operatorToken.kind === typescript.SyntaxKind.AmpersandAmpersandToken ||
      operand.operatorToken.kind === typescript.SyntaxKind.BarBarToken)
  );
}

function separateComparisonName(
  statement: typescript.Statement,
  source: typescript.SourceFile,
): string | null {
  if (
    !typescript.isIfStatement(statement) ||
    statement.elseStatement != null ||
    isGuard(statement)
  ) {
    return null;
  }
  return comparedName(statement.expression, source);
}

function unwrapped(expression: typescript.Expression): typescript.Expression {
  let current = expression;
  while (typescript.isParenthesizedExpression(current)) {
    current = current.expression;
  }
  return current;
}
