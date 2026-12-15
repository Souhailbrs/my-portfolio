# Souhail Bourassi — portfolio

A static, single-page portfolio. It opens on a photographic hero and then dives into a laptop that walks through the eight services. There is no build step: serve the folder with any static server, such as VS Code Live Server or `npx http-server`.

## Files

- `index.html`: all content and markup.
- `assets/css/site.css`: the only stylesheet. The design tokens at the top under `:root` take their palette from the photo: panel navy-black, bone wall and brass.
- `assets/js/site.js`: handles the stage modes, the scroll, key and touch capture, the camera dive, case switching, the badge swing and the nav that tucks away on scroll.
- `assets/imgs/hero/`: the hero photo (`souhail-*.webp`), a matching background-free cutout (`souhail-cut-*.webp`) and the badge crop.

## Hero

The layers are listed from back to front:

1. **Photo:** fills the frame (`.scene` sizes it with container units, never cropping more than 15% off the top).
2. **`BOURASSI` wordmark:** passes behind the person.
3. **Cutout:** the same photo without its background, drawn in exactly the same position.
4. **Script, laptop, badge:** the handwritten line, the CSS laptop and the lanyard badge.

Because the photo and the cutout line up exactly, the head appears in front of the wordmark. To replace the photo, regenerate both images at the same size.

## Laptop dive and cases

The dive into the laptop starts in any of these ways:

- scroll, ↓, Page Down or Space at the top of the page;
- a swipe up on touch screens;
- clicking the laptop, the scroll hint or "See the 8 services".

The camera then zooms into the laptop screen and the case viewer opens. Each case has a punched ticket, a description and a live HTML preview of the service (an orders app, a cloud flow, a SharePoint hub, the Microsoft 365 admin center, Intune, a PowerShell runbook, Purview labels and a Daxium-Air form). Switching cases slides the old one out and the new one in from the side you are heading to; each preview then builds itself once and keeps a quiet loop.

- **Moving between cases:** scroll, the arrow keys, the round buttons or the progress bars.
- **Leaving:** scrolling past case 08 continues to the rest of the page, and scrolling back up to the top returns to the cases. "my studio", the SB logo and going back from case 01 all zoom out to the photo.
- **From the page below:** the "See it on screen" buttons in the services list open their case.

## Behaviour

- **Below the stage:** headings rise word by word, the stats count up, the certificate passes drop from a rail and swing on hover, the client logos ripple in, and a soft light follows the pointer on the dark sections. The script adds `html.fx` only when motion is allowed, so without JavaScript everything is visible at rest.
- **Reduced motion:** visitors who set `prefers-reduced-motion` get an instant switch instead of the zoom, and no animation.
- **Short phone screens:** the badge and laptop are hidden and the cases open with a fade.
- **Contact form:** still posts to the existing Getform endpoint.
