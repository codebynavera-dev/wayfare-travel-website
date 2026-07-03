# Wayfare — Travel & Tourism Studio

A production-quality, fully responsive marketing website for a fictional boutique
travel studio, built with **only HTML5, CSS3, and vanilla JavaScript** — no
frameworks, no build tools, no external dependencies. Open `index.html` and it runs.

![Wayfare hero preview](assets/images/dest-patagonia.svg)

---

## Overview

Wayfare designs small-group, resident-guided expeditions instead of mass-market
package tours. The site is a single-page marketing experience covering the full
customer journey — discovery, trust-building, browsing routes, comparing pricing,
and getting in touch — wrapped in a hand-built "cartography" design language:
a deep ink-navy and brass-gold palette, monospace coordinate labels, and an
animated route line standing in for the generic hero-gradient look.

## Features

**Design & UX**
- Custom SVG compass-mark logo and favicon, no external icon library
- Animated map-route hero with drifting dashed flight path and waypoints
- Glassmorphism sticky header (blurred, translucent on scroll)
- Full-screen mobile navigation with staggered link entrance animation
- Custom ring-and-dot cursor on fine-pointer (desktop) devices only
- Scroll progress bar, back-to-top button, and page loader
- Manual, dependency-free scroll-reveal animation system (`IntersectionObserver`)
- Animated statistic counters (integer and decimal-aware)
- Filterable journeys/portfolio grid (mountain / coast / desert / city)
- Touch-swipeable, autoplaying testimonial carousel with dot navigation
- Accessible single-open FAQ accordion
- Client-side validated contact form with inline errors and a simulated submit state
- Newsletter signup with its own validation and confirmation state
- Toast notification system for form feedback

**Engineering**
- Semantic HTML5 landmarks (`header`, `nav`, `main`, `section`, `footer`)
- BEM-flavored, cascade-safe CSS with a full design-token layer (`:root` custom properties)
- Fluid type scale and spacing via `clamp()` — no breakpoint-by-breakpoint font overrides
- Mobile-first responsive layout, tested from 320px up through ultra-wide desktop
- `prefers-reduced-motion` respected throughout (animations, smooth scroll, cursor)
- Visible focus states and full keyboard operability (skip link, accordion, nav, form)
- All imagery is inline-friendly, hand-authored SVG — zero raster assets, zero requests
- No console errors or warnings; no external CDN, font, or script dependencies

## Tech Stack

| Layer      | Choice                                   |
|------------|-------------------------------------------|
| Markup     | Semantic HTML5                             |
| Styling    | CSS3 (custom properties, Grid, Flexbox, `clamp()`) |
| Behavior   | Vanilla JavaScript (ES6+, IIFE module pattern) |
| Assets     | Hand-authored SVG illustrations & icons    |
| Fonts      | System font stacks (serif / sans / mono) — no web-font requests |
| Build tools | None required — static files only         |

## Folder Structure

```
wayfare/
├── index.html              # All page markup & sections
├── style.css                # Design tokens + full stylesheet
├── script.js                 # All interactive behavior (modular IIFEs)
├── favicon.svg               # Compass-mark favicon
├── README.md
├── LICENSE
├── .gitignore
└── assets/
    └── images/
        ├── dest-kyoto.svg
        ├── dest-sahara.svg
        ├── dest-faroe.svg
        ├── dest-patagonia.svg
        ├── dest-amalfi.svg
        └── dest-marrakech.svg
```

## Installation

No build step, no package manager, no server required.

```bash
git clone https://github.com/your-username/wayfare.git
cd wayfare
```

Then either:

- **Double-click `index.html`** to open it directly in your browser, or
- Serve it locally for the most accurate experience (recommended, so relative
  paths and `fetch`-style behavior match production):

  ```bash
  # Python 3
  python3 -m http.server 8000

  # or Node (if you have it)
  npx serve .
  ```

  Then visit `http://localhost:8000`.

## Sections

`Hero` · `About` · `Approach (Features)` · `Services` · `Journeys (Portfolio)` ·
`Statistics` · `Testimonials` · `Pricing` · `FAQ` · `Contact` · `Footer`

## Browser Support

Latest two versions of Chrome, Firefox, Safari, and Edge. The layout degrades
gracefully in older browsers (custom cursor, backdrop blur, and counters are
all progressively enhanced and never block core content).

## Screenshots

> Add your own screenshots here after cloning — for example:
>
> ```
> assets/images/screenshot-desktop.png
> assets/images/screenshot-mobile.png
> ```
>
> then embed them with `![Desktop view](assets/images/screenshot-desktop.png)`.

## Future Improvements

- Wire the contact and newsletter forms to a real backend or form service
- Add a dark/light theme toggle built on the existing token layer
- Localize copy and currency formatting for international travelers
- Add a booking calendar widget for scheduled departures
- Progressive Web App support (manifest + service worker) for offline browsing

## License

Released under the [MIT License](LICENSE) — free to use, modify, and build on.
