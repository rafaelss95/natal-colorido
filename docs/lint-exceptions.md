# Lint exceptions

`.oxlintrc.json` extends the configuration of the toolkit, and [the toolkit lists its own exceptions](https://github.com/rafaelss95/toolkit/blob/main/docs/lint-exceptions.md). This table lists only the rules the store turns off on top of it, each inside an `overrides` entry that names its files.

Every rule set to `off` has a row in this table, and every row names a rule that is `off`. `pnpm run check` fails when the two drift apart. Remove the row in the same change that turns the rule back on.

<!-- sort:lint-exceptions -->

| Rule               | Reason                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `max-lines`        | `source/copy.ts` keeps every text in one place, so a person finds and changes it without looking for the file.                                                           |
| `no-magic-numbers` | Drawing coordinates and pose data in `book/drawing/parts/**`, `book/drawing/scenes/**`, and `book/drawing/sprites/sheet-poses.ts` are scene data, not tunable constants. |

<!-- /sort:lint-exceptions -->

`.stylelintrc.json` only extends the configuration of the toolkit and turns nothing off.
