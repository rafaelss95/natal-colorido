import { requiredElement } from "#scripts/elements.ts";
import { copy } from "#source/copy.ts";

enum Theme {
  DARK = "dark",
  LIGHT = "light",
}

const themeStorageKey = "natal-colorido:theme";
const store = requiredElement<HTMLElement>('[data-part="store"]');
const themeToggle = requiredElement<HTMLButtonElement>('[data-part="theme-toggle"]');

function applyTheme(theme: Theme): void {
  const isDark = theme === Theme.DARK;
  store.dataset["theme"] = theme;
  themeToggle.setAttribute(
    "aria-label",
    isDark ? copy.text.themeLightLabel : copy.text.themeDarkLabel,
  );
  themeToggle.setAttribute("title", isDark ? copy.text.themeLightTitle : copy.text.themeDarkTitle);
}

function currentTheme(): Theme {
  return store.dataset["theme"] === Theme.DARK ? Theme.DARK : Theme.LIGHT;
}

applyTheme(currentTheme());
themeToggle.addEventListener("click", () => {
  const next = currentTheme() === Theme.DARK ? Theme.LIGHT : Theme.DARK;
  themeToggle.dataset["switching"] = "";
  applyTheme(next);
  try {
    localStorage.setItem(themeStorageKey, next);
  } catch {
    themeToggle.dataset["themeUnsaved"] = "";
  }
});
