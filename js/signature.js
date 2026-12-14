(() => {
  const mark = document.querySelector(".soup-footer__wordmark");
  if (!mark || mark.textContent.trim() !== "sopikan") return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";
  const svg = (tag, attributes) => {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };

  // Stroke centers use the existing italic font's 1000-unit grid, y upwards.
  // Each glyph has its own mask so a stroke never reveals its neighbor.
  const glyphs = [
    ["s", 285, ["M254 369 C252 441 140 480 85 404 C5 277 260 184 178 50 C137 -23 12 -26 -2 96"]],
    ["o", 431, ["M254 443 C123 471 27 278 27 146 C27 -83 302 -36 351 232 C374 365 329 442 232 445"]],
    ["p", 427, [
      "M159 536 L-12 -170 Q-30 -206 -101 -211 L75 -207",
      "M43 383 Q260 508 332 389 C425 220 190 -135 66 49"
    ]],
    ["i", 247, [
      "M24 338 Q202 574 124 319 C66 143 8 6 72 12 Q129 13 177 135",
      "M204 611 L183 549"
    ]],
    ["k", 433, [
      "M99 660 L193 677 L17 12",
      "M82 171 C140 308 304 547 358 399 Q404 227 115 195",
      "M114 194 C213 185 180 -3 290 3 Q367 15 320 111"
    ]],
    ["a", 469, [
      "M356 387 C331 545 56 406 20 91 C7 -86 198 -7 356 342",
      "M401 450 C362 328 253 13 303 16 Q360 17 412 126"
    ]],
    ["n", 489, [
      "M6 325 Q191 572 128 315 L38 9",
      "M61 62 C155 339 441 589 391 355 C365 240 249 0 324 14 Q390 27 442 142"
    ]]
  ];

  const drawing = svg("svg", { viewBox: "0 0 2396 800", "aria-hidden": "true" });
  const strokes = [];
  let left = 0;
  let length = 0;
  for (const [char, advance, paths] of glyphs) {
    const group = svg("g", { transform: `translate(${left} 736)` });
    const id = "signature-" + char;
    const mask = svg("mask", { id, maskUnits: "userSpaceOnUse",
      x: -160, y: -760, width: 720, height: 1050 });
    for (const d of paths) {
      const path = svg("path", {
        d, transform: "scale(1 -1)", fill: "none", stroke: "white",
        "stroke-linecap": "round", "stroke-linejoin": "round",
        "stroke-width": 116, pathLength: 1, "stroke-dasharray": "1 1",
        "stroke-dashoffset": 1, visibility: "hidden"
      });
      mask.append(path);
      const size = path.getTotalLength();
      strokes.push({ path, start: length, size, value: 0 });
      length += size;
    }
    const letter = svg("text", { "font-size": 1000, fill: "currentColor",
      "letter-spacing": 0, mask: `url(#${id})` });
    letter.textContent = char;
    group.append(mask, letter);
    drawing.append(group);
    left += advance - 55;
  }
  mark.append(drawing);

  const clamp = n => Math.min(1, Math.max(0, n));
  let frame = 0;
  let visible = false;
  let progress = 0;
  let last = 0;
  function draw(now) {
    frame = 0;
    if (!visible || reduced.matches || document.hidden) return;
    const box = mark.getBoundingClientRect();
    // The signature is the final element, so finish at the actual scroll limit.
    const travel = document.documentElement.scrollHeight - scrollY - box.top;
    const target = clamp((innerHeight - box.top) / Math.max(1, travel - 8));
    const seconds = Math.min(50, now - last) / 1000;
    last = now;
    // Limit pen speed on a fast swipe, without drawing beyond the scroll target.
    const step = seconds / (target > progress ? 1.85 : 0.6);
    progress = Math.abs(target - progress) <= step ? target :
      progress + Math.sign(target - progress) * step;
    for (const stroke of strokes) {
      const value = clamp((length * progress - stroke.start) / stroke.size);
      if (value === stroke.value) continue;
      stroke.value = value;
      stroke.path.setAttribute("visibility", value ? "visible" : "hidden");
      stroke.path.setAttribute("stroke-dashoffset", 1 - value);
    }
    if (progress !== target) schedule();
  }
  function schedule() {
    if (visible && !frame && !reduced.matches && !document.hidden) {
      frame = requestAnimationFrame(draw);
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && entry.boundingClientRect.top > 0) {
      progress = 0;
      for (const stroke of strokes) {
        stroke.value = 0;
        stroke.path.setAttribute("visibility", "hidden");
      }
    }
    schedule();
  }, { rootMargin: "60px" }).observe(mark);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
})();
