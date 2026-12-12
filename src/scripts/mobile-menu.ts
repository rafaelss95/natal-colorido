import { requiredElement } from '#scripts/elements.ts';

const laptopQuery = globalThis.matchMedia('(min-width: 48rem)');
const menu = requiredElement<HTMLElement>('[data-part="mobile-menu"]');
const menuButton = requiredElement<HTMLButtonElement>('[data-part="menu-button"]');

function closeMenu(): void {
  if (menu.matches(':popover-open')) {
    menu.hidePopover();
  }
}

menu.addEventListener('toggle', (event) => {
  menuButton.setAttribute('aria-expanded', String(event.newState === 'open'));
});
menu.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a') != null) {
    closeMenu();
  }
});
laptopQuery.addEventListener('change', closeMenu);
