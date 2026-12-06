# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: employers and recruiters (hiring managers, technical leads, talent partners) evaluating Nikola Limpet for a software engineering role. They arrive from a CV, LinkedIn, or GitHub link, usually on a laptop between other candidates, and need to answer fast: what has this person shipped, what stack and cloud skills do they have, what experience and credentials back it up, and how do I reach them.

## Product Purpose

A personal portfolio for Nikola Limpet, developer, founder, and team lead based in Cambodia. It proves real shipped work (four live products with real metrics), full-stack and cloud capability (AWS-certified), and leadership (founder of JoulHub, co-founder of CIMOC), then makes contact one step away. Success: a recruiter leaves knowing the shipped products, the stack, the AWS credentials, and has either emailed, messaged, or opened GitHub/LinkedIn.

## Positioning

A developer who takes products from idea to launch and runs them with real users in Cambodia: a property platform with 200+ sign-ups and 400+ rooms, an olympiad platform used across 15 countries, a three-campus school site, and a university alumni network. The portfolio itself is a crafted, animated piece of front-end engineering, which is part of the evidence.

## Operating Context

Visitors scan on desktop first and phones second. They click through to live project sites, GitHub, LinkedIn, Telegram, Credly certificates, and email. The contact form sends through the existing EmailJS service.

## Capabilities and Constraints

- Vite + React 18 single page; Node 22.12+; `corepack pnpm` scripts.
- Project facts, experience, certifications, and socials live in `src/data/index.js` and must stay factual.
- Contact uses the existing EmailJS integration; automated tests intercept it and never send.
- Playwright tests cover desktop/mobile, keyboard, reduced motion, and axe accessibility.
- Continuous animation must stay outside React state; preserve pause, reduced motion, hidden-tab, offscreen, and fallback behavior; dispose resources and listeners on unmount.

## Brand Commitments

- Name and mark: "nikola." wordmark and the N monogram in `src/components/Navigation.jsx`.
- Owner-pinned theme (December 2026): a night sky with stars and meteors, original tech-critter pets walking around the page, a full animation concept rooted in software development and cloud computing, with parallax scroll effects.
- Voice: plain, warm, confident, short sentences ("Thoughtful code. Meaningful products.").

## Evidence on Hand

- Real project screenshots: `public/projects/*.webp` (JoulHub, Smart Education, MLC International School, AUPP Alumni Connect).
- Real metrics, tech stacks, and URLs per project in `src/data/index.js`.
- Experience: JoulHub founder (2025–present), CIMOC co-founder (2024–present), AUPP React workshop facilitator (Feb 2025).
- Certifications with verification links: AWS Solutions Architect Associate, AWS Cloud Practitioner, Full Stack Open (Helsinki), Meta Front-End, CS50, Frontend Masters courses.
- Absent and not to be fabricated: testimonials, employer logos, client quotes, uptime or performance numbers, years-of-experience counts.

## Product Principles

1. Shipped work first: real products, real metrics, real links before anything decorative.
2. The craft is evidence: the animation proves front-end skill, so it must be smooth, accessible, and never block reading.
3. Fast answers for busy reviewers: skills, experience, credentials, and contact reachable in one or two moves.
4. Honest by default: every claim traceable to `src/data/index.js`.

## Accessibility & Inclusion

WCAG AA via axe in CI; full keyboard access; `prefers-reduced-motion` stops all continuous animation and parallax; a visible pause control for motion; content readable without WebGL or JavaScript-driven effects.
