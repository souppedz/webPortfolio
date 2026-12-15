(() => {
  const pieces = document.querySelectorAll(".signpost__piece");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const roadside = document.querySelector(".projects-intro__fence");
  if (roadside) {
    let visible = false, frame = 0, lastY, lastTime, boost = 0;
    let passes = [];
    const maxBoost = 3; // Added to the 1x cruising speed.
    let approach = 0;
    function approachSpeed() {
      // The fence occupies the bottom four of thirteen pitch units of the tree layer.
      const {bottom, height} = roadside.getBoundingClientRect();
      const fenceHeight = height * 4 / 13;
      const seen = Math.min(innerHeight, bottom) - Math.max(0, bottom - fenceHeight);
      const fraction = seen / Math.min(innerHeight, fenceHeight);
      const x = Math.min(1, Math.max(0, (1 - fraction) / 0.55));
      return maxBoost * x * x * (3 - 2 * x);
    }
    function update(now) {
      const dt = Math.max(1, now - lastTime);
      const speed = Math.min(maxBoost, 3 * Math.abs(scrollY - lastY) / dt);
      const target = approachSpeed();
      approach += (target - approach) * (1 - Math.exp(-dt / 580));
      if (Math.abs(approach - target) < 0.005) approach = target;
      lastTime = now;
      lastY = scrollY;
      boost += (speed - boost) * (1 - Math.exp(-dt / (speed > boost ? 32 : 480)));
      if (boost < 0.005 && !speed) boost = 0;
      for (const pass of passes) {
        if (pass.playState === "finished") continue;
        const extra = pass.animationName === "fence-pass" ? Math.max(approach, boost) : boost * 0.12;
        pass.updatePlaybackRate(1 + extra);
      }
      frame = boost || approach !== target ? requestAnimationFrame(update) : 0;
    }
    function onScroll() {
      if (!frame) {
        lastTime = performance.now() - 16;
        frame = requestAnimationFrame(update);
      }
    }
    function syncRoadside() {
      cancelAnimationFrame(frame);
      frame = boost = 0;
      lastY = scrollY;
      window.removeEventListener("scroll", onScroll);
      passes = roadside.getAnimations({subtree: true});
      const running = visible && !reducedMotion.matches;
      approach = running ? maxBoost : 0;
      for (const pass of passes) {
        if (pass.playState === "finished") continue;
        pass.updatePlaybackRate(pass.animationName === "fence-pass" ? 1 + approach : 1);
        if (running && pass.animationName === "tree-pass") pass.currentTime = 0;
        if (running) pass.play();
        else pass.pause();
      }
      if (running) {
        window.addEventListener("scroll", onScroll, {passive: true});
        onScroll();
      }
    }
    new IntersectionObserver(([entry]) => {
      const inView = entry.intersectionRatio >= 0.25;
      if (inView === visible && passes.length) return;
      visible = inView;
      syncRoadside();
    }, {threshold: [0, 0.25]}).observe(roadside);
    reducedMotion.addEventListener("change", syncRoadside);
  }
  const animations = new Map();
  const directions = new Map();
  pieces.forEach((button) => {
    const graphic = button.querySelector(".signpost__graphic");
    button.addEventListener("click", () => {
      const current = getComputedStyle(graphic).transform;
      animations.get(button)?.cancel();
      if (reducedMotion.matches) return;
      let frames, duration;
      if (button.dataset.motion === "spin") {
        const matrix =
          current === "none" ? null : new DOMMatrixReadOnly(current);
        const angle = matrix
          ? (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI
          : 0;
        // Start at the visible angle so another click never jumps back to zero.
        graphic.style.transform = `rotate(${angle}deg)`;
        frames = [
          { transform: `rotate(${angle}deg)`, offset: 0 },
          { transform: "rotate(373deg)", offset: 0.86 },
          { transform: "rotate(360deg)", offset: 1 },
        ];
        duration = 900;
      } else {
        const [x, y] = button.dataset.axis.split(",").map(Number);
        const direction =
          directions.get(button) ??
          (button.classList.contains("signpost__piece--branding") ? -1 : 1);
        directions.set(button, -direction);
        const transform = (angle) =>
          `perspective(700px) rotate3d(${x}, ${y}, 0, ${angle * direction}deg)`;
        frames = [
          { transform: current === "none" ? transform(0) : current, offset: 0 },
          { transform: transform(32), offset: 0.16 },
          { transform: transform(-21), offset: 0.35 },
          { transform: transform(12), offset: 0.54 },
          { transform: transform(-6), offset: 0.72 },
          { transform: transform(2.5), offset: 0.87 },
          { transform: transform(0), offset: 1 },
        ];
        duration = 1500;
      }
      const animation = graphic.animate(frames, {
        duration,
        easing: "ease-in-out",
        fill: "forwards",
      });
      animations.set(button, animation);
      button.dataset.animating = "true";
      animation.onfinish = () => {
        if (animations.get(button) !== animation) return;
        graphic.style.transform =
          button.dataset.motion === "spin"
            ? frames[frames.length - 1].transform
            : "none";
        animation.cancel();
        animations.delete(button);
        delete button.dataset.animating;
      };
    });
  });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    animations.forEach((animation, button) => {
      animation.cancel();
      button.querySelector(".signpost__graphic").style.transform = "none";
      delete button.dataset.animating;
    });
    animations.clear();
  });
})();
