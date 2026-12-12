import { requiredElement } from '#scripts/elements.ts';
import { loadIsPanelCollapsed, saveIsPanelCollapsed } from '#scripts/game-storage.ts';
import { copy } from '#source/copy.ts';

const panel = requiredElement<HTMLElement>('[data-part="game-panel"]');
const toggle = requiredElement<HTMLButtonElement>('[data-part="game-panel-toggle"]');

function showCollapsed(isCollapsed: boolean): void {
  const label = isCollapsed ? copy.text.gamePanelExpand : copy.text.gamePanelCollapse;
  panel.toggleAttribute('data-collapsed', isCollapsed);
  toggle.setAttribute('aria-expanded', String(!isCollapsed));
  toggle.setAttribute('aria-label', label);
  toggle.dataset.tooltip = label;
}

toggle.addEventListener('click', () => {
  const isCollapsed = !Object.hasOwn(panel.dataset, 'collapsed');
  showCollapsed(isCollapsed);
  saveIsPanelCollapsed(isCollapsed);
});
showCollapsed(loadIsPanelCollapsed());
