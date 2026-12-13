# Maaz N. — Portfolio

My personal site: a single-column, pitch-black page with dashed guide
lines, a green dither shader up top, and handwritten notes in the margins.
Built with Next.js after converting the original design mockup into real
code.

Live content (links, projects, experience, tools) all lives in
`lib/data.ts` — that's the one file to edit when something changes.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
```

## What's in here

- `app/` — layout (fonts + SEO metadata), page composition, the big
  `globals.css` (design tokens and all component styles), sitemap/robots.
- `components/` — one file per section: `Bio` (with the canvas shader),
  `Experience`, `Projects` (list/grid toggle + cursor hover preview),
  `ShippingRhythm` (real GitHub contributions, fetched server-side with
  daily revalidation — if the fetch fails it falls back to a GitHub link
  rather than showing made-up numbers), `Footer`, `Topbar`, plus the
  effect helpers (`Motion`, `ScrollFx`, `Shader`, `ClickFx`, `SmoothScroll`).
  The `panelo-ui/` folder holds the chart/toggle primitives used by the
  contribution graph.
- `lib/data.ts` — all the words and links.
- `public/` — project logos/screenshots, cursor frames, click sound, and
  `resume.pdf` (the Resume button points here, so keep it updated).

## Animation, briefly

I split the work by feel rather than by library loyalty:

- **Motion** (`motion/react`) for state-driven stuff: the cycling word in
  the bio, the list/grid morph, button hover/tap, and the blur-in stagger
  when the page loads.
- **GSAP + ScrollTrigger** for scroll-scrubbed things: section lines
  drawing as you scroll, annotation arrows wiping in.
- **Hand-written** where a library didn't help: the Bayer-dither shader is
  plain canvas math (pauses off-screen, stills under reduced-motion), and
  the footer signature is CSS stroke animation.

Fonts are Plus Jakarta Sans, Instrument Serif, and Delicious Handrawn via
`next/font`. No component library on the site itself — the panelo-ui bits
are just there for the contribution chart.

## Deploying

Deployed on Vercel as a plain Next.js app, no extra config. If the domain
changes, update `SITE_URL` in `lib/data.ts` (metadata, sitemap and robots
all read from it) and redeploy.

## Before going live

- [ ] Final domain set in Vercel + `SITE_URL` updated to match
- [ ] Optional: add `app/opengraph-image.png` so shared links get a preview image
- [ ] Double-check the Setup row in `lib/data.ts` (Appwrite, Xata, etc.) still reflects what I actually use
