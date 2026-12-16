# Souhail Bourassi — portfolio

A static portfolio with a Three.js studio and eight interactive service previews. Serve the folder over HTTP so the browser can load the local JavaScript modules.

## Run locally

From this directory, run `python -m http.server 8000 --bind 127.0.0.1` and visit [the portfolio](http://127.0.0.1:8000/). VS Code Live Server works too. No build or npm installation is required. Deploy the directory to any static host that serves JavaScript modules.

## Editing

- **index.html** contains the profile, service previews, experience, certificates, reviews and original Getform contact form.
- **assets/js/studio.js** builds the laptop and its reversible camera move in Three.js 0.180.0. The camera starts at the current pointer angle and aligns with the display as it moves closer. The wallpaper stays in view while the live desktop appears.
- **assets/js/objects.js** shares an offscreen renderer between the service keypad, chat bubbles and contact envelope. **assets/js/geometry.js** contains shared mesh and texture helpers. Static renders live in **assets/imgs/studio/**.
- **assets/js/site.js** keeps the sticky header in sync with the visible section and controls the mobile menu, local time, dialogs and review stack. Click the laptop, its services prompt or Explore my work to open the desktop. Select a dock icon, use the arrows or swipe to switch demos. Escape reverses the camera move. The service list and keypad open previews directly.
- **assets/css/site.css** holds the palette, fonts, page sections and app illustrations. **assets/css/studio.css** styles the hero and navigation. **assets/css/workspace.css** styles the desktop, objects and interactive sections.
- **assets/js/content.js** watches for headings, stats, work history, service descriptions, reviews, logos and contact fields entering the viewport. **assets/css/motion.css** defines their entrances and the scroll timelines for the progress line, services, toolkit, review deck and footer. The laptop hinge and section sculptures follow scroll position in **studio.js** and **objects.js**.
- **assets/imgs/hero/souhail-1800.webp** is the laptop wallpaper. The greeting and dock sit on a separate layer. **assets/imgs/hero/studio.webp** is a still render of the scene, displayed during startup or when WebGL is unavailable. **share.jpg** is the social preview.
- **souhail-banner-1584x396.png** and **souhail-banner.png** (3168 × 792) are standalone 4:1 profile covers. Edit **linkedin-cover.html** and capture it at 1584 × 396 with 1× or 2× pixel density to update the exports. The left margin leaves room for a profile photo.
- **assets/fonts** contains local Inter Tight and JetBrains Mono fonts and licenses. **assets/vendor** contains the local Three.js ES modules and MIT license.

Reduced motion skips the opening animation, scroll choreography, pointer tilt and camera transition. Browsers without scroll timelines display the finished layouts. The portfolio sections are readable without WebGL.
