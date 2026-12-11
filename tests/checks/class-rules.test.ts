import { expect, test } from "vitest";
import { classProblems } from "#source/checks/class-rules.ts";

const stateClass = ["class=", '"card ', 'is-open"'].join("");

test("interactive state is a data attribute instead of a class", () => {
  expect(classProblems("card.astro", `<div ${stateClass}></div>\n`)).toEqual([
    "card.astro uses a state class",
  ]);
  expect(classProblems("card.astro", '<div class="card" data-open></div>\n')).toEqual([]);
  expect(classProblems("card.ts", ["element.classList.add('", "has-focus')"].join(""))).toEqual([
    "card.ts uses a state class",
  ]);
  expect(classProblems("card.ts", `const markup = '<div ${stateClass}></div>';\n`)).toEqual([
    "card.ts uses a state class",
  ]);
  expect(classProblems("card.css", [".card", ".is-open {}"].join(""))).toEqual([
    "card.css uses a state class",
  ]);
  expect(classProblems("card.css", ".card[data-open] {}")).toEqual([]);
  expect(classProblems("notes.md", `<div ${stateClass}></div>\n`)).toEqual([]);
});
