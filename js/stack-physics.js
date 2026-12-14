(() => {
  const svg = document.getElementById("stackLogosContainer");
  if (!svg) return;
  svg.dataset.physics = !window.Matter ? 'missing-engine' : !window.createTinWorld ? 'missing-world' : 'ready';
  if (!window.Matter || !window.createTinWorld) return;
  const chamber = document.getElementById("stackChamber");
  const world = window.createTinWorld(window.Matter);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";
  let active = null,
    visible = false,
    frame = null,
    previousTime = 0,
    accumulator = 0;
  function paint() {
    world.items.forEach((item) => {
      const { x, y } = item.body.position;
      item.el.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(${(item.body.angle * 180) / Math.PI})`,
      );
      item.el.dataset.x = x.toFixed(3);
      item.el.dataset.y = y.toFixed(3);
    });
  }
  function localPoint(event) {
    const matrix = chamber.getScreenCTM();
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
  }
  world.items.forEach((item) => {
    const group = document.createElementNS(ns, "g");
    group.classList.add("physics-item");
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute(
      "aria-label",
      `${item.label}. Drag or use arrow keys to move; press Enter to toss.`,
    );
    group.dataset.radius = item.radius;
    const image = document.createElementNS(ns, "image");
    image.setAttribute("href", `assets/icons/${item.file}.svg`);
    image.setAttribute("x", -item.size / 2);
    image.setAttribute("y", -item.size / 2);
    image.setAttribute("width", item.size);
    image.setAttribute("height", item.size);
    image.setAttribute("class", "physics-item__image");
    group.appendChild(image);
    chamber.appendChild(group);
    item.el = group;
    group.addEventListener("pointerdown", (event) => {
      if (active || event.button !== 0) return;
      event.preventDefault();
      const point = localPoint(event);
      active = {
        item,
        pointerId: event.pointerId,
        constraint: reducedMotion.matches ? null : world.grab(item, point),
        offset: {
          x: point.x - item.body.position.x,
          y: point.y - item.body.position.y,
        },
      };
      group.classList.add("is-dragging");
      chamber.appendChild(group);
      group.focus({ preventScroll: true });
      group.setPointerCapture(event.pointerId);
      wake();
    });
    group.addEventListener("pointermove", (event) => {
      if (
        !active ||
        active.item !== item ||
        active.pointerId !== event.pointerId
      )
        return;
      const point = localPoint(event);
      if (active.constraint)
        active.constraint.pointA = world.safePoint(point, item.radius);
      else
        world.move(item, {
          x: point.x - active.offset.x,
          y: point.y - active.offset.y,
        });
      paint();
    });
    function release(event) {
      if (
        !active ||
        active.item !== item ||
        active.pointerId !== event.pointerId
      )
        return;
      if (active.constraint) world.release(active.constraint);
      active = null;
      group.classList.remove("is-dragging");
      // Retain the engine's velocity for a natural flick after letting go.
      wake();
    }
    group.addEventListener("pointerup", release);
    group.addEventListener("pointercancel", release);
    group.addEventListener("lostpointercapture", release);
    group.addEventListener("keydown", (event) => {
      const directions = {
        ArrowLeft: [-18, 0],
        ArrowRight: [18, 0],
        ArrowUp: [0, -18],
        ArrowDown: [0, 18],
      };
      const direction = directions[event.key];
      if (direction) {
        event.preventDefault();
        world.move(item, {
          x: item.body.position.x + direction[0],
          y: item.body.position.y + direction[1],
        });
        paint();
        wake();
      } else if (
        (event.key === "Enter" || event.key === " ") &&
        !reducedMotion.matches
      ) {
        event.preventDefault();
        window.Matter.Sleeping.set(item.body, false);
        window.Matter.Body.setVelocity(item.body, { x: 4, y: -9 });
        window.Matter.Body.setAngularVelocity(item.body, 0.08);
        wake();
      }
    });
  });
  const fixedStep = 1000 / 120;
  function step(time) {
    frame = null;
    if (!visible || document.hidden || reducedMotion.matches) {
      previousTime = 0;
      accumulator = 0;
      return;
    }
    accumulator += previousTime ? Math.min(time - previousTime, 50) : fixedStep;
    previousTime = time;
    while (accumulator >= fixedStep) {
      world.update(fixedStep);
      accumulator -= fixedStep;
    }
    paint();
    if (active || world.items.some((item) => !item.body.isSleeping))
      frame = requestAnimationFrame(step);
    else previousTime = 0;
  }
  function wake() {
    if (frame || !visible || document.hidden || reducedMotion.matches) return;
    previousTime = 0;
    accumulator = 0;
    frame = requestAnimationFrame(step);
  }
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    wake();
  }).observe(svg);
  document.addEventListener("visibilitychange", wake);
  reducedMotion.addEventListener("change", () => {
    if (active?.constraint) {
      world.release(active.constraint);
      active.constraint = null;
    }
    wake();
  });
  paint();
})();
