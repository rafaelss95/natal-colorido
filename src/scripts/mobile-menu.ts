import { requiredElement } from '#scripts/elements';

const header = requiredElement<HTMLElement>('header');
const headerSizeObserver = new ResizeObserver(keepHeaderHeight);
const laptopQuery = globalThis.matchMedia('(min-width: 48rem)');
const menu = requiredElement<HTMLElement>('[data-part="mobile-menu"]');
const menuBars = requiredElement<HTMLElement>('[data-part="menu-bars"]');
const menuButton = requiredElement<HTMLButtonElement>('[data-part="menu-button"]');

function closeMenu(): void {
  if (menu.matches(':popover-open')) {
    menu.hidePopover();
  }
}

function keepHeaderHeight(): void {
  menu.style.setProperty('--header-height', `${String(header.offsetHeight)}px`);
}

headerSizeObserver.observe(header);
menu.addEventListener('toggle', (event) => {
  const isOpen = event.newState === 'open';
  menuBars.toggleAttribute('data-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
menu.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a') != null) {
    closeMenu();
  }
});
laptopQuery.addEventListener('change', closeMenu);
