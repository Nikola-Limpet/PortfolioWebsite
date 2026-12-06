# Nikola Limpet | Portfolio

A React portfolio set on one painted night over a sleeping cloud city where software keeps working. Meteors are deploys, stars are nodes, and small wizard critters do the dev work along the ridge: a corgi courier carries a rune data cube to a server rack, a cat chases a firefly-bug, a robot fixes things. Clicking the sky launches a meteor that lands on the rack. Scroll drives depth: the hero's painted layers move at different rates, lean away from the mouse, and wizard sprites drift through every section.

Project facts, filters, credentials, and contact behavior come from `src/data/index.js`. Typography is Source Serif 4, bundled locally under the SIL Open Font License (`public/licenses/`). No font or animation services are loaded.

`PRODUCT.md` records the audience and portfolio facts. `DESIGN.md` captures the visual system. The direction brief lives in `.impeccable/surfaces/`, with local comps and review captures under `.impeccable/`. Each painted raster in `public/world/` has a companion file with its generation prompt. The source plates live in `assets/plates/`.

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

Tests cover desktop and mobile layouts, keyboard navigation, project filters and disclosures, project facts, contact validation and mocked delivery, the night-sky animation (it moves, pauses to identical frames, honors reduced motion), meteor launches, canvas failure, local asset loading, and WCAG accessibility. EmailJS requests are intercepted; tests never send messages.

Playwright starts its own preview on port 4173. If that port is in use, set `PORTFOLIO_TEST_PORT=4181` before running the suite.

## How the night works

- `src/components/NightScene.jsx`: the fixed sky (painted plate plus star canvas), the hero stage of painted layers and critters, the hero effects canvas for launched meteors, the motion toggle, and the keyboard meteor button. It creates the engine and cleans it up on unmount.
- `src/lib/nightsky.js`: one `requestAnimationFrame` loop outside React state. It draws stars, meteors and their impact bursts, and drives hero and page-wide parallax. The canvases have a pixel budget for wide and high-density screens. The loop stops when the tab is hidden and draws at about 20 fps on a 60 Hz display while idle below the hero. Pausing restores the composed scene. Resuming eases the scroll offsets and rotation back in over 350 ms.
- `src/lib/critters.js`: the corgi (distance-driven stride, walks between resting spots), firefly, cat (crouch, leap, land, walk back) and robot behaviours. They only write transforms.
- `src/hooks/useReveal.js`: windows light up and constellations draw as they enter the viewport. Content is visible by default, and still mode turns reveals off.
- `src/components/Constellations.jsx`: the toolkit, drawn as star rings around their labels, with the AWS certification as a named star.

Reduced motion, the pause toggle, and a failed canvas all leave a composed still frame with every link and control working.

## Edit content and presentation

- `src/data/index.js`: project facts, technologies, experience, credentials, and social links.
- `src/App.jsx`: hero text, about, experience, contact, footer, and page composition.
- `src/components/Work.jsx`: project filters, lit-window project entries, and native details disclosures.
- `src/components/ProjectArt.jsx`: responsive project screenshots with descriptive alt text.
- `src/components/ContactForm.jsx`: the existing EmailJS integration.
- `src/index.css`: tokens, layer geometry, responsive layout, and still-mode rules.
- `public/world/`: shipping WebP art for the night world (plates, critters, wizard sprites).
- `public/projects/`: real project screenshots in 1280px and 600px WebP variants.
- `public/artwork/`, `public/refraction-poster.jpg`: earlier artwork, retained but unused.

Contact uses the existing EmailJS service/template and public client key. Tests verify request payloads and UI behavior with mocked responses; the account owner should verify real delivery. Maintain origin restrictions and abuse controls in EmailJS.
