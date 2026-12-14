(() => {
  const stack = document.querySelector(".archive-folders");
  if (!stack) return;
  const back = stack.querySelector(".archive-folder--radio");
  const front = stack.querySelector(".archive-folder--sabi");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let nearby = false;
  let pin = 0;
  let height = 0;

  function render() {
    frame = 0;
    const top = front.getBoundingClientRect().top;
    const distance = Math.max(1, height - 54);
    const t = Math.min(1, Math.max(0, 1 - (top - pin) / distance));
    const depth = t * t * (3 - 2 * t);
    back.style.setProperty("--scale", 1 - depth * 0.045);
    back.style.setProperty("--light", 1 - depth * 0.16);
  }

  function schedule() {
    if (nearby && !reduced.matches && !frame) frame = requestAnimationFrame(render);
  }

  function measure() {
    height = back.offsetHeight;
    // Let tall folders scroll to their last line before pinning them.
    pin = Math.min(108, innerHeight - height);
    back.style.setProperty("--pin", pin + "px");
    schedule();
  }

  stack.querySelectorAll(".archive-tab").forEach((tab) => {
    const folder = tab.closest(".archive-folder");
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    tab.addEventListener("click", () => {
      const open = folder.classList.toggle("is-open");
      tab.setAttribute("aria-expanded", String(open));
      tab.querySelector(".archive-tab__mark").textContent = open ? "\u2212" : "+";
      panel.inert = !open;
    });
  });

  // Bring the rear folder back into view when tabbing backwards.
  back.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible") &&
        event.target.getBoundingClientRect().bottom > front.getBoundingClientRect().top) {
      stack.scrollIntoView({ block: "start", behavior: "instant" });
    }
  });
  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    if (nearby) measure();
  }, { rootMargin: "150px" }).observe(stack);
  new ResizeObserver(measure).observe(back);
  addEventListener("resize", measure);
  addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", measure);
  measure();
})();
