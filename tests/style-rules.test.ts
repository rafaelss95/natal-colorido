import { expect, test } from "vitest";
import { breakpointProblems } from "#source/checks/breakpoint-rules.ts";
import {
  customPropertyOrderProblems,
  propertyOrderProblems,
  sortStyleOrder,
} from "#source/checks/css-order-rules.ts";
import { cssProblems, missingKeyframeNames } from "#source/checks/css-rules.ts";
import {
  cssSpacingProblems,
  formatterCssProblems,
  normalizeCssSpacing,
} from "#source/checks/css-spacing-rules.ts";
import { cssVariableProblems } from "#source/checks/css-variable-rules.ts";
import { cssDepthProblems } from "#source/checks/depth-rules.ts";
import { globalProblems } from "#source/checks/global-rules.ts";
import { ruleOrderProblems } from "#source/checks/rule-order-rules.ts";

const commentOpening = ["/", "*"].join("");

test("a style sheet uses rem and variables", () => {
  const style = [
    `.card { margin: 0.5rem; }`,
    `${commentOpening} note */`,
    ".title { padding: 4px; font-size: 1em; }",
    ".star { color: red; background: var(--color-gold); fill: currentColor; }",
    ".tree { background: url('tree.svg'); border-color: rgb(0 0 0); }",
    ".glow { background: linear-gradient(var(--color-gold), var(--color-red)); }",
    ".shine { background: radial-gradient(#fff, var(--color-red)); }",
    ".ribbon { font-family: var(--font-body); }",
    ".label { font-family: serif; }",
    ".frame { border: 0.1rem solid var(--color-gold); border-radius: 1rem; }",
    ".edge { border: thin solid #000; }",
    "",
  ].join("\n");
  expect(cssProblems("style.css", style)).toEqual([
    "style.css has a comment",
    "style.css uses px or em instead of rem",
    "style.css color must use a CSS variable",
    "style.css border-color must use a CSS variable",
    "style.css background must use a CSS variable",
    "style.css font-family must use a CSS variable",
    "style.css border must use rem and a CSS variable",
  ]);
  expect(cssProblems("type.css", ".kicker { letter-spacing: 0.16em; }\n")).toEqual([]);
  expect(cssProblems("type.css", ".kicker { letter-spacing: 1px; }\n")).toEqual([
    "type.css uses px or em instead of rem",
  ]);
  expect(cssProblems("type.css", "@media (min-width: 40em) { .a { gap: 1rem; } }\n")).toEqual([
    "type.css uses px or em instead of rem",
  ]);
});

test("a selector is a class, an element, or document state", () => {
  const style = [
    "*, *::before, *::after { box-sizing: border-box; }",
    ":root { --color-gold: gold; }",
    "#hero { gap: 1rem; }",
    "* { margin: 0; }",
    ".card:hover, .card > .title, a[href] { gap: 1rem; }",
    ":hover { gap: 1rem; }",
    ".list :is(.item, li):not(#first) { gap: 1rem; }",
    ".button::before:focus-visible { gap: 1rem; }",
    "::view-transition-old(root) { gap: 1rem; }",
    ":global(.runtime) { gap: 1rem; }",
    ".broken:has( { gap: 1rem; }",
    "@media (prefers-reduced-motion: reduce) { .snow { animation: none; } }",
    "@keyframes fall { from { opacity: 0; } to { opacity: 1; } }",
    "@font-face { font-display: swap; }",
    "@import 'base.css';",
    ".parent { & .child { gap: 1rem; } }",
    ".span { gap: 1rem }",
    "::selection { gap: 1rem; }",
    "::-webkit-scrollbar-thumb:hover { gap: 1rem; }",
    ".card ::selection { gap: 1rem; }",
    ".list > :not(:last-child), .row:nth-child(2) { gap: 1rem; }",
    "",
  ].join("\n");
  expect(cssProblems("selectors.css", style)).toEqual([
    "selectors.css selector is not a class: #hero",
    "selectors.css selector is not a class: *",
    "selectors.css selector is not a class: .list :is(.item, li):not(#first)",
    "selectors.css selector is not a class: .broken:has(",
    "selectors.css selector is not a class: .card ::selection",
  ]);
});

test("every animation name has keyframes", () => {
  const style = [
    "@keyframes fall { to { opacity: 1; } }",
    ".snow { animation: fall 2s ease-in infinite, sparkle 1s; }",
    ".star { animation-name: twinkle; animation: none; }",
    ".bell { animation: var(--ring) 1s; }",
    ".tree { animation: sparkle 1s; }",
    "",
  ].join("\n");
  expect(missingKeyframeNames(style)).toEqual(["sparkle", "twinkle"]);
});

