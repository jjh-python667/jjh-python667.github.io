# Craftsman 3D Monograph Portfolio — Open-Source Template Guide (`TEMPLATE.md`)

A zero-runtime-dependency, static-first personal portfolio featuring a **desktop-only procedural WebGL 3D pop-up monograph** (`Three.js r149` + `GSAP 3.15` vendored, **0 KB Three.js on mobile**), single-source JSON configuration, and automated QA gates.

---

## 1. Architecture at a Glance

```text
site/
├── data/
│   ├── portfolio.config.json   # Single source of truth: identity, theme tokens, chapters, navigation
│   ├── project-network.json    # 2D SVG (instant load) + optional 3D force graph relations
│   ├── platform-tree.json      # System & portfolio hierarchy tree
│   ├── growth.json             # Timeline milestones
│   └── updates.json            # Recent repository updates
├── partials/                   # Build-time shared header, footer, and searchable ⌘K palette
├── assets/
│   ├── css/                    # 5-layer token architecture (tokens → base → components → sections → archive-stage)
│   └── js/
│       ├── archive-entrance.js # Desktop 3D stage orchestrator, poster export, loupe, telemetry HUD
│       ├── book-core.js        # Scene graph, GPU depth-tested page turns, DRS, shadow freeze
│       ├── book-shaders.js     # SSS backlit paper, oblique gold foil, Tyndall beam, curl-noise dust
│       ├── book-papercraft.js  # 4-layer Bubujin, 3D standing glyphs, 429 stage, Ch3/4/5 origami, cinnabar seal
│       ├── book-physics.js     # Arched pages, 8-node Verlet ribbon, adaptive DPR guard
│       ├── book-interactions.js# Corner-curl drag math & pointer bindings
│       └── book-audio.js       # 0 KB Web Audio physics foley synthesizer (muted by default)
├── projects/                   # Deep-dive case study pages (including isolation-architecture.html)
└── index.html                  # Semantic home page + desktop 3D monograph dialog
```

---

## 2. 5-Minute Fork & Customization Quickstart

1. **Clone & install build-time CSS minifiers (Node `>= 20`)**:
   ```bash
   npm install
   ```
2. **Edit [`site/data/portfolio.config.json`](site/data/portfolio.config.json)**:
   - Update `site.name`, `site.brandMark`, `site.brandName`, `site.handle`, `site.baseUrl`, and `author`.
   - Customize `theme.light` / `theme.dark` accent colors and all 5 monograph `chapters`.
3. **Swap screenshots & brand imagery**:
   - Place optimized `.webp` screenshots in `site/assets/img/screenshots/` and update references in `site/index.html` and `site/projects/*.html`.
4. **Customize global palette tokens (optional)**:
   - Edit CSS custom properties in `site/assets/css/tokens.css` (`--accent`, `--paper`, `--ink`, `--z-*`).
5. **Build, verify, and publish**:
   ```bash
   npm run build            # Compile partials, JSON-LD, hashed assets -> dist/
   npm run qa               # Run automated schema, orphan asset, lock, and SEO checks
   npm run prepare:pages    # Sync dist/ -> docs/ with Brotli + Gzip precompression
   npm run preview          # Serve dist/ locally with Brotli/Gzip compression
   npm run patrol           # Run live link audit + Mobile Lighthouse check
   ```

> **Never hand-edit `docs/`**: always edit `site/` and regenerate `docs/` exclusively via `npm run prepare:pages`.

---

## 3. Interactive Monograph Controls & Keyboard Shortcuts

| Control / Key | Effect |
| --- | --- |
| **Drag Page Corner** | 1:1 physical corner-curl page turn with momentum commit & elastic snap-back |
| **Mouse Wheel / `←` / `→`** | Smooth diagonal corner-lead chapter turn (`1..5`) with spine recoil & dust wake |
| **`L` / Click Desk Lamp** | Cycle 3 studio lighting moods (`暖琥珀` / `月光青` / `烛火微澜`) |
| **`Z` / `放大镜`** | Toggle 2.5× spun-brass optical magnifier for close-up inspection |
| **`M` / `声效`** | Toggle 0 KB synthesized Web Audio foley (muted by default) |
| **`Shift+W` / `X-Ray`** | Sweep gold scanline into real-time WebGL wireframe + GPU telemetry HUD |
| **`活字立台` / `?for=Name`** | Sculpt any 1–8 character name into 3D standing origami glyphs + export 2400×1500 PNG poster |
| **`⌘K` / `Ctrl+K` / `?`** | Fuzzy search across all pages/actions & keyboard cheat sheet |
| **`Esc`** | Close active loupe / press bar / deep scene / monograph stage |

---

## 4. Built-In Quality & Compliance Guardrails

- **Mobile-first zero-WebGL budget**: `< 860 px` viewports and `prefers-reduced-motion: reduce` never load Three.js or WebGL shaders (keeping Mobile Lighthouse Performance `93–97+` and Accessibility `100`).
- **Automated `npm run qa` gate** (`scripts/qa.mjs`): checks clean build, zero orphan assets, JSON validity, zero forbidden legacy domains or ICP strings, JSON-LD + `⌘K` presence across all HTML pages, root-safe `/assets/` links in `404.html`, and locked 3D craft geometry constants.
- **Public redaction rule**: Any interactive architecture demo (such as `projects/isolation-architecture.html` and Chapter 2/3 3D mechanisms) must strictly use synthetic trace IDs (`demo-route-01`, `iso-synth-03`) and redacted mock data — never commit real credentials, private proxy endpoints, or real user accounts.
