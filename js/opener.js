(() => {
  const mail = document.querySelector(".mail");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const seen = "portfolio-mail-seen";
  if (!mail?.showModal || motion.matches || location.hash || scrollY ||
      performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
  try {
    if (sessionStorage.getItem(seen)) return;
  } catch { /* Storage may be disabled. */ }

  const part = name => mail.querySelector(".mail__" + name);
  const stage = part("stage"), envelope = part("envelope");
  const flap = part("flap"), seal = part("seal"), knife = part("knife");
  const note = part("note"), photo = part("photo"), canvas = part("stripes");
  const [vertical, horizontal, loops, tails] = part("cord").children;
  const greeting = part("greeting"), paper = part("paper");
  const contents = part("contents");
  const decor = document.getElementById("heroDecor");
  const lifetime = new AbortController();
  const listen = (node, event, handler) =>
    node.addEventListener(event, handler, { signal: lifetime.signal });

  let width, height, unit, narrow, extra;
  let position = 0, frame = 0;
  const handoff = 7550;
  const finaleMs = 1850;
  let finaleStart = null;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => t * t * (3 - 2 * t);
  const phase = (start, span) => ease(clamp((position - start) / span));
  const pose = (x, y, angle = 0, size = 1) =>
    `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${size})`;

  // The dialog captures scrolling. Draw the envelope between the live
  // hero stripes and stickers so the final frame is the page itself.
  const view = part("view");
  const title = document.querySelector(".hero__content");
  const nav = document.getElementById("navbar");
  const stickers = Array.from(decor.children, (source, i) => ({
    source,
    angle: parseFloat(source.style.getPropertyValue("--rotate")),
    delay: [745, 115, 870, 425, 1030, 270, 610][i] ?? 0,
  }));

  function layout() {
    if (!mail.open) return;
    width = mail.clientWidth;
    height = mail.clientHeight;
    narrow = width / height < 0.95;
    unit = Math.min(width / (narrow ? 660 : 1240), height / 870);
    extra = clamp((height / unit - 900) / 380);
    stage.style.transform = `translate(-50%,-50%) scale(${unit})`;
    if (finaleStart !== null) measureStripes();
    if (finaleStart === null) {
      draw();
      return;
    }
    // Measure only resting poses, including mobile scale and loaded images.
    for (const { source } of stickers) {
      source.style.removeProperty("translate");
      source.style.removeProperty("transform");
    }
    for (const item of stickers) {
      const box = item.source.getBoundingClientRect();
      item.x = box.left + box.width / 2;
      item.y = box.top + box.height / 2;
      item.size = Math.max(1, box.width);
    }
    draw();
  }

  // Each loose end slips back around its own edge. Bend the free end
  // while keeping the wrap point and thread thickness fixed.
  function strand(x, y, release, bendX, bendY) {
    if (release >= 1) return "";
    const slack = Math.sin(Math.PI * release) * (1 - release);
    const tipX = mix(453, x, release);
    const tipY = mix(340, y, release);
    const cx = mix(x, tipX, 0.76) + bendX * slack;
    const cy = mix(y, tipY, 0.76) + bendY * slack;
    return `M${x} ${y} Q${cx} ${cy} ${tipX} ${tipY}`;
  }

  function untie() {
    const pull = phase(950, 560);
    const knot = 1 - phase(1000, 490);
    loops.style.transform = `rotate(${pull * 24}deg) scale(${knot})`;
    horizontal.setAttribute("d",
      strand(363, 352, phase(1460, 330), 0, 28) +
      strand(894, 281, phase(1460, 625), 0, 70));
    vertical.setAttribute("d",
      strand(456, 217, phase(1500, 390), -26, 0) +
      strand(446, 601.5, phase(1500, 540), 44, 0));

    // Follow the lower strand until it slips over the bottom edge.
    const lower = phase(1500, 540);
    const drop = phase(2040, 360) * (height / unit / 2 + 100);
    const x = mix(451, 453, pull) - 7 * lower;
    const y = mix(338, 340, pull) + 261.5 * lower + drop;
    tails.setAttribute("d", `M${x + 53 * (1 - pull)} ${y + 201 * (1 - pull)}
      Q${x + 9 * (1 - pull)} ${y - 3 * (1 - pull)} ${x} ${y}
      Q${464 + pull * 42} ${y + 138 + pull * 220} ${491 + pull * 85} ${y + 419 + pull * 320}`);
  }

  function openFlap() {
    const enter = phase(2040, 640), cut = phase(2650, 900), leave = phase(3500, 490);
    const x = mix(width / unit / 2 + 720, 854, enter) - 465 * cut - leave * 280;
    const y = mix(height / unit / 2 + 480, 229, enter) + 188 * (1 - Math.abs(2 * cut - 1))
      + 35 * cut + leave * 480;
    knife.style.transform = pose(x, y, -28 * enter + 38 * cut + 36 * leave);
    knife.style.opacity = enter * (1 - leave);
    // Rotate around the sloping fold. The seal sits above the blade.
    const turn = phase(3630, 1450);
    const hinge = `rotate(-4.4deg) scaleY(${1 - 2 * turn}) rotate(4.4deg)`;
    flap.style.transform = seal.style.transform = hinge;
    flap.style.zIndex = turn < 0.5 ? 5 : 1;
    seal.style.opacity = 1 - phase(4120, 235);
    // Keep both inserts behind the paper from the first frame. The V-shaped
    // mask follows the seam, then clears before the inserts rise.
    const reveal = phase(3630, 690);
    contents.style.clipPath = reveal === 1 ? "none" :
      `polygon(0 ${30 * (1 - reveal)}%, 50% ${50 * (1 - reveal)}%, 100% ${23 * (1 - reveal)}%, 100% 100%, 0 100%)`;
  }

  function inserts() {
    const tuck = 1 - phase(4355, 690);
    const lift = phase(5040, 860);
    const fan = phase(5860, 840);
    // Accelerate through the edges, with enough clearance for each rotated sheet.
    const discard = clamp((position - 7000) / (handoff - 7000)) ** 1.6;
    const edge = width / unit / 2;
    const noteX = narrow ? -28 : -230;
    const photoX = narrow ? 105 : 295;
    // Clear the lip before moving the inserts in front of the pocket.
    const raised = lift > 0.99;
    const rise = lift * (1 - fan);
    const drift = phase(6620, 380);
    contents.style.zIndex = raised ? 5 : 2;
    note.style.transform = pose(
      mix(-90, noteX, fan) - discard * (edge + 350 + noteX),
      mix(-85, narrow ? -232 - 105 * extra : -102, fan) + 59 * tuck - 288 * rise - drift * 7 + 125 * discard,
      4 - 3 * drift - 25 * discard, mix(0.61, 1, fan));
    photo.style.transform = pose(
      mix(73, photoX, fan) + discard * (edge + 265 - photoX),
      mix(-46, narrow ? 90 + 58 * extra : -161, fan) + 27 * tuck - 330 * rise + 9 * drift + 100 * discard,
      -11 + (narrow ? 24 : 2) * fan + 25 * discard, mix(0.64, narrow ? 0.67 + extra * 0.16 : 1, fan));
  }

  // The canvas sits between the back and front of the envelope. Counter its
  // downward travel so the tips stay pinned to their actual hero columns.
  const ctx = canvas.getContext("2d");
  let columns;
  function measureStripes() {
    // Limit the temporary ribbon buffer to roughly 3 million pixels.
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3000000 / (width * height)));
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = width / unit + "px";
    canvas.style.height = height / unit + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Send neighboring ribbons up in small sweeps, alternating sides.
    // Launch order is separate from the final left-to-right stripe order.
    const launches = [
      805, 750, 705, 660, 245, 290, 350, 395,
      515, 475, 90, 0, 45, 155, 575, 625,
      210, 175, 325, 440, 545, 735, 830, 885,
    ];
    columns = Array.from(document.querySelectorAll(".hero__stripes .stripe"), (stripe, i) => {
      const box = stripe.getBoundingClientRect();
      return {
        center: box.left + box.width / 2,
        width: box.width,
        color: getComputedStyle(stripe).backgroundColor,
        delay: launches[i % launches.length],
      };
    });
  }

  function weave(offset) {
    if (position > 9810) return;
    canvas.style.transform = `translate(-50%, -50%) translateY(${-offset}px)`;
    ctx.clearRect(0, 0, width, height);
    const origin = height / 2 + (offset - 18) * unit;
    const settle = phase(8560, 760);
    // Keep every strip threaded through the pocket until it leaves the screen.
    const released = ease(clamp((origin - height) / (110 * unit)));
    const spreadHeight = Math.min(height * 0.54, 460 * unit);
    const amplitude = Math.min(width, height) * 0.064 * (1 - settle) ** 2;
    const ripple = phase(handoff, 1200) * 4;
    columns.forEach((stripe, i) => {
      const launch = handoff + stripe.delay;
      const rise = phase(launch, 840 - stripe.delay * 0.16);
      if (!rise) return;
      const tip = mix(origin, -height * 0.13, rise);
      const spread = (stripe.center - width / 2) / width;
      const startX = width / 2 + spread * 112 * unit;
      // Sample both edges of a tapering strip, from the pocket to the tip.
      const steps = 32;
      ctx.beginPath();
      for (const side of [-1, 1]) {
        for (let j = 0; j <= steps; j++) {
          const u = side === -1 ? j / steps : 1 - j / steps;
          const y = mix(origin, tip, u);
          const clearance = ease(clamp((origin - y - 52 * unit) / spreadHeight));
          // Bound sideways travel by the sloping sides until the strip
          // is above the envelope, even on a wide or short viewport.
          const above = (origin - y) / unit;
          const room = Math.max(0, above - 46) * 0.82 * unit;
          const limit = Math.min(1, room / Math.max(1, Math.abs(stripe.center - startX)));
          const clearOfSides = ease(clamp((above - 184) / 230));
          const fan = mix(Math.min(clearance, mix(limit, 1, clearOfSides)), 1, released);
          const wave = Math.sin(6 * u - ripple + i * 0.23);
          const drift = amplitude * wave * Math.sin(Math.PI * u) * rise * fan;
          const x = mix(startX, stripe.center, fan) + drift;
          const breadth = mix(3 * unit, stripe.width * 0.55, u * rise);
          const half = mix(3 * unit, mix(breadth, stripe.width + 1.5, settle), fan) / 2;
          ctx.lineTo(x + side * half, y);
        }
      }
      ctx.closePath();
      ctx.fillStyle = stripe.color;
      ctx.fill();
    });
  }

  function burst(offset) {
    weave(offset);
    paper.style.setProperty("--shade", phase(8490, 560));
    // Reveal the real background once the drawn ribbons are aligned.
    view.style.opacity = 1 - phase(9320, 350);
    const nameIn = phase(9000, 770);
    const navIn = phase(9240, 610);
    title.style.opacity = nameIn;
    title.style.translate = `0 ${(1 - nameIn) * 20}px`;
    nav.style.opacity = navIn;
    nav.style.translate = `0 ${(navIn - 1) * 12}px`;
    for (const item of stickers) {
      const { x, y, angle, size, source, delay } = item;
      const start = handoff + delay;
      const t = phase(start, 1530 - delay * 0.23);
      const arc = Math.sin(t * Math.PI);
      const side = x < width / 2 ? -1 : 1;
      const dx = (width / 2 - x) * (1 - t) + side * arc * width * 0.095;
      const dy = (height / 2 + unit * 36 - y) * (1 - t) - arc * height * 0.29;
      const appear = phase(start, 360);
      const zoom = appear * mix(Math.min(1, 155 * unit / size), 1, t);
      // Individual translate is applied outside the responsive CSS scale.
      source.style.translate = `${dx}px ${dy}px`;
      source.style.transform = `rotate(${angle + side * (1 - t) * 72}deg) scale(${zoom})`;
    }
  }

  // Scroll drives the letter. Once the inserts clear the viewport, the
  // ribbons and stickers share one clock, independent of scroll momentum.
  function render(now) {
    frame = 0;
    if (finaleStart === null) {
      const distance = mail.scrollHeight - mail.clientHeight;
      if (!distance) return;
      position = 10000 * clamp(mail.scrollTop / distance);
      if (position >= handoff) {
        finaleStart = now;
        position = handoff;
        layout();
        frame = requestAnimationFrame(render);
        return;
      }
    }
    if (finaleStart !== null) {
      const progress = clamp((now - finaleStart) / finaleMs);
      if (progress === 1) return finish();
      position = mix(handoff, 10000, progress);
      frame = requestAnimationFrame(render);
    }
    draw();
  }

  function draw() {
    const arrive = phase(0, 1050);
    const breathe = Math.sin(phase(1350, 950) * Math.PI);
    const out = phase(8580, 890);
    const y = (1 - arrive) * (height / unit * 0.5 + 75) + 131 * phase(3630, 1450)
      + out * (height / unit * 0.5 + 400);
    envelope.style.transform = pose(0, y, -7 * (1 - arrive), 1 + 0.035 * breathe);
    if (position <= handoff) {
      greeting.style.opacity = 1 - phase(0, 410);
      untie();
      openFlap();
      inserts();
    }
    if (finaleStart !== null) burst(y);
  }

  function finish() {
    if (!mail.open) return;
    lifetime.abort();
    cancelAnimationFrame(frame);
    for (const { source } of stickers) {
      source.style.removeProperty("translate");
      source.style.removeProperty("transform");
    }
    for (const element of [title, nav]) {
      element.style.removeProperty("opacity");
      element.style.removeProperty("translate");
    }
    view.remove();
    document.body.style.removeProperty("--mail-gutter");
    mail.close();
    mail.remove();
    try { sessionStorage.setItem(seen, "1"); } catch { /* Optional. */ }
  }
  listen(mail, "scroll", () => {
    if (finaleStart === null && !frame) frame = requestAnimationFrame(render);
  });
  listen(mail, "cancel", event => event.preventDefault());
  listen(window, "hashchange", finish);
  listen(window, "pagehide", finish);
  listen(motion, "change", finish);
  listen(window, "resize", layout);
  listen(mail, "keydown", event => {
    const steps = { " ": (event.shiftKey ? -1 : 1) * height / 2, ArrowDown: 85, ArrowUp: -85, PageDown: height / 2, PageUp: -height / 2 };
    if (Object.hasOwn(steps, event.key)) {
      event.preventDefault();
      mail.scrollTop += steps[event.key];
    }
  });

  // Keep the hero width stable while the dialog hides the scrollbar.
  const gutter = innerWidth - document.documentElement.clientWidth;
  document.body.style.setProperty("--mail-gutter", gutter + "px");
  mail.showModal();
  decor.classList.add("hero__decor--delivered");
  view.setAttribute("aria-hidden", "true");
  decor.before(view);
  for (const { source } of stickers) {
    if (!source.complete) listen(source, "load", () => {
      if (finaleStart !== null) layout();
    });
  }
  title.style.opacity = nav.style.opacity = "0";
  for (const { source } of stickers) source.style.transform = "scale(0)";
  layout();
  const loading = Array.from(view.querySelectorAll("img[data-file]"), img => {
    img.src = "assets/opener/" + img.dataset.file;
    return img.decode();
  });
  Promise.all(loading).catch(finish);
})();
