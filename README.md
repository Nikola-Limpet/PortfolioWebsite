# Nikola Limpet | Portfolio

A React portfolio set at a moonlit observatory. Scroll down to follow the 3D wizard on a broomstick from the observatory to the lake, or up to retrace the route. Move the mouse to steer. Watch the wand light up six landmarks along the way. Click or tap open scenery to aim a spell yourself, or use **Cast a spell** with the keyboard. Your spell makes the wizard spin on impact. A separate keyboard action launches a meteor, which also works as a fallback when WebGL is unavailable. Hold the mouse over a project as you scroll to change the angle and reflection of its preview.

Project facts, filters, credentials, and contact behavior come from `src/data/index.js`. Source Serif 4 and Outfit Variable are bundled locally under the SIL Open Font License (`public/licenses/`). No font or animation services are loaded.

`PRODUCT.md` records the audience and portfolio facts. `DESIGN.md` captures the visual system. The direction brief lives in `.impeccable/surfaces/`, with local comps and review captures under `.impeccable/`. The original painted city plates live in `assets/plates/`.

## Artwork and prompts

The three landscape paintings were made with built-in image generation and encoded as local WebP files. The library and lake use the observatory as their visual reference.

- [Moonlit observatory](public/world/observatory.webp) · [Generation prompt](public/world/observatory.webp.json)
- [Library](public/world/library.webp) · [Generation prompt](public/world/library.webp.json)
- [Lake and towers](public/world/lake.webp) · [Generation prompt](public/world/lake.webp.json)

The [wizard still](public/world/wizard.webp) is rendered from the live Three.js model. The [portrait texture](public/world/scholar.webp) uses an [original generated reference](public/world/scholar.webp.json) mapped onto the sculpted face.

## Develop

Requires Node.js 22.12+ and pnpm 10. If pnpm is not on PATH, use Corepack:

```sh
corepack pnpm install
corepack pnpm dev
corepack pnpm build
```

## Verify

```sh
corepack pnpm exec playwright install chromium
corepack pnpm test
corepack pnpm format:check
```

Tests cover desktop and mobile layouts, keyboard navigation, project filters and disclosures, project facts, contact validation and mocked delivery, the night-sky animation (it moves, pauses to identical frames, honors reduced motion), the full flight in both directions, renderer scaling, landmark spells, wand casting, meteor launches, canvas failure, local asset loading, and WCAG accessibility. EmailJS requests are intercepted; tests never send messages.

Playwright starts its own preview on port 4173. If that port is in use, set `PORTFOLIO_TEST_PORT=4181` before running the suite.

## How the night works

- `src/components/NightScene.jsx` creates the sky, painted layers, critters, viewport effects canvas, motion toggle and keyboard meteor button. It starts the engine and cleans it up on unmount.
- `src/components/Orbit.jsx` loads the Three.js renderer on demand. The local `public/world/wizard.webp` poster provides the initial frame and stays visible in still mode or when WebGL 2 is unavailable. The star canvas and project links work independently.
- `src/lib/wizard.js` poses and lights the model. `src/lib/scholar.js` shapes the face, hair and beard. `src/lib/rider.js` and `src/lib/broom.js` use the cross sections in `src/lib/sculpt.js` to build the riding costume and broom. `src/lib/wizardHat.js` shapes the folded brim, hooked crown and jeweled clasp. `src/components/Astrolabe.jsx` draws the rotating brass star chart. The night engine poses the model throughout the page. To refresh the poster, render the initial pose with `createWizard(canvas, await loadPortrait())` on a transparent 1200 × 1200 canvas at 1×, capture the canvas with transparency, and encode as WebP.
- `src/lib/rig.js` batches rigid parts by joint. The renderer switches to a lighter mesh at a distance and scales the drawing buffer in steps with the projected model size. `src/lib/cloak.js` animates the fabric on the GPU using the turn direction and scroll velocity.
- `src/lib/nightsky.js`: one `requestAnimationFrame` loop outside React state. It draws stars, meteors and their impact bursts, and drives hero and page-wide parallax. The canvases have a pixel budget for wide and high-density screens. The loop stops when the tab is hidden and draws at about 20 fps on a 60 Hz display while idle below the hero. Pausing restores the composed scene. Resuming eases the scroll offsets and rotation back in over 350 ms.
- `src/lib/wand.js` builds the wooden shaft, brass spiral, rings and crystal. The wrist moves during the 220 ms windup. The crystal position drives both the light on the model and the starting point of the spell.
- `src/components/FloatingCandles.jsx` positions the two layers of candles in the library. The sky engine controls parallax and CSS animates each flame.
- `src/lib/critters.js`: the corgi (distance-driven stride, walks between resting spots), firefly, cat (crouch, leap, land, walk back) and robot behaviours. They only write transforms.
- `src/lib/flight.js` guides the wizard around the star chart and down to the rack. `src/lib/journey.js` measures the project grid, artwork and form to route the rest of the flight. The engine refreshes those positions on resize, filtering and page height changes. Scrolling past a landmark in either direction triggers a spell with a cooldown to prevent repeats.
- `src/lib/stardust.js` draws the wand glow, trails and arcing spells. Three.js projects the tip of the wand and the broom bristles into the model canvas. The flight controller maps both to the page so the broom leaves its own wake while scrolling. Storing sparks in page coordinates lets the mouse leave a trail during scrolling even when the pointer stays still.
- `data-reveal` marks a stationary section anchor. The sky engine sets `--arrival` from 1 at entry to 0 at rest, and CSS animates descendants. Optional numeric values set the duration as a fraction of the viewport height. `data-delay` staggers the desktop project columns. The resting state applies when paused or if effects are unavailable.
- `src/components/Constellations.jsx`: the toolkit, drawn as star rings around their labels, with the AWS certification as a named star.

Reduced motion, the pause toggle, and a failed canvas all leave a composed still frame with every link and control working.

## Edit content and presentation

- `src/data/index.js`: project facts, technologies, experience, credentials, and social links.
- `src/App.jsx`: hero text, about, experience, contact, footer, and page composition.
- `src/components/Work.jsx`: project filters, linked project screenshots, and native details disclosures.
- `src/components/ProjectArt.jsx`: responsive project screenshots with descriptive alt text.
- `src/components/ContactForm.jsx`: the existing EmailJS integration.
- `src/index.css`: tokens, layer geometry, responsive layout, and still-mode rules.
- `public/world/`: shipping WebP art for the night world (plates, critters, wizard sprites).
- `public/projects/`: real project screenshots in 1280px and 600px WebP variants.
- `public/artwork/`, `public/refraction-poster.jpg`: earlier artwork, retained but unused.

Contact uses the existing EmailJS service/template and public client key. Tests verify request payloads and UI behavior with mocked responses; the account owner should verify real delivery. Maintain origin restrictions and abuse controls in EmailJS.
