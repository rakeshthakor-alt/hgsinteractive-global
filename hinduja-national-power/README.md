# Hinduja National Power — website concept

Static four-page site: `index.html`, `project.html`, `investors.html`, `contact.html`.
No build step. Serve the folder with any static server (for example `python3 -m http.server`).

- `css/main.css`: the whole design system and page styles
- `js/main.js`: motion and interaction (page modules picked by `<body data-page>`)
- `js/vendor/`: GSAP 3.15 + ScrollTrigger and Lenis, bundled locally (no CDN)
- Fonts: Big Shoulders Display, Newsreader, Hanken Grotesk and IBM Plex Mono, via Google Fonts

Reduced-motion users get the same content with no smooth scroll, pinning, custom cursor or loader.

## Content to confirm before launch
The live site could not be read while this was built, so these need checking against company records:
- Unit 1 and Unit 2 commissioning years (timeline, marked with a dotted underline)
- Registered office address and investor-relations email (marked "To be confirmed")
- Investor document titles and PDF links (all `href="#"` placeholders)
- Environmental and CSR descriptions: written as general commitments, not measured figures
- The contact form has no backend yet; it validates and shows a success state only
- Replace the illustrated scenes with real plant photography where available