test("css keeps one blank line between rules", () => {
  const style =
    ".one {\n  gap: 1rem;\n}\n.two {\n\n  .three {\n    gap: 1rem;\n  }\n\n\n  .four {}\n}\n";
  expect(normalizeCssSpacing(style)).toBe(
    ".one {\n  gap: 1rem;\n}\n\n.two {\n  .three {\n    gap: 1rem;\n  }\n\n  .four {}\n}\n",
  );
  expect(cssSpacingProblems("style.css", style)).toEqual([
    "style.css must keep one blank line between CSS rules at line 4",
  ]);
  const kept = `${commentOpening} note */\n.one {\n  content: "a;b{";\n}\n\n@media print {\n  .two { gap: 1rem }\n}\n`;
  expect(cssSpacingProblems("style.css", kept)).toEqual([]);
  expect(normalizeCssSpacing(".one{}  .two{}")).toBe(".one{}\n\n.two{}");
  expect(normalizeCssSpacing(`${commentOpening} open`)).toBe(`${commentOpening} open`);
  const imports = '@import "#styles/reset.css";\n@import "#styles/theme.css";\n\n.one {}\n';
  expect(cssSpacingProblems("main.css", imports)).toEqual([]);
  expect(normalizeCssSpacing('@import "a.css";\n\n@import "b.css";\n.one {}\n')).toBe(
    '@import "a.css";\n@import "b.css";\n\n.one {}\n',
  );
});

test("the formatter leaves css and astro blank lines alone", () => {
  expect(
    formatterCssProblems(".oxfmtrc.json", '{ "ignorePatterns": ["*.astro", "*.css"] }'),
  ).toEqual([]);
  expect(formatterCssProblems(".oxfmtrc.json", '{ "ignorePatterns": ["*.css"] }')).toEqual([
    ".oxfmtrc.json lets the formatter change CSS blank lines",
  ]);
  expect(formatterCssProblems(".oxfmtrc.json", "{}")).toEqual([
    ".oxfmtrc.json lets the formatter change CSS blank lines",
  ]);
  expect(formatterCssProblems("package.json", '"tsx scripts/format-astro.ts --check"')).toEqual([]);
  expect(formatterCssProblems("package.json", "{}")).toEqual([
    "package.json does not check Astro formatting",
  ]);
  expect(formatterCssProblems("tsconfig.json", "{}")).toEqual([]);
});

test("custom properties are alphabetical", () => {
  const sorted = ":root {\n  --color-gold: gold;\n  --color-red: red;\n}\n";
  expect(customPropertyOrderProblems("style.css", sorted)).toEqual([]);
  const unsorted =
    ":root {\n  --color-red: red;\n  color: var(--color-red);\n  --color-gold: gold;\n}\n";
  expect(customPropertyOrderProblems("style.css", unsorted)).toEqual([
    "style.css custom properties are not alphabetical",
  ]);
});

test("properties are alphabetical only where the cascade stays the same", () => {
  const unsorted = ".card {\n  padding: 1rem;\n  gap: 1rem;\n}\n";
  expect(propertyOrderProblems("style.css", unsorted)).toEqual([
    "style.css properties are not in safe alphabetical order",
  ]);
  expect(sortStyleOrder(unsorted)).toBe(".card {\n  gap: 1rem;\n  padding: 1rem;\n}\n");
  const shorthand = ".card {\n  inset: 0;\n  bottom: 1rem;\n}\n";
  expect(propertyOrderProblems("style.css", shorthand)).toEqual([]);
  const repeated = ".card {\n  width: 1rem;\n  color: var(--a);\n  width: 2rem;\n}\n";
  expect(sortStyleOrder(repeated)).toBe(
    ".card {\n  color: var(--a);\n  width: 1rem;\n  width: 2rem;\n}\n",
  );
  const nested = `@media print {\n  .card {\n    top: 0;\n    left: 0;\n  }\n}\n${commentOpening} end */\n`;
  expect(sortStyleOrder(nested)).toBe(
    `@media print {\n  .card {\n    left: 0;\n    top: 0;\n  }\n}\n${commentOpening} end */\n`,
  );
  expect(sortStyleOrder(".card { content: 'b;a'; color: var(--x); }")).toBe(
    ".card { color: var(--x); content: 'b;a'; }",
  );
});

