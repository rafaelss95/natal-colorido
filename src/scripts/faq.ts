const faqItems = [...document.querySelectorAll<HTMLElement>('[data-part="faq-item"]')];

function setFaqItem(item: HTMLElement, isOpen: boolean): void {
  item.toggleAttribute("data-open", isOpen);
  item.querySelector('[data-part="faq-button"]')?.setAttribute("aria-expanded", String(isOpen));
  const panel = item.querySelector<HTMLElement>('[data-part="faq-panel"]');
  if (panel != null) {
    panel.inert = !isOpen;
  }
}

for (const item of faqItems) {
  item.querySelector('[data-part="faq-button"]')?.addEventListener("click", () => {
    const isOpen = item.dataset["open"] == null;
    for (const other of faqItems) {
      setFaqItem(other, other === item && isOpen);
    }
  });
}
