(() => {
  const root = document.getElementById("heroDecor");
  if (!root) return;
  const stickers = [
    ["star-yellow.png", 60, -2, 9, -12, "yellow-top"],
    ["orchid.webp", 67, -10, 40, 0, "orchid"],
    ["star-red.png", 2, 24, 8, -10, "red"],
    ["star-red.png", 36, 16, 10, 16, "red-top"],
    ["star-denim.webp", -7, 63, 31, -8, "denim"],
    ["heart-eyes.webp", 78, 60, 24, 9, "heart"],
    ["star-yellow.png", 8, 57, 8, 10, "yellow"],
  ];
  stickers.forEach(([file, left, top, width, rotation, name], i) => {
    const img = document.createElement("img");
    img.src = `assets/hero/${file}`;
    img.alt = "";
    img.className = `hero__floating-photo hero__floating-photo--${name}`;
    Object.assign(img.style, {
      left: `${left}%`,
      top: `${top}%`,
      width: `${width}%`,
      animationDelay: `${i * 0.07}s`,
    });
    img.style.setProperty("--rotate", `${rotation}deg`);
    root.appendChild(img);
  });
})();
