const test = require("node:test");
const assert = require("node:assert/strict");
const Matter = require("../assets/vendor/matter.min.js");
const createWorld = require("../js/tin-world.js");
function assertContained(world) {
  for (const item of world.items) {
    const { x, y } = item.body.position,
      r = item.radius + world.inset;
    const nearestX = Math.max(
      world.corner,
      Math.min(x, world.width - world.corner),
    );
    const nearestY = Math.max(
      world.corner,
      Math.min(y, world.height - world.corner),
    );
    assert.ok(
      Math.hypot(x - nearestX, y - nearestY) + r <= world.corner + 0.002,
      `${item.label} crossed the rounded cavity`,
    );
  }
}
test("nine complete logo bounds stay in the rounded cavity throughout settling", () => {
  const world = createWorld(Matter);
  assert.equal(world.items.length, 9);
  for (let step = 0; step < 2400; step++) {
    world.update();
    assertContained(world);
  }
  assert.ok(
    world.items.every((item) => item.body.isSleeping),
    "the pile should settle without perpetual jitter",
  );
  let nearestSum = 0;
  for (let a = 0; a < world.items.length; a++) {
    let nearest = Infinity;
    for (let b = 0; b < world.items.length; b++) {
      if (a === b) continue;
      const A = world.items[a],
        B = world.items[b];
      nearest = Math.min(
        nearest,
        Math.hypot(
          A.body.position.x - B.body.position.x,
          A.body.position.y - B.body.position.y,
        ) / Math.max(A.size, B.size),
      );
      const contact = Matter.Collision.collides(A.body, B.body);
      assert.ok(
        !contact || contact.depth < 4,
        "settled collision boxes should not substantially overlap",
      );
    }
    nearestSum += nearest;
  }
  assert.ok(
    nearestSum / world.items.length < 1.15,
    "logos should settle in a close pile without wide invisible gaps",
  );
});
test("fast throws and spring drags cannot escape through a wall or rounded corner", () => {
  const world = createWorld(Matter);
  const target = world.items[0];
  for (const direction of [
    [100, -100],
    [100, 100],
    [-100, 100],
    [-100, -100],
  ]) {
    Matter.Body.setVelocity(target.body, { x: direction[0], y: direction[1] });
    for (let step = 0; step < 240; step++) {
      world.update();
      assertContained(world);
    }
  }
  const constraint = world.grab(target, target.body.position);
  for (const point of [
    { x: -800, y: -800 },
    { x: 1000, y: 1000 },
    { x: -800, y: 1000 },
    { x: 1000, y: -800 },
  ]) {
    constraint.pointA = world.safePoint(point, target.radius);
    for (let step = 0; step < 120; step++) {
      world.update();
      assertContained(world);
    }
  }
  world.release(constraint);
});
test("drag release retains momentum rather than snapping back", () => {
  const world = createWorld(Matter),
    item = world.items[0];
  const constraint = world.grab(item, item.body.position);
  for (let step = 0; step < 60; step++) {
    constraint.pointA = world.safePoint(
      { x: 100 + step * 2, y: 100 + step * 3 },
      item.radius,
    );
    world.update();
  }
  const velocity = { ...item.body.velocity };
  world.release(constraint);
  assert.deepEqual(item.body.velocity, velocity);
  assert.ok(
    Math.hypot(velocity.x, velocity.y) > 0.5,
    "drag should generate momentum",
  );
});
