/* Shared rigid-body world, in the original SVG's tin-local coordinates. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  else root.createTinWorld = factory;
})(
  typeof window === "undefined" ? globalThis : window,
  function createTinWorld(Matter) {
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
    const width = 370,
      height = 581,
      corner = 66,
      inset = 6;
    const tilt = ((-20.6535 + 8) * Math.PI) / 180;
    const engine = Engine.create({
      enableSleeping: true,
      positionIterations: 8,
      velocityIterations: 8,
      constraintIterations: 4,
    });
    engine.gravity.x = Math.sin(tilt);
    engine.gravity.y = Math.cos(tilt);
    const definitions = [
      ["cplusplus", "C++", 100, 74, 76, -0.12],
      ["docker", "Docker", 265, 74, 82, 0.15],
      ["html5", "HTML", 100, 188, 76, 0.12],
      ["python", "Python", 265, 188, 80, -0.12],
      ["postgresql", "PostgreSQL", 100, 302, 78, -0.14],
      ["java", "Java", 265, 302, 80, 0.13],
      ["csharp", "C#", 100, 416, 76, 0.1],
      ["mysql", "MySQL", 265, 416, 82, -0.15],
      ["gitlab", "GitLab", 185, 518, 78, -0.1],
    ];
    // Walls follow the rounded cavity. Their inner faces face the tin, not its lid.
    const points = [];
    for (const [cx, cy, start] of [
      [width - corner, corner, -90],
      [width - corner, height - corner, 0],
      [corner, height - corner, 90],
      [corner, corner, 180],
    ]) {
      for (let step = 0; step <= 10; step++) {
        const angle = ((start + step * 9) * Math.PI) / 180;
        points.push({
          x: cx + (corner - inset) * Math.cos(angle),
          y: cy + (corner - inset) * Math.sin(angle),
        });
      }
    }
    const walls = points.map((a, index) => {
      const b = points[(index + 1) % points.length];
      const dx = b.x - a.x,
        dy = b.y - a.y,
        length = Math.hypot(dx, dy),
        thickness = 70;
      return Bodies.rectangle(
        (a.x + b.x) / 2 + ((dy / length) * thickness) / 2,
        (a.y + b.y) / 2 - ((dx / length) * thickness) / 2,
        length + 2,
        thickness,
        {
          isStatic: true,
          angle: Math.atan2(dy, dx),
          friction: 0.08,
          restitution: 0.5,
        },
      );
    });
    Composite.add(engine.world, walls);
    const items = definitions.map(([file, label, x, y, size, angle]) => {
      // Keep a conservative visual radius for cavity containment only.
      // Tighter rounded boxes let the actual logos touch and tumble together.
      const radius = Math.hypot(size, size) / 2;
      const body = Bodies.rectangle(x, y, size * 0.9, size * 0.9, {
        chamfer: { radius: 6 },
        label,
        angle,
        restitution: 0.56,
        friction: 0.08,
        frictionStatic: 0.16,
        frictionAir: 0.012,
        sleepThreshold: 55,
        density: 0.002,
      });
      Composite.add(engine.world, body);
      return { file, label, size, radius, body, initial: { x, y, angle } };
    });
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
    function safePoint(point, radius) {
      const pad = radius + inset;
      let x = clamp(point.x, pad, width - pad),
        y = clamp(point.y, pad, height - pad);
      const cx = clamp(x, corner, width - corner),
        cy = clamp(y, corner, height - corner);
      const dx = x - cx,
        dy = y - cy,
        distance = Math.hypot(dx, dy),
        allowed = Math.max(0, corner - pad);
      if (distance > allowed && distance > 0) {
        x = cx + (dx / distance) * allowed;
        y = cy + (dy / distance) * allowed;
      }
      return { x, y };
    }
    function confine(item) {
      const body = item.body,
        point = safePoint(body.position, item.radius);
      const dx = point.x - body.position.x,
        dy = point.y - body.position.y,
        distance = Math.hypot(dx, dy);
      if (distance > 1e-6) {
        Body.setPosition(body, point);
        const nx = dx / distance,
          ny = dy / distance,
          normalSpeed = body.velocity.x * nx + body.velocity.y * ny;
        if (normalSpeed < 0)
          Body.setVelocity(body, {
            x: body.velocity.x - 1.4 * normalSpeed * nx,
            y: body.velocity.y - 1.4 * normalSpeed * ny,
          });
      }
      const speed = Math.hypot(body.velocity.x, body.velocity.y);
      if (speed > 24)
        Body.setVelocity(body, {
          x: (body.velocity.x * 24) / speed,
          y: (body.velocity.y * 24) / speed,
        });
      if (Math.abs(body.angularVelocity) > 0.22)
        Body.setAngularVelocity(body, Math.sign(body.angularVelocity) * 0.22);
    }
    function update(delta = 1000 / 120) {
      Engine.update(engine, delta);
      items.forEach(confine);
    }
    function grab(item, point) {
      Sleeping.set(item.body, false);
      const constraint = Constraint.create({
        pointA: safePoint(point, item.radius),
        bodyB: item.body,
        pointB: {
          x: point.x - item.body.position.x,
          y: point.y - item.body.position.y,
        },
        length: 0,
        stiffness: 0.13,
        damping: 0.16,
      });
      Composite.add(engine.world, constraint);
      return constraint;
    }
    function release(constraint) {
      Composite.remove(engine.world, constraint);
    }
    function move(item, point) {
      Sleeping.set(item.body, false);
      Body.setPosition(item.body, safePoint(point, item.radius));
      Body.setVelocity(item.body, { x: 0, y: 0 });
    }
    items.forEach(confine);
    return {
      engine,
      items,
      width,
      height,
      corner,
      inset,
      tilt,
      update,
      grab,
      release,
      move,
      safePoint,
    };
  },
);
