import { expect, test } from "vitest";
import { marginProblems } from "#source/checks/margin-rules.ts";

test("margins only center a block, and the reset clears them", () => {
  const style = [
    ".card { margin-top: 1rem; gap: 1rem; }",
    ".wrap { margin-inline: auto; }",
    ".list { margin: 0 auto; }",
    '.note::after { content: "margin: 2rem"; }',
    "",
  ].join("\n");
  expect(marginProblems("card.css", style)).toEqual([
    "card.css sets margin-top, space items with gap and center with margin-inline: auto",
    "card.css sets margin, space items with gap and center with margin-inline: auto",
  ]);
  expect(marginProblems("/repository/src/styles/reset.css", "* { margin: 0; }")).toEqual([]);
  expect(marginProblems("card.css", "* { margin: 0; }")).toEqual([
    "card.css sets margin, space items with gap and center with margin-inline: auto",
  ]);
});
