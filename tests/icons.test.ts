import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { IconSize } from "#source/icons.ts";

const ICON_FOLDER = join(process.cwd(), "src", "components", "icons");
const ICON_SCALE_COUNT = 5;

test("every icon component draws a path of its own through the shared icon path", () => {
  const iconFiles = readdirSync(ICON_FOLDER).filter((name) => name.endsWith("Icon.astro"));
  const paths = iconFiles.map((name) => iconPath(name));
  expect(iconFiles.length).toBeGreaterThan(0);
  expect(paths.every((path) => /^m/iu.test(path))).toBe(true);
  expect(new Set(paths).size).toBe(paths.length);
});

test("every icon size is a pixel count", () => {
  expect(Object.values(IconSize).filter((size) => typeof size === "number")).toHaveLength(
    ICON_SCALE_COUNT,
  );
});

function iconPath(name: string): string {
  const text = readFileSync(join(ICON_FOLDER, name), "utf8");
  const { path = "" } = /<IconPath\s+path="(?<path>[^"]+)"/u.exec(text)?.groups ?? {};
  return path;
}
