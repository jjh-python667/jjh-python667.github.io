# Changelog

## 2026-12-02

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
