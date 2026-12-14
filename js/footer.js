(() => {
  const heading = document.querySelector(".soup-footer__catchphrase");
  if (!heading) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const symbols = "!#$%&*+/:;<=>?@[]^{}~01";
  const letters = [];
  const clamp = value => Math.max(0, Math.min(1, value));
  const random = () => Math.random() * 2 - 1;

  // Keep the original letters in flow so random symbols never change the layout.
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  heading.setAttribute("aria-label", heading.innerText.trim().replace(/\s+/g, " "));
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    for (const char of node.data) {
      if (/\s/.test(char)) {
        fragment.append(char);
        continue;
      }
      const span = document.createElement("span");
      span.className = "footer-letter";
      span.setAttribute("aria-hidden", "true");
      span.textContent = char;
      fragment.append(span);
      letters.push({ span, x: random() * 0.95, y: random() * 0.62,
        tilt: random() * 48, nextChange: 0 });
    }
    node.replaceWith(fragment);
  }

  // Interleave the two lines, with a slight lead for the first line.
  letters.forEach((letter, i) => {
    letter.start = ((i * 7) % letters.length) / letters.length * 0.54 + i * 0.006;
  });

  let nearby = false;
  let frame = 0;
  let timer = 0;
  let progress = 1;

  function scramble() {
    const now = performance.now();
    for (const letter of letters) {
      const { span, x, y, tilt, start } = letter;
      const t = clamp((progress - start) / 0.34);
      if (t === 1) {
        if (span.hasAttribute("data-symbol")) {
          span.removeAttribute("data-symbol");
          span.style.removeProperty("--scatter");
        }
        continue;
      }
      if (!span.hasAttribute("data-symbol") || now >= letter.nextChange) {
        letter.nextChange = now + 80 + Math.random() * 105;
        span.dataset.symbol = symbols[Math.floor(Math.random() * symbols.length)];
        letter.jitter = random();
      }
      const spread = 1 - t * t * (3 - 2 * t);
      const dx = (x + letter.jitter * 0.1) * spread;
      const dy = (y + letter.jitter * 0.13) * spread;
      span.style.setProperty("--scatter",
        `translate(${dx}em, ${dy}em) rotate(${tilt * spread}deg) scale(${1 - spread * 0.34})`);
    }
  }

  function measure() {
    frame = 0;
    const box = heading.getBoundingClientRect();
    const visible = nearby && !document.hidden && box.top < innerHeight && box.bottom > 0;
    const distance = Math.min(innerHeight * 0.52, box.height + innerHeight * 0.22);
    const next = reduced.matches || !visible ? 1 : clamp((innerHeight - box.top) / distance);
    if (next === progress) return;
    progress = next;
    scramble();
    if (progress < 1 && !timer) timer = setInterval(scramble, 90);
    if (progress === 1 && timer) {
      clearInterval(timer);
      timer = 0;
    }
  }
  function schedule() {
    if (nearby && !frame) frame = requestAnimationFrame(measure);
  }
  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    if (nearby) schedule();
    else measure();
  }, { rootMargin: "100px" }).observe(heading);
  document.addEventListener("visibilitychange", measure);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  const observer = new ResizeObserver(schedule);
  observer.observe(document.body);
  observer.observe(heading);
})();
