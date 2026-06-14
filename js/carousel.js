(function () {
  const carouselImages = [
    "../assets/carousel/1.jpg",
    "../assets/carousel/2.png",
    "../assets/carousel/3.png",
    "../assets/carousel/4.png"
  ];

  const root = document.getElementById('carousel');
  if (!root) return;

  let order = [0, 1, 2, 3];

  // Per-position styling (front -> back)
  const positionStyles = [
    { scale: 1,    rotate: 0,  x: 0,  y: 0,   z: 4 },
    { scale: 0.9,  rotate: 2,  x: 32, y: -12, z: 3 },
    { scale: 0.85, rotate: 4,  x: 48, y: 0,   z: 2 },
    { scale: 0.8,  rotate: 7,  x: 62, y: 12,  z: 1 },
  ];

  // Build card elements once
  const cards = carouselImages.map((src, i) => {
    const card = document.createElement('div');
    card.className = 'carousel__card';
    card.style.backgroundImage = `url("${src}")`;

    let startX = 0, startY = 0, currentX = 0, currentY = 0;
    let dragging = false;
    let pointerId = null;

    function setTransform(x, y, rotate, scale, withTransition) {
      card.style.transition = withTransition
        ? 'transform 0.35s cubic-bezier(.2,.8,.2,1), opacity 0.35s ease'
        : 'none';
      card.style.transform =
        `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;
    }

    function onPointerDown(e) {
      // Only the front card is draggable
      if (card.dataset.pos !== '0') return;
      dragging = true;
      pointerId = e.pointerId;
      card.setPointerCapture(pointerId);
      startX = e.clientX;
      startY = e.clientY;
      card.style.cursor = 'grabbing';
      card.style.transition = 'none';
    }

    function onPointerMove(e) {
      if (!dragging) return;
      currentX = e.clientX - startX;
      currentY = e.clientY - startY;

      const base = positionStyles[0];
      const rotate = base.rotate + currentX * 0.05;
      setTransform(currentX, currentY, rotate, base.scale, false);
    }

    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      card.style.cursor = 'grab';

      const threshold = 100; // px swipe distance to trigger a cycle

      if (Math.abs(currentX) > threshold) {
        // Animate the card flying off, then cycle the stack
        const flyX = currentX > 0 ? 600 : -600;
        card.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
        card.style.transform =
          `translate(${flyX}px, ${currentY + 50}px) rotate(${currentX * 0.1}deg) scale(0.5)`;
        card.style.opacity = '0';

        setTimeout(() => {
          cycle();
        }, 200);
      } else {
        // Snap back to place
        setTransform(0, 0, positionStyles[0].rotate, positionStyles[0].scale, true);
      }

      currentX = 0;
      currentY = 0;
    }

    // Click without drag also cycles (desktop convenience)
    let pressTime = 0;
    card.addEventListener('pointerdown', (e) => {
      pressTime = Date.now();
      onPointerDown(e);
    });
    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerup', (e) => {
      const heldShort = Date.now() - pressTime < 200;
      const movedLittle = Math.abs(currentX) < 5 && Math.abs(currentY) < 5;
      onPointerUp();
      if (heldShort && movedLittle && card.dataset.pos === '0') {
        cycle();
      }
    });
    card.addEventListener('pointercancel', onPointerUp);

    card._applyPosition = function (posIndex, animate) {
      card.dataset.pos = String(posIndex);
      const style = positionStyles[posIndex];
      card.style.zIndex = style.z;
      card.style.opacity = '1';
      card.style.cursor = posIndex === 0 ? 'grab' : 'default';
      card.style.pointerEvents = posIndex === 0 ? 'auto' : 'none';
      setTransform(style.x, style.y, style.rotate, style.scale, animate);
    };

    root.appendChild(card);
    return card;
  });

  function render(animate) {
    order.forEach((cardIndex, posIndex) => {
      cards[cardIndex]._applyPosition(posIndex, animate);
    });
  }

  function cycle() {
    order = [order[1], order[2], order[3], order[0]];
    // Reset the now-back card's inline transform before re-showing it
    const backCard = cards[order[3]];
    backCard.style.transition = 'none';
    backCard.style.opacity = '0';
    backCard.style.transform =
      `translate(0px, 50px) rotate(0deg) scale(0.5)`;

    requestAnimationFrame(() => {
      render(true);
    });
  }

  // Initial layout (no animation)
  render(false);
})();