test("every custom property in use is declared", () => {
  const sourceTexts = [
    { filePath: "base.css", text: ":root {\n  --color-gold: gold;\n}\n@property --angle {}\n" },
    {
      filePath: "card.astro",
      text: "<div></div>\n<style>\n  .card { color: var(--color-gold); rotate: var(--angle); }\n  .glow { color: var(--color-glow); }\n</style>\n",
    },
    { filePath: "motion.ts", text: "element.style.setProperty('--offset', '1rem');\n" },
    { filePath: "notes.md", text: "var(--color-red)\n" },
    {
      filePath: "spin.css",
      text: ".spin {\n  rotate: var(--offset);\n  color: var(--color-red);\n}\n",
    },
  ];
  expect(cssVariableProblems(sourceTexts)).toEqual([
    "card.astro:3 uses undefined CSS custom property --color-glow",
    "spin.css:3 uses undefined CSS custom property --color-red",
  ]);
});

test("breakpoints use named custom media", () => {
  expect(breakpointProblems("style.css", "@media (--small-screen) {}\n")).toEqual([]);
  expect(
    breakpointProblems("style.css", "@custom-media --small-screen (max-width: 45rem);\n"),
  ).toEqual([]);
  expect(breakpointProblems("style.css", "@media (max-width: 45rem) {}\n")).toEqual([
    "style.css uses a raw width media query instead of a named @custom-media breakpoint",
  ]);
  expect(breakpointProblems("style.css", "@media (width >= 80rem) {}\n")).toEqual([
    "style.css uses a raw width media query instead of a named @custom-media breakpoint",
  ]);
});

test("selectors nest at most three levels", () => {
  expect(cssDepthProblems("style.css", ".a .b .c { gap: 1rem; }\n")).toEqual([]);
  expect(cssDepthProblems("style.css", ".a .b .c .d { gap: 1rem; }\n")).toEqual([
    "style.css selector is nested 4 levels deep",
  ]);
  const nested = ".a { color: var(--x); .b { .c { gap: 1rem; } .d .e { gap: 1rem; } } }\n";
  expect(cssDepthProblems("style.css", nested)).toEqual([
    "style.css selector is nested 4 levels deep",
  ]);
  const media = "@media print { .a:is(.b .c, .d) > .e { gap: 1rem; } }\n";
  expect(cssDepthProblems("style.css", media)).toEqual([]);
  const attribute = '.a[data-theme="dark mode"] .b .c { gap: 1rem; }\n';
  expect(cssDepthProblems("style.css", attribute)).toEqual([]);
});

test("astro global escapes are limited to document and data state", () => {
  const text = [
    "<style>",
    "  :global(:root) .card {}",
    "  :global([data-theme='dark']) .card {}",
    "  :global(.runtime-tip) {}",
    "  :global(.broken",
    "</style>",
    "",
  ].join("\n");
  expect(globalProblems("card.astro", text)).toEqual([
    "card.astro:4 :global is not approved for .runtime-tip",
    "card.astro:5 malformed :global escape",
  ]);
  expect(globalProblems("card.css", text)).toEqual([]);
});

test("rules are alphabetical with their media queries inside them", () => {
  const sorted = [
    '@import "#styles/layout.css";\n@import "#styles/reset.css";',
    `${commentOpening} note */`,
    ".day2 {}",
    ".day2 .title {}",
    ".day:nth-child(2) {}",
    ".day:nth-child(10) {}",
    ".title {\n  gap: 1rem;\n\n  @media (--tablet-screen) {\n    gap: 2rem;\n  }\n}",
    "@keyframes fade {\n  from {\n    opacity: 0;\n  }\n}",
    "@keyframes rise {}",
    `${commentOpening} open`,
  ].join("\n\n");
  expect(ruleOrderProblems("style.css", sorted)).toEqual([]);
  expect(ruleOrderProblems("main.css", '@import "b.css";\n@import "a.css";\n')).toEqual([
    'main.css imports are not alphabetical at @import "a.css"',
  ]);
  expect(ruleOrderProblems("style.css", ".title {}\n\n.card {}\n")).toEqual([
    "style.css rules are not alphabetical at .card",
  ]);
  expect(ruleOrderProblems("style.css", ".day2 .title {}\n\n.day2 {}\n")).toEqual([
    "style.css rules are not alphabetical at .day2",
  ]);
  expect(ruleOrderProblems("style.css", ".card {\n  .title {}\n\n  .body {}\n}\n")).toEqual([
    "style.css rules are not alphabetical at .body",
  ]);
  expect(ruleOrderProblems("style.css", "@media print {\n  .card {}\n}\n")).toEqual([
    "style.css has a top-level @media print, nest it in the rule it changes",
  ]);
  expect(ruleOrderProblems("style.css", "@keyframes rise {}\n\n.card {}\n")).toEqual([
    "style.css rule .card comes after an at-rule",
  ]);
  expect(ruleOrderProblems("style.css", "@keyframes rise {}\n\n@keyframes fade {}\n")).toEqual([
    "style.css at-rules are not alphabetical at @keyframes fade",
  ]);
});
