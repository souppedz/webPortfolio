(function () {
  const heroImages = [
    "star-yellow.png",   // small yellow origami star
    "orchid.png",        // pink orchid
    "star-red.png",      // small red origami star
    "star-denim.png",    // denim star
    "heart-eyes.png",    // red heart patch
    "star-blue.png",     // blue origami star
  ];

  if (heroImages.length === 0) return;


  const spots = [
    { top: 30,  left: 800,  width: 70,  height: 70,  rotate: 12  }, // yellow star, top
    { top: 10,  left: 940,  width: 300, height: 280, rotate: 0   }, // orchid, top right
    { top: 230, left: 60,   width: 90,  height: 90,  rotate: -10 }, // red star, left
    { top: 480, left: 40,   width: 170, height: 170, rotate: -8  }, // denim star, bottom left
    { top: 460, left: 1080, width: 160, height: 145, rotate: 6   }, // heart patch, bottom right
    { top: 470, left: 280,  width: 110, height: 110, rotate: -15 }, // blue star, bottom middle-left
  ];

  const decor = document.getElementById('heroDecor');
  if (!decor) return;

  heroImages.forEach((filename, i) => {
    const spot = spots[i];
    if (!spot) return;

    const img = document.createElement('img');
    img.src = `assets/hero/${filename}`;
    img.alt = '';
    img.className = 'hero__floating-photo hero__floating-photo--sticker';

    img.style.top = spot.top + 'px';
    img.style.left = spot.left + 'px';
    img.style.width = spot.width + 'px';
    img.style.height = spot.height + 'px';
    img.style.setProperty('--rotate', spot.rotate + 'deg');
    img.style.zIndex = '3';
    img.style.animationDelay = (i * 0.12) + 's';

    decor.appendChild(img);
  });
})();