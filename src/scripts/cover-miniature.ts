const miniatures = [...document.querySelectorAll<HTMLElement>('[data-part="cover-miniature"]')];
const observer = new ResizeObserver((entries) => {
  for (const { contentRect, target } of entries) {
    const cover = target.querySelector<HTMLElement>('[data-part="cover-miniature-scale"]');
    if (cover == null) {
      continue;
    }
    (target as HTMLElement).style.setProperty(
      '--miniature-scale',
      String(contentRect.width / cover.offsetWidth),
    );
  }
});

for (const miniature of miniatures) {
  observer.observe(miniature);
}
