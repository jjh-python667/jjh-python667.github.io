# Changelog

## 2026-12-19

- Added release links for AI Finals Workbench v1.0.0, AIStudyPlugins v1.1.0 and tg-comic-dl v1.0.0 to the homepage and refreshed the curated GitHub snapshot.
- Added personal notes on preserving flashcard history during concurrent edits, testing early HTTP rejections on Windows and publishing four smaller projects.

## 2026-12-18

- Synced TRPG Chronicle (`tavern-chronicle`) release metadata across `site/data/milestones.json`, `site/data/growth.json`, `site/data/updates.json`, `site/data/site.json`, `site/data/project-network.json`, `site/data/platform-tree.json`, `site/projects/network.html`, and `README.md` to match the verified `v2.0.0` release (31 worlds, 2 AI flagship theaters, 315 tests, 300 simulations, 16 Edge regressions), eliminating stale `v2.4` / `234 tests` / 9-project counts.
- Added the missing `#theaters` (`两部 AI 旗舰剧场`) TOC entry, `section-display` heading rhythm, and `target="_blank" rel="noopener noreferrer"` on the external v2.0.0 release link in `site/projects/tavern-chronicle.html`.
- Hardened `scripts/qa.mjs` to enforce internal link/`#fragment` anchor integrity, duplicate-ID checks, `sitemap.xml` ↔ HTML parity, and bidirectional SHA-256 content parity between `dist/` and `docs/` (`--check-docs`).
- Added `.woff2`, `.ico`, and `.webmanifest` MIME types to `scripts/preview.mjs`, removed dead v1.1.0 `scripts/optimize-featured.{mjs,py}` scripts referencing deleted PNGs, hardened `.gitignore` (`patrol-out/` and key/cookie guards), upgraded `.github/workflows/site-patrol.yml` actions to Node 24-native `v7` with PR QA checks, and refreshed `.github/patrol/baseline.json` to match `docs/index.html`.

## 2026-12-16

- Updated the homepage card and `projects/tavern-chronicle.html` to present **TRPG Chronicle v2.0.0** with its two standalone AI flagship theaters (*The Thirteenth Lot* & *Daylight Drowns at Platform 4*) and verified release metrics (315 tests, 300 simulations, 16 Edge regressions, 276.94 kB entry bundle).

## 2026-12-15

- Added the **TRPG Chronicle (`projects/tavern-chronicle.html`)** case study, screenshots, beginner guide, multiplayer host-key-sharing overview, and core mechanics across the homepage `#works`, command palette, project network (18 nodes / 14 links), platform tree, and sitemap.

## 2026-12-05 — 2026-12-14

- Delivered the V5 non-heritage papercraft 3D archive book (90gsm page turn, 4-layer Bubujin filigree, 28-mansion armillary, isolation pavilion, 24-petal lotus caisson, pagoda sundial), guided five-volume butterfly story, 4-tier GPU pacing & software-WebGL auto-boot guard, mobile pocket-book fallback, `projects/isolation-architecture.html` interactive sandbox, single-source `site/data/portfolio.config.json` template (`templateVersion 2.0.0`), and the 7-gate `npm run qa` suite.

## 2026-12-02

