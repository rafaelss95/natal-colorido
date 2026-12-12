const REVEAL_GAP_IN_PIXELS = 16;
const faqItems = [...document.querySelectorAll<HTMLElement>('[data-part="faq-item"]')];
const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

function revealItem(item: HTMLElement): void {
  const scroller = item.closest<HTMLElement>('[data-part="scroll-root"]');
  const panel = item.querySelector<HTMLElement>('[data-part="faq-panel"]');
  const content = panel?.firstElementChild;
  if (scroller == null || panel == null || content == null) {
    return;
  }
  const scrollerBox = scroller.getBoundingClientRect();
  const finalBottom = panel.getBoundingClientRect().top + content.scrollHeight;
  const overflow = finalBottom + REVEAL_GAP_IN_PIXELS - scrollerBox.bottom;
  const room = item.getBoundingClientRect().top - scrollerBox.top - REVEAL_GAP_IN_PIXELS;
  const distance = Math.min(overflow, room);
  if (distance <= 0) {
    return;
  }
  scroller.scrollBy({ behavior: reducedMotion.matches ? 'auto' : 'smooth', top: distance });
}

function setFaqItem(item: HTMLElement, isOpen: boolean): void {
  item.toggleAttribute('data-open', isOpen);
  item.querySelector('[data-part="faq-button"]')?.setAttribute('aria-expanded', String(isOpen));
  const panel = item.querySelector<HTMLElement>('[data-part="faq-panel"]');
  if (panel != null) {
    panel.inert = !isOpen;
  }
}

for (const item of faqItems) {
  item.querySelector('[data-part="faq-button"]')?.addEventListener('click', () => {
    const isOpen = item.dataset.open == null;
    for (const other of faqItems) {
      if (other.closest('section') !== item.closest('section')) {
        continue;
      }
      setFaqItem(other, other === item && isOpen);
    }
    if (isOpen) {
      revealItem(item);
    }
  });
}
