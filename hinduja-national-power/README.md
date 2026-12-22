# Hinduja National Power — website concept

Static four-page site: `index.html`, `project.html`, `investors.html`, `contact.html`.
No build step. Serve the folder with any static server (for example `python3 -m http.server`).

- `css/main.css`: the whole design system and page styles
- `js/main.js`: motion and interaction (page modules picked by `<body data-page>`)
- `js/vendor/`: GSAP 3.15 + ScrollTrigger and Lenis, bundled locally (no CDN)
- Fonts: Big Shoulders Display, Newsreader, Hanken Grotesk and IBM Plex Mono, via Google Fonts

## Motion
Two modes. **Full** is the complete experience. **Calm** is chosen automatically when the
device asks for reduced motion (Windows: Settings > Accessibility > Visual effects >
Animation effects off; macOS: Accessibility > Display > Reduce motion). Calm still plays
reveals, counters, the menu and page transitions, but drops smooth-scroll, parallax, the
pinned sideways story, cursor effects and endless loops.
Visitors can switch with the "Motion" toggle in the menu and footer, or add `?motion=full`
or `?motion=calm` to the address. The browser console logs the active mode on load.
If the bundled libraries in `js/vendor/` are missing, the site loads the same versions from jsDelivr.

## Content to confirm before launch
The live site could not be read while this was built, so these need checking against company records:
- Unit 1 and Unit 2 commissioning years (timeline, marked with a dotted underline)
- Registered office address and investor-relations email (marked "To be confirmed")
- Investor document titles and PDF links (all `href="#"` placeholders)
- Environmental and CSR descriptions: written as general commitments, not measured figures
- The contact form has no backend yet; it validates and shows a success state only
- Photography: the current photos are free-licensed stand-ins (credited in the footer). Replace them with HNPCL's own photos using the shot list below

## Photo shot list
Each spot has a fixed name. Send a photo for each name (landscape, at least 2000 px wide unless noted);
it is graded, resized to 1600 and 900 px WebP and saved as `assets/img/<name>-1600.webp` and `-900.webp`.

| Name | Where it appears | Ideal subject |
|---|---|---|
| plant-dusk | Home hero; office card on Contact | The whole plant at dusk or night, chimney lit |
| plant-rajpura | Project hero | Wide view of the plant from the coast |
| heritage | Home, Hinduja Group section | People at work: control room or site leadership |
| ship-harbour | Home stage 1; plant explorer "intake" | Coal vessel at berth / unloading |
| plant-raikheda | Home stage 2; explorer "coal yard" | Coal stockyard or conveyors |
| plant-barh | Home stage 3; explorer "boilers" | Boiler house and chimney |
| turbine-hall | Home stage 4; explorer "turbines" | Turbine hall floor |
| pylons | Home stage 5 | Transmission lines leaving the switchyard |
| coast-sunrise | Home photo band; Contact background | The coast at Palavalasa |
| community | Home commitments preview | CSR: health camp, school or village programme |
| control-room, transformers, pumps, substation | Plant explorer | The named equipment |
| gallery-1 … gallery-5 | Project "Inside the station" gallery | Five plant interiors and details |
| port-vizag | Investors photo band | Aerial or wide plant/port view |
| coast-rocks | Project environment section | Shoreline, green belt or sea-water intake |
