(() => {
  const footer = document.querySelector(".soup-footer");
  const text = footer?.querySelector(".soup-footer__catchphrase");
  if (!text) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function render() {
    frame = 0;
    const top = footer.getBoundingClientRect().top;
    const progress = Math.max(
      0,
      Math.min(1, (innerHeight - top) / (innerHeight * 0.9)),
    );
    text.style.transform = reduced.matches
      ? "none"
      : `translateX(${-(1 - progress) * innerWidth * 0.65}px)`;
    text.style.opacity = reduced.matches ? "1" : String(0.15 + progress * 0.85);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  render();
})();
