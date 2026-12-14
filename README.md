# Zahrah Nur Azizah — Portfolio

A buildless portfolio using HTML, CSS, and vanilla JavaScript. The layout follows the supplied MAIN_THIS_ONE reference, with the existing About content and photo carousel retained.

## Panduan pengembangan

Baca [AGENTS.md](AGENTS.md) sebagai acuan utama untuk aturan desain, struktur kode, penambahan proyek dan fitur, serta pengujian sebelum rilis.

## Run locally

Requires Python 3 and, for the convenience scripts, Node.js. No dependency installation or build is needed.

```bash
npm run dev
```

Open http://127.0.0.1:3000. Alternatively, serve the repository with any static HTTP server. The relative asset paths also work under a GitHub Pages repository subpath.

```bash
npm run check
```

## Page structure

- Striped hero with local decorative image assets and display fonts.
- Original About section and four-photo carousel, with a stacked mobile layout.
- Stamp-style tools and the original vector tin exported from MAIN_THIS_ONE, including its label and shadows. Logos use Matter.js with rounded cavity walls, rotation, momentum, and spring dragging. Arrow keys move focused logos; Enter tosses one. The simulation sleeps when settled, pauses offscreen, and respects reduced motion.
- Projects introduction with the original SVG signpost: click the triangle to spin it, or click the side signs for perspective swings.
- Blue Informatics project carousel with three paper-ticket shapes. Drag, swipe, or use the arrow buttons to browse Nimon’s Cooked, JuKi, and Sorting Coffee System. Photos and Learn more links open a shared project detail template.
- Cream vertical-stripe section with solid-color 8EH Radio ITB and SABI House folders. Both folders start open. SABI House slides over 8EH as you scroll, and each tab toggles its panel. Reduced motion keeps the folders in normal document flow.
- Navy and cream footer with a scroll-driven “Good ideas. SOUPPED up.” catchphrase, social links, and the sopikan wordmark.

## Preview content

Project detail pages use three scroll-driven folders and an optional photo carousel. Reflections currently use the placeholder SERUUU. The 8EH screenshot illustrates the website portion of the broader branding work. The SABI dashboard and workflow graphics are labelled concepts, pending final project imagery. Informatics descriptions and technology stacks are based on the supplied project repositories.

## Assets

Photography, screenshots, fonts, and decorative assets come from the existing repository. Local technology logos are sourced from [Devicon](https://github.com/devicons/devicon), via its jsDelivr distribution. Inter and Plus Jakarta Sans are loaded from Google Fonts, with system fallbacks.

Physics regression checks: `npm test`. Matter.js 0.20.0 is bundled locally with its MIT license in `assets/vendor/`.

## Project detail icons

Local logos come from [Devicon](https://github.com/devicons/devicon), [Simple Icons](https://github.com/simple-icons/simple-icons), [Google](https://www.gstatic.com/images/branding/product/2x/apps_script_48dp.png), [Logos](https://github.com/gilbarbara/logos) and [ThingsBoard](https://github.com/thingsboard/thingsboard/blob/master/ui-ngx/src/assets/logo_title_white.svg). Java represents Swing/AWT and JavaFX. ESP8266 uses the Espressif mark and TCS3200 uses an illustrated RGB sensor.
