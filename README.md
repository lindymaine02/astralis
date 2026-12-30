# ASTRALIS — Interactive Knowledge Universe

A cosmic, offline-first interactive knowledge exploration and lecture platform built with **React 19**, **TypeScript**, **Vite**, **HTML5 Canvas2D (4-tier LOD + spatial grid culling)**, and **PDF.js**.

## Core Capabilities

- **Interactive Knowledge Universe Canvas**:
  - 6 subject galaxies (*Physics & Cosmology*, *Artificial Intelligence*, *Neuroscience & Biology*, *Mathematics & Logic*, *Materials & Energy*, *Civilization & Systems*) expanding into Solar Systems, Planets, Moons, and Landmark Stars.
  - 4-layer camera + pointer parallax starfield, atmospheric nebula dust clouds, counter-rotating galaxy rings, traveling photon pulses along cross-galaxy filaments, selection ripple waves, and rare distant shooting stars (all respecting `prefers-reduced-motion` and the Ambient Motion toggle).
  - Spatial hash grid culling and 4-tier Level-of-Detail (`MACRO` → `SECTOR` → `SYSTEM` → `DEEP`) sustaining 60+ FPS across 3,000+ nodes.
  - Hierarchical numbered learning order (`#1`, `#1.1`, `#1.2`, `#2`…) directly on canvas nodes with directional sequence paths and ordered subtopic lists in the inspector.
- **Extensive Multimedia Flowchart Lecture Studio**:
  - Interactive 7-stage branching SVG flowchart (`Origin` → `Structure` → `Decision` → `Branch A` / `Branch B` → `Risks` → `Adaptive Feedback Loop`) pinned alongside the lecture reader.
  - Deep multi-paragraph prose, sub-section breakdowns, expandable cosmic technical figures (lightbox), terminology glossary cards, mastery progress persistence (`localStorage`), inline YouTube No-Cookie video embeds, and curated YouTube lecture links.
- **Simplified Auto-Correlated Topic Expansion**:
  - Add new topics with automatic galaxy classification, celestial tier inference, cross-galaxy correlation discovery, live placement preview, birth shockwave animations, and strict deduplication.
- **Standalone Categorized PDF Research Studio**:
  - Lazy-loaded client-side PDF extractor (`pdfjs-dist`) with automatic or custom categorization, local categorized library, extracted page excerpts, 7-stage flowchart lecture synthesis, and 1-click promotion into the Knowledge Universe.

## Development & Production Build

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run typecheck  # strict TypeScript check
npm run build      # production bundle in dist/
npm run preview    # preview production build locally
```

## Publishing / Deployment

`dist/` is a self-contained static bundle ready for zero-config deployment:

- **Vercel**: `npx vercel --prod` (Build command: `npm run build`, Output directory: `dist`)
- **Netlify**: `npx netlify deploy --prod --dir=dist`
- **Cloudflare Pages**: Build command `npm run build`, output directory `dist`
- **GitHub Pages / Any Static Host**: Serve the `dist/` directory directly.
