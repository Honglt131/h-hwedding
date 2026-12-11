# Clone tooling

Source: https://wpocean.com/html/tf/habibi/index.html (Habibi wedding template, `index.html` only).
Run `npm install` here once. The source HTML is kept in `.clone-src/` (git-ignored).

- `node gen.js` converts `.clone-src/index.html` into one component per section (`src/components/home`, `src/components/layout`). Hand edits to those files are overwritten.
- `./fetch-assets.sh public` downloads the page's CSS, JS, images and fonts to `public/assets/`, run from a folder holding `src/index.html`.
- `node compare.js <outDir> [--widths=1440,390]` screenshots source and clone (dev server on :3040) and prints height and pixel diff.
- `node interact.js` runs the same clicks on both (menu, search, mini cart, lightbox, RSVP form, colour switcher, mobile menu) and compares the resulting state.

How it fits together:
- Theme stylesheets are linked from `src/app/layout.tsx` in the theme's order, and stay under `/assets` so their relative `url()`s resolve.
- Theme JS runs unchanged. `ThemeScripts` loads it in order after hydration; `load`/`DOMContentLoaded` listeners registered late still run.
- `assets/js/script.js` is obfuscated on the demo. The readable file ships with the purchased template; drop it in to edit behaviour.
- Links to pages that are not cloned point at the source site (`routes.json` maps cloned pages to local routes).
- The RSVP form posts to `mail-contact.php`, which does not exist here.
