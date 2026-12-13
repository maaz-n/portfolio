# Maaz N. Portfolio

Personal portfolio of Maaz N. (AI Systems & Full-Stack Engineer), converted
from the approved design mockup into a real Next.js project. Pitch-black
minimalist single column, dashed guide lines, green dither shader, and
handwritten margin annotations.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build, must pass before deploying
npm start       # serve the production build
```

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- `motion` (imported from `motion/react`) and `gsap` (+ ScrollTrigger),
  used deliberately for learning, each with a clear job (see below)
- `@tabler/icons-react` for icons
- `next/font` for Plus Jakarta Sans, Instrument Serif, Delicious Handrawn
- No shadcn, no other UI/animation libraries. Static rendering; client
  components only where interactive.

## Project structure

```
app/
  layout.tsx        fonts + metadata (title, description, OG/Twitter)
  page.tsx          page composition, section order, load stagger delays
  globals.css       design tokens + tuned component CSS from the mockup
  icon.svg          favicon
  sitemap.ts        sitemap.xml
  robots.ts         robots.txt
components/
  Bio.tsx           shader, avatar, name, cycling chip, currently pill, buttons
  Shader.tsx        hand-written canvas dither shader
  Experience.tsx    spec rows + handwritten annotations (arrow SVGs)
  ShippingRhythm.tsx real GitHub contribution graph (server fetch, ISR)
  Projects.tsx      List/Grid toggle, cursor hover preview, tech chips
  Motion.tsx        Motion load blur stagger (Reveal) + button micro-interactions
  ScrollFx.tsx      GSAP ScrollTrigger section lines + annotation arrows
  Footer.tsx        signature draw-in
lib/
  data.ts           ALL content: links, projects, experience, tools, TODOs
public/images/      project logos and screenshots extracted from the mockup
```

## Learning notes: Motion vs GSAP vs hand-written

**Motion** is declarative and React-idiomatic: you describe states
(`initial` / `animate` / `exit`) and it interpolates. It owns everything
driven by React state or mount:

- Cycling bio chip: `AnimatePresence` runs the old word's exit and the
  new word's enter when the key changes (`components/Bio.tsx`).
- Hover preview: `useMotionValue` tracks the cursor, `useSpring` smooths
  it with real spring physics (`components/Projects.tsx`).
- List/Grid toggle: the `layout` prop morphs the same cards between
  layouts instead of a hard swap.
- Load blur stagger: each block resolves from `blur(20px)` to sharp with
  a top-to-bottom delay (`components/Motion.tsx`). There is no cipher
  scramble anywhere; the blur stagger is the only entrance effect.
- Buttons: `whileHover` / `whileTap` micro-interactions.

**GSAP + ScrollTrigger** is imperative and timeline-based: you grab DOM
nodes and scrub animations against scroll position. It owns the
scroll-driven work Motion is awkward at (`components/ScrollFx.tsx`):

- Horizontal section lines drawing left to right, scrubbed to scroll.
- Annotation arrows wiping in once when Experience enters view
  (arrows only, the handwritten text stays static).

`gsap.context()` scopes the selectors and reverts everything on unmount,
which is the React-safe way to use GSAP.

**Hand-written** where no library helps:

- The green Bayer-dither shader is canvas pixel math with cursor ripple
  (`components/Shader.tsx`): pauses off-screen/tab-hidden, static frame
  under reduced motion, cursor stays the default arrow.
- The footer signature draw-in is CSS stroke animations; the component
  only flips a class when the footer scrolls into view.

Rule of thumb learned here: state-driven and mount animations suit
Motion; scroll-scrubbed and timeline animations suit GSAP; pixel math
stays hand-written.

## Shipping Rhythm data

Real GitHub contributions for `github.com/maaz-n`, fetched server-side
from `https://github-contributions-api.jogruber.de/v4/maaz-n?y=last`
with daily ISR revalidation (`components/ShippingRhythm.tsx`). If the
fetch fails, the section shows an honest fallback linking to GitHub.
It never renders fake or seeded data.

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. Import the repo in Vercel; framework preset Next.js, no extra config.
3. Add the custom domain in Vercel project settings, then update
   `SITE_URL` in `lib/data.ts` to match and redeploy.
4. Confirm `/resume.pdf` exists in `public/` before sharing the link.

## TODO before going live

- [ ] Domain: pick the final domain, set it in Vercel, and update
      `SITE_URL` in `lib/data.ts` (metadata, sitemap and robots use it).
- [ ] Optional: add an Open Graph image (`app/opengraph-image.png`)
      so shared links preview with a picture.
- [ ] Optional: confirm Appwrite and Xata in the Setup row in
      `lib/data.ts` (`tools`) — keep or cut based on current use.
