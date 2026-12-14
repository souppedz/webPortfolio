(() => {
  const pieces = document.querySelectorAll(".signpost__piece");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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
