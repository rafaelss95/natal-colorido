const faqItems = [...document.querySelectorAll<HTMLElement>('[data-part="faq-item"]')];
const reducedMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)");

function revealItem(item: HTMLElement): void {
  item.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "nearest" });
}

function setFaqItem(item: HTMLElement, isOpen: boolean): void {
  item.toggleAttribute("data-open", isOpen);
  item.querySelector('[data-part="faq-button"]')?.setAttribute("aria-expanded", String(isOpen));
  const panel = item.querySelector<HTMLElement>('[data-part="faq-panel"]');
  if (panel != null) {
    panel.inert = !isOpen;
  }
}

for (const item of faqItems) {
  const panel = item.querySelector<HTMLElement>('[data-part="faq-panel"]');
  panel?.addEventListener("transitionend", (event) => {
    if (event.target !== panel || item.dataset.open == null) {
      return;
    }
    revealItem(item);
  });
  item.querySelector('[data-part="faq-button"]')?.addEventListener("click", () => {
    const isOpen = item.dataset.open == null;
    for (const other of faqItems) {
      if (other.parentElement !== item.parentElement) {
        continue;
      }
      setFaqItem(other, other === item && isOpen);
    }
    if (isOpen && reducedMotion.matches) {
      revealItem(item);
    }
  });
}
