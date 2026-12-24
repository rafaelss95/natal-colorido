import { saveText } from '#scripts/browser-storage';
import { requiredElement } from '#scripts/elements';

enum Theme {
  DARK = 'dark',
  LIGHT = 'light',
}

const THEME_STORAGE_KEY = 'natal-colorido:theme';
const shop = requiredElement('[data-part="shop"]', HTMLElement);
const themeToggle = requiredElement('[data-part="theme-toggle"]', HTMLButtonElement);
const themeIcons = requiredElement('[data-part="theme-toggle-icons"]', HTMLElement);

function applyTheme(theme: Theme): void {
  shop.dataset.theme = theme;
  const { label, title } = toggleTexts(theme);
  themeToggle.setAttribute('aria-label', label ?? '');
  themeToggle.dataset.tooltip = title ?? '';
}

function currentTheme(): Theme {
  return Object.values(Theme).find((theme) => theme === shop.dataset.theme) ?? Theme.LIGHT;
}

function otherTheme(theme: Theme): Theme {
  switch (theme) {
    case Theme.DARK:
      return Theme.LIGHT;
    case Theme.LIGHT:
      return Theme.DARK;
  }
}

function switchTheme(theme: Theme): void {
  const running = new Set(document.getAnimations());
  applyTheme(theme);
  const colorChanges = document
    .getAnimations()
    .filter((animation) => animation instanceof CSSTransition && !running.has(animation));
  for (const colorChange of colorChanges) {
    colorChange.finish();
  }
}

function toggleTexts(theme: Theme): ToggleTexts {
  const { darkLabel, darkTitle, lightLabel, lightTitle } = themeToggle.dataset;
  switch (theme) {
    case Theme.DARK:
      return { label: lightLabel, title: lightTitle };
    case Theme.LIGHT:
      return { label: darkLabel, title: darkTitle };
  }
}

applyTheme(currentTheme());
themeToggle.addEventListener('click', () => {
  const next = otherTheme(currentTheme());
  themeIcons.dataset.switching = '';
  switchTheme(next);
  if (!saveText(THEME_STORAGE_KEY, next)) {
    themeToggle.dataset.themeUnsaved = '';
  }
});

type ToggleTexts = { label: string | undefined; title: string | undefined };
