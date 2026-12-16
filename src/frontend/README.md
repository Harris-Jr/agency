# Frontend (website)

Everything visitors see. Pages live in `src/app/(frontend)` (Next.js needs routes there) and are built from these parts:

- `components/blocks/`: one component per CMS section (hero, services, FAQ, contact…).
- `components/`: header, footer, contact form, page motion (GSAP + Lenis) and the WebGL hero background.
- `lib/data.ts`: reads content from the CMS.
- `styles/site.css`: all styles. Colours come from CSS variables set by Site settings → Colours.