- Added muted 429 fallback preview videos (`jjh-builds-replay-429.webm` and faststart H.264 `.mp4`, both well under 2 MB) inside a pure-CSS device frame on the homepage lead preview and case study, with hover/focus playback on desktop, viewport playback on touch/narrow viewports, poster pause under `prefers-reduced-motion`, and a build guard that fails non-zero if preview video assets are missing.
- Extended the case study's `platform-replay-cta` shimmer to the homepage primary CTA, standardized short transitions to 150–200ms with `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, and removed animation from command palette open/close.
- Added a three-step keyboard-accessible walkthrough ("输入 → 步骤 → 结果") exclusively to the second algorithm note ("429 之后，通道怎样重新参与选路", preserving `15 ÷ 30 = 0.5` and `0.15 × 0.5 = 0.075`) while keeping all five algorithm notes and pinned public source links intact.
- Upgraded Platform Folio (`/projects/platform-folio.html`) from CSS 3D cards to a real vendored MIT Three.js UMD (`three@0.149.0`, `site/assets/vendor/three-0.149.0.min.js`, provenance & license in `three-provenance.json` / `three-LICENSE`) 3D hardcover book: spine-hinged cover opening revealing visible page-edge thickness, curved content-bearing page-turn leaf with sweeping contact shadow (0.82s), warm directional spotlight & sparse stage-only dust, horizontal draggable pull-tab, and camera push-in to full-stage deep scenes (reverse on `Esc`), with Three.js skipped completely on mobile, reduced motion, or no-WebGL.
- Upgraded Project Network (`/projects/network.html`, using vendored `3d-force-graph@1.80.3` / `force-graph@1.52.1` without loading Three.js separately): permanent readable Chinese node labels for all 14 nodes, glowing JJH Builds central hub & neighbor highlighting, atmospheric dark stage with subtle grid/starlight, 1–2 slow directional particles along links, and one-shot force layout freezing all nodes on `onEngineStop` before damped slow auto-orbit (`dampingFactor: 0.065`, `autoRotateSpeed: 0.48`, clamped elevated 3/4 polar angle, `enablePan = false`, pause on interaction/focus and auto-resume).
- Added standalone Dynamic Platform Architecture Tree (`/projects/platform-tree.html`, backed by `site/data/platform-tree.json`, SVG + GSAP 3.15.1): root-down growth animation, root-to-node path illumination with sibling dimming and slow path light dots, expandable subtrees, genuine JJH Builds ownership hierarchy (7 real children + 5 verbatim platform judgment modules; zero unrelated/practice items attached to the platform), sibling portfolio group tree view, and full semantic nested HTML hierarchy list for reduced motion, narrow viewports, and keyboard access.
- Refined homepage and case study print typography, grouped homepage `#works` into Flagship Platform, Online Products, Local Tools, and Practice & Notes (keeping JJH Builds largest and filtering empty groups cleanly), added editorial section eyebrows and three-view entry bars to the case study, and synced `platform-tree.html` across the command palette, `sitemap.xml`, `growth.json`, and documentation.
- Updated `.brand-sub` to「AI 产品与工作流」, aligned homepage `#about` copy and footer closure, added the `v0.4.0` workspace screenshot to the homepage Personal Learning Agent card alongside its keyboard flow demo, and updated sitemap, command palette, growth log, and documentation.
- Kept long source excerpts inside the case study reading column on phones, aligned mobile search controls, and placed the replay preview and project screenshots beside their descriptions on tablets.
- Added a case study contents list with jump links to the replay, algorithms, themed documents, module examples, public source, and development log.
- Documented two routing and evidence decisions alongside the examples, and added scope notes to each algorithm example and development entry.
- Formatted secondary projects as compact rows on phones while retaining the keyboard-operated learning demo. Shortened filter, theme, and disclosure feedback, and added one subtle shimmer to the case study replay button. These effects respect reduced motion.
- Corrected the Deal Hunter recommendation proposal's status across the homepage, growth log, and project page.
- Fixed Lighthouse startup when running the patrol through npm on Windows.

## 2026-12-01

- Set **JJH Builds** as the lead project across the portfolio homepage, case study (`projects/jjh-builds-platform.html`), command palette, and bilingual `README.md` (`1.3.0`), matching the seven featured items on `#works`.
- Preserved the synthetic work replay entry, the five expandable algorithm notes with public source line links, and the portfolio-themed principles / data-architecture links (`?from=portfolio`), while adding a concise problem / approach / value summary, a runnable `platform-module-examples` section, and a dated public development log with verified PR links.
- Updated `site/data/growth.json` so both in-progress work and `2026-12-01` platform milestones align with `milestones.json` and link cleanly to internal project pages.
- Updated the Personal Learning Agent detail page screenshot to the public `v0.4.0` workspace capture (`pla-v040-workspace.png`) with matching version and demo-state notes, and added `projects/yujiang-deepseek.html` to `sitemap.xml` and the growth timeline so it is no longer an unindexed orphan page.
- Highlighted the zero-npm-dependency static build and `npm run patrol` / GitHub Actions link & accessibility patrol on the homepage `#about` and footer.

## 2026-11-11

- Bilingual README for the static GitHub Pages portfolio: what the site is, the sections that are actually on the homepage and in the sitemap, how to build and preview locally, and the repository layout.
- Vendored GSAP files in `site/assets/vendor/gsap/` are unchanged.
- GitHub Actions workflow `.github/workflows/site-patrol.yml`. It runs daily and on manual dispatch, checks the public portfolio and treats the Deal Hunter worker as optional, checks linked URLs, runs free Lighthouse performance and accessibility audits, and compares a SHA-256 of the homepage HTML with `.github/patrol/baseline.json`.
- `npm run patrol` for a local dry-run that does not open issues and does not call GitHub Models.
- Sample report `.github/patrol/sample.md`, produced by that dry-run against the live URLs.
- `.gitignore` now ignores local patrol output, Lighthouse report files, and common OS junk.

Page design, page copy, and GitHub Pages settings are unchanged.

## 2026-11-10

- Deal Hunter project card, project page, local screenshots, and public source link, as already described in the README shipped with that update.
- Portfolio notes for the Pygame practice fixes that were already published with that update.
