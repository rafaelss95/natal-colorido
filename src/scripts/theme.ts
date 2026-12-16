import { requiredElement } from '#scripts/elements';

enum Theme {
  DARK = 'dark',
  LIGHT = 'light',
}

const THEME_STORAGE_KEY = 'natal-colorido:theme';
const store = requiredElement<HTMLElement>('[data-part="store"]');
const themeToggle = requiredElement<HTMLButtonElement>('[data-part="theme-toggle"]');
const themeIcons = requiredElement<HTMLElement>('[data-part="theme-toggle-icons"]');

function applyTheme(theme: Theme): void {
  const isDark = theme === Theme.DARK;
  store.dataset.theme = theme;
  const label = isDark ? themeToggle.dataset.lightLabel : themeToggle.dataset.darkLabel;
  const title = isDark ? themeToggle.dataset.lightTitle : themeToggle.dataset.darkTitle;
  themeToggle.setAttribute('aria-label', label == null ? '' : label);
  themeToggle.dataset.tooltip = title == null ? '' : title;
}

function currentTheme(): Theme {
  return store.dataset.theme === Theme.DARK ? Theme.DARK : Theme.LIGHT;
}

applyTheme(currentTheme());
themeToggle.addEventListener('click', () => {
  const next = currentTheme() === Theme.DARK ? Theme.LIGHT : Theme.DARK;
  themeIcons.dataset.switching = '';
  applyTheme(next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    themeToggle.dataset.themeUnsaved = '';
  }
});
