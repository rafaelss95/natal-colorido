import { frontmatterSection } from "#source/checks/astro-sections.ts";
import { normalizeCssSpacing } from "#source/checks/css-spacing-rules.ts";

const FRONTMATTER_CLOSING_LENGTH = 4;
const styleBlockPattern = /(<style\b[^>]*>[\s\S]*?<\/style>)/giu;

export function stripMarkupBlankLines(text: string): string {
  const frontmatter = frontmatterSection(text);
  if (frontmatter == null) {
    return text.startsWith("---") ? text : `${strippedMarkup(text)}\n`;
  }
  const head = text.slice(0, frontmatter.end + FRONTMATTER_CLOSING_LENGTH);
  const markup = strippedMarkup(text.slice(frontmatter.end + FRONTMATTER_CLOSING_LENGTH));
  return markup.length > 0 ? `${head}\n${markup}\n` : `${head}\n`;
}

function normalizedStyleBlock(block: string): string {
  const openingEnd = block.indexOf(">") + 1;
  const closingStart = block.toLowerCase().lastIndexOf("</style>");
  const css = block.slice(openingEnd, closingStart);
  return `${block.slice(0, openingEnd)}${normalizeCssSpacing(css)}${block.slice(closingStart)}`;
}

function strippedMarkup(markup: string): string {
  const segments: string[] = [];
  for (const segment of markup.split(styleBlockPattern)) {
    if (/^<style\b/iu.test(segment)) {
      segments.push(normalizedStyleBlock(segment));
      continue;
    }
    const lines = segment.split("\n");
    segments.push(
      lines
        .filter((line, index) => line.trim().length > 0 || index === lines.length - 1)
        .join("\n"),
    );
  }
  return segments.join("").replace(/\n+$/u, "");
}
