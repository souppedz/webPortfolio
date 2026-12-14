(() => {
  const footer = document.querySelector(".soup-footer");
  const text = footer?.querySelector(".soup-footer__catchphrase");
  if (!text) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function render() {
    frame = 0;
    const { top, height } = footer.getBoundingClientRect();
    const fraction = Math.max(
      0,
      Math.min(1, (innerHeight - top) / Math.min(height, innerHeight * 0.7)),
    );
    const progress = fraction * fraction * (3 - 2 * fraction);
    text.style.transition = reduced.matches
      ? "none"
      : "transform 140ms ease-out, opacity 140ms ease-out";
    text.style.transform = reduced.matches
      ? "none"
      : `translateX(${-(1 - progress) * 30}%)`;
    text.style.opacity = reduced.matches ? "1" : String(0.15 + progress * 0.85);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  new ResizeObserver(schedule).observe(document.body);
  render();
})();
