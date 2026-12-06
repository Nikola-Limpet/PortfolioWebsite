# Project guidance

Use `corepack pnpm dev`, `corepack pnpm build`, and `corepack pnpm test` for the Vite/React application. Node.js 22.12+ is required.

This is a night-sky studio portfolio. `src/App.jsx` composes semantic page sections. `src/data/index.js` owns factual project and experience records. `src/index.css` owns the responsive deep-indigo, starlight, amber, and meteor-teal design. `PRODUCT.md` and `.impeccable/surfaces/src-app-jsx.md` hold the audience and the direction contract.

`NightScene.jsx` creates the engine in `src/lib/nightsky.js`; critter behaviours live in `src/lib/critters.js`. Keep continuous animation outside React state, in that single requestAnimationFrame loop. Preserve pause, reduced motion, hidden-tab, offscreen throttling, touch-scroll, keyboard (the focus-only meteor button), and canvas-failure fallback behavior. `pause()` and `destroy()` must reset every transform they wrote, and unmount must remove all observers, listeners, and timers. Decorative depth sprites use `data-depth` / `data-drift` / `data-tilt` and stay `aria-hidden`.

Shipping art and its prompt provenance live in `public/world/`. Source plates live in `assets/plates/`. Keep real project images in `public/projects`. Keep project disclosures accessible by keyboard and usable on mobile.

Contact uses the existing EmailJS service. Intercept EmailJS requests in automated tests. `tests/portfolio.spec.js` covers desktop and mobile behavior and axe accessibility. Playwright starts its own server on port 4173. Set `PORTFOLIO_TEST_PORT` to use another port. See README.md for commands.
