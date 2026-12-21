# Agents

Read and follow [docs/coding-standards.md](docs/coding-standards.md) before changing this repository, including its verification workflow. [docs/architecture.md](docs/architecture.md) says where each part lives.

## Rules

The [toolkit](https://github.com/rafaelss95/toolkit) holds every rule: lint, styles, format, the source checks, the page checks, and the workflows. The configuration files of this repository only extend it. What belongs to this store alone stays here.

- `docs/lint-exceptions.md` lists each rule the store turns off and why
- `tests` holds the tests of the behavior of the store
- `toolkit.config.json` and the encrypted `toolkit.secret.json` describe the pages, the copy, the delivery, and the live site

A new rule, or a change to one, goes to the toolkit through a pull request there, never into a script or a check of this repository.
