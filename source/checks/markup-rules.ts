import { parse } from "@astrojs/compiler-rs";
import {
  hasUnclosedFrontmatter,
  templateText,
  withoutEmbeddedBlocks,
} from "#source/checks/astro-sections.ts";
import { isAstroFile, isCopyFile, isMarkupFile } from "#source/checks/file-kinds.ts";

const MINIMUM_ATTRIBUTE_COUNT = 2;
const attributeNamePattern = /(?:^|\s)([@A-Za-z_:][\w:.@-]*)(?=\s|=|$)/gu;
const ariaDisabledPattern = /\saria-disabled="true"/u;
const attributeValuePattern = /"[^"]*"|'[^']*'|\{[^}]*\}/gu;
const disabledPattern = /\sdisabled(?:[\s=>]|\/>|$)/u;
const embeddedBlockLinePattern = /\n?<(script|style)\b[^>]*>[\s\S]*?<\/\1>\n?/giu;
const letterPattern = /\p{L}/u;
const controlTagPattern = /<(?:a|button)\b[^>]*>/gu;
const tagPattern = /<([A-Za-z][\w.-]*)\b([^<>]*?)\/?>/gu;
const visibleAttributeSuffixPattern =
  /(?:alt|caption|confirmation|description|error|heading|hint|label|message|placeholder|prompt|reason|roledescription|status|summary|text|title|tooltip|valuetext)$/u;

export function markupProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isMarkupFile(filePath) || isCopyFile(filePath) || hasUnclosedFrontmatter(text)) {
    return [];
  }
  const template = templateText(text);
  const markup = withoutEmbeddedBlocks(template);
  const problems: string[] = [];
  if (markup.includes("<!--")) {
    problems.push(`${filePath} has a comment`);
  }
  if (/\bstyle\s*=/iu.test(markup)) {
    problems.push(`${filePath} uses an inline style`);
  }
  if (hasVisibleCopyNode(parse(markup).ast.body)) {
    problems.push(`${filePath} has visible text outside source/copy.ts`);
  }
  const lines = template.replaceAll(embeddedBlockLinePattern, "").split("\n");
  if (lines.some((line, index) => line.trim().length === 0 && index < lines.length - 1)) {
    problems.push(`${filePath} has a blank line inside html`);
  }
  if (isAstroFile(filePath) && /<img\b/u.test(markup)) {
    problems.push(`${filePath} uses img instead of the Astro Image component`);
  }
  if (hasUndescribedDisabledControl(markup)) {
    problems.push(`${filePath} has a disabled control without aria-describedby`);
  }
  const unsortedTag = firstUnsortedTag(markup);
  if (unsortedTag != null) {
    problems.push(`${filePath} must sort html attributes alphabetically on <${unsortedTag}>`);
  }
  return problems;
}

function attributeNames(attributes: string): ReadonlyArray<string> {
  const names: string[] = [];
  for (const [, name = ""] of attributes
    .replaceAll(attributeValuePattern, "")
    .matchAll(attributeNamePattern)) {
    names.push(name.toLowerCase());
  }
  return names;
}

function firstUnsortedTag(markup: string): string | null {
  for (const [, tagName = "", attributes = ""] of markup.matchAll(tagPattern)) {
    if (/^[A-Z]/u.test(tagName) || attributes.includes("{...")) {
      continue;
    }
    const names = attributeNames(attributes);
    if (names.length < MINIMUM_ATTRIBUTE_COUNT) {
      continue;
    }
    const sortedNames = names.toSorted((one, other) => one.localeCompare(other, "en"));
    if (names.some((name, index) => name !== sortedNames[index])) {
      return tagName;
    }
  }
  return null;
}

function hasUndescribedDisabledControl(markup: string): boolean {
  for (const [tag] of markup.matchAll(controlTagPattern)) {
    const isDisabled =
      disabledPattern.test(tag.replaceAll(attributeValuePattern, "")) ||
      ariaDisabledPattern.test(tag);
    if (isDisabled && !tag.includes("aria-describedby")) {
      return true;
    }
  }
  return false;
}

function hasVisibleAttribute(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.some((attribute) => {
    const name = stringProperty(nodeProperty(attribute, "name"), "name").toLowerCase();
    if (name.startsWith("data-")) {
      return false;
    }
    const plainName = name.replaceAll("-", "");
    if (plainName !== "value" && !visibleAttributeSuffixPattern.test(plainName)) {
      return false;
    }
    return isVisibleStringExpression(nodeProperty(attribute, "value"));
  });
}

function hasVisibleCopyNode(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => hasVisibleCopyNode(item));
  }
  if (!isAstroNode(value)) {
    return false;
  }
  switch (stringProperty(value, "type")) {
    case "JSXElement": {
      return hasVisibleElementCopy(value);
    }
    case "JSXExpressionContainer": {
      return isVisibleStringExpression(nodeProperty(value, "expression"));
    }
    case "JSXFragment": {
      return hasVisibleCopyNode(value["children"]);
    }
    case "JSXText": {
      return letterPattern.test(stringProperty(value, "value"));
    }
  }
  return false;
}

function hasVisibleElementCopy(element: AstroNode): boolean {
  const openingElement = nodeProperty(element, "openingElement");
  const name = stringProperty(nodeProperty(openingElement, "name"), "name").toLowerCase();
  if (name === "script" || name === "style") {
    return false;
  }
  return (
    hasVisibleAttribute(openingElement?.["attributes"]) || hasVisibleCopyNode(element["children"])
  );
}

function isAstroNode(value: unknown): value is AstroNode {
  return typeof value === "object" && value != null;
}

function isVisibleStringExpression(value: unknown): boolean {
  if (!isAstroNode(value)) {
    return false;
  }
  switch (stringProperty(value, "type")) {
    case "JSXExpressionContainer": {
      return isVisibleStringExpression(nodeProperty(value, "expression"));
    }
    case "Literal": {
      return letterPattern.test(stringProperty(value, "value"));
    }
    case "TemplateLiteral": {
      const quasis = value["quasis"];
      return (
        Array.isArray(quasis) &&
        quasis.some((quasi) =>
          letterPattern.test(stringProperty(nodeProperty(quasi, "value"), "cooked")),
        )
      );
    }
  }
  return false;
}

function nodeProperty(value: unknown, property: string): AstroNode | null {
  if (!isAstroNode(value)) {
    return null;
  }
  const result = value[property];
  return isAstroNode(result) ? result : null;
}

function stringProperty(value: unknown, property: string): string {
  if (!isAstroNode(value)) {
    return "";
  }
  const result = value[property];
  return typeof result === "string" ? result : "";
}

type AstroNode = Record<string, unknown>;
