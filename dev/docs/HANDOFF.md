# Current handoff — v50.4.0 (2026-12-11)

- Reverted the extra inline SVG icon tiles introduced in v50.2.1; setup tabs use the earlier shared-symbol treatment again.
- Added distinct icons to the five paper-structure cards and matching icons to the MCQ / Short / Long section toggles.
- Build/cache version: `v50.4.0`.
- Verification: navigation/repository 15 checks; v50.1 patch 19/19; offline 27/27; mobile guards; onboarding 11/11; header styles; CSP 9/9; contrast 76/76. DOM-backed integration tests were not run because `jsdom` is not installed in this environment.

# Paper Press handoff — v47 (2026-12-02)

## v47 exercise assignment correction

The 16 non-Maths banks were filtered against their matching class/subject textbook TXT files from `Books in text form.zip`. An exercise tag is retained only when the normalized question wording occurs in that book text. Questions without a text match remain in the bank and retain topic tags; only their exercise tag was removed. Maths banks were left untouched.

- Non-Maths question records scanned: 37,829.
- Text-matched exercise assignments retained: 2,217.
- Unsupported exercise tags removed: 35,612.
- Audit: `dev/question-bank-reports/24-book-exercise-assignment-audit.csv`.
- Coverage: `dev/question-bank-reports/25-book-exercise-coverage.csv`.

**Important limitation:** TXT books are OCR-derived. The filter uses exact normalized wording against the entire book text, not a page-aware extraction of exercise sections. This avoids false inferred assignments but may remove valid exercise questions where OCR/text transcription differs. Use the audit to restore verified exceptions if discovered.

Build/cache version: v47.
# Paper Press handoff — v46 verification repair (2026-12-01)

Current project package: **v46**. The 20 manifest courses contain **46,219 questions** after restoring Class 9 Computer and removing six duplicate/near-identical stems. All 46,219 questions have valid topic/exercise assignments. The diagram list has 335/335 entries matched to question records with embedded figures.

## v46 corrective actions
- Restored the Class 9 Computer bank from the v44 archive after v45 accidentally replaced it with a placeholder (1,477 authored questions had been lost; restored 1,480).
- Embedded the restored Class 9 Computer JavaScript web-flow figure.
- Removed six repeated/near-identical questions and documented them in `dev/question-bank-reports/23-duplicate-stems-removed.csv`.
- Corrected three obvious chemistry-lab topic diagram mismatches; remaining figures are conceptual and have not all been teacher-verified.
- Build/cache version is v46.

## Current architecture
- `index.html`: shell, CSS and versioned bank-loader entry (currently `v50.4.0`; the loader tag carries `data-boot`, so there is no inline script).
- `bank-loader.js`: validates manifest entries, loads bank JSON in parallel (shared files are fetch-cached), converts question data, isolates a broken course entry, and injects `app.bundle.js`.
- `app.bundle.js`: generated ordered bundle of the 15 classic modules (adds `dev/src/app/app-state.js`, `dev/src/app/app-history.js`). Editable sources live in `dev/src/app/`; run `npm run build` after changing a module. Shared global state (`state`, `plan`, `built`, `sticky`, `overrides` in `dev/src/app/app-core.js`) is still used directly by the older modules.
- `banks/manifest.json`: registry; each course may reference a shared file using `bankCourseId` and optional `overrides`. This permits file reuse without copying question content. Picker classes and subject cards are manifest-driven.
- Bank question objects now have stable IDs (`q-…`). Runtime pins and local tags use IDs. `questionContent` exports/imports stable-ID keys; numeric keys are accepted as legacy and translated. Existing positional question tags in saved state are migrated at boot.
- `dev/src/app/app-runtime.js`: state restore sanitizes with `cleanCfg`, schemes with `cleanScheme`, preserves supported auxiliary state, snapshots storage before writes and rolls back localStorage on a write failure. Build-change autobackups are slimmed (logo excluded and payload capped/pruned).
- `doDoc()` labels and confirms the legacy HTML-as-`.doc` export; `.docx` is recommended.

## Build and tests
```sh
npm install
npm run build
npm test
node dev/tools/validate-banks.js
```
`npm test` first rebuilds the bundle, validates banks, and runs the regression suite. `jsdom`/`jszip` are required for boot, persistence and DOCX integration tests.

## Historical v40 additions (read this first)
- **Rule for adding a module:** create `dev/src/app/app-<name>.js` starting with `"use strict";`, then register it in the same dependency order in all three lists: `dev/tools/build-bundle.js`, `dev/tools/test-modules.js`, and `APP_SCRIPTS` in `bank-loader.js`. Run `npm run build` (rebuilds `app.bundle.js` and `precache.json`). New modules must read/write shared state only through `PPState` (`dev/src/app/app-state.js`); the older modules migrate to it file by file, running `npm test` after each.
- **Release checklist:** bump `APP_BUILD` in `dev/src/app/app-runtime.js` and every `?v=`/`data-boot` in index.html (tests check alignment), `npm run build`, `npm test`, `npm run docx:render` (or `docx:baselines` after an intentional layout change), `npm run e2e` in CI, then a manual Word + OnlyOffice check (LibreOffice is not Word).
- **CI** (`.github/workflows/ci.yml`): `test` (build, stale-bundle/precache diff, `npm test`), `docx-fidelity` (LibreOffice render vs `dev/tools/baselines/docx`), `e2e` (Playwright, screenshots as artifacts).
- **Offline:** fonts in `fonts/` and MathJax in `vendor/` are committed (regenerate with `npm run vendor`). `sw.js?v=<build>` precaches everything in `precache.json` into `pp-shell-<build>` / `pp-banks-<build>`; banks are stale-while-revalidate; old `pp-*` caches are deleted on activate.
- **Security:** CSP meta tag in index.html (`style-src 'unsafe-inline'` must stay: the paper is built from inline styles and MathJax injects styles; no inline script is allowed). Untrusted text goes through `esc()`; images through `safeImgSrc()`; fonts/enums through `cleanToken()`. Stored state, presets, schemes, history and backups are sanitised on load and restore (`dev/tools/test-security.js`).
- **Bank validation:** `dev/schemas/*.json` plus `dev/tools/bank-checks.js`. Errors name file, chapter and question id; warnings (e.g. options without Urdu) never fail the build.
- **New features:** optional MCQ answer key in preview/print/.docx (`state.answerKey`); paper history (`pp.history.v1`, max 20, ids only, in backups).
- **Accessibility:** colour tokens fixed to WCAG AA (`node dev/tools/contrast.js`); `dev/tools/test-a11y.js`; axe in `dev/e2e/a11y.spec.js`.

## Historical v40 verification status
- `npm ci && npm test` passes in a Node/jsdom environment, and the LibreOffice DOCX render matches the 17 committed baseline pages.
- **Not run anywhere yet:** the Playwright suites (`dev/e2e/`), the CI workflow on GitHub, real service-worker registration and offline boot, the CSP in a real browser (watch the console for violations), Word/OnlyOffice rendering, real devices. Expect small selector fixes on the first Playwright run.
- Formula glyphs in the DOCX fixture are placeholder boxes; real MathJax rendering needs a browser. `dev/tools/fixtures/Template.docx` is absent, so table widths are checked for consistency only.
- Contrast fixes changed some visible colours; eyeball light and dark themes.

## Still deferred (Phase 8)
- ES-module migration of the pure logic (planning, long-question engine, schemes) with a generated single-file bundle, and moving the shared globals behind a private store. Only the accessor layer (`PPState`) and its first user (`dev/src/app/app-history.js`) exist.

## Completed in v39
- Picker regression fixed (`classNo`/`subjectId`); `test-boot` caught it, so always run the full `npm test` with dependencies installed.
- Group filter (Pre-Medical, Pre-Engineering, ICS, FA) driven by `banks/manifest.json` `groups`. **FA membership (maths + computer) and the other group memberships are editable data; confirm them against the PECTAA scheme.**
- MathJax SRI (`sha384-KKWa9jJ1MZvssLeOoXG6FiOAZfAgmzsIIfw8BXwI9+kYm0lPCbC6yTQPBC00F1/L`, computed from the npm `mathjax@3.2.2` `es5/tex-svg.js`) with cdnjs → jsDelivr fallback. If a CDN ever serves a different build the script is refused and TeX source stays visible.
- Safety copy stored in IndexedDB (`autobackup`), localStorage fallback.
- Margin slider uses batched repaint (render batching via `requestAnimationFrame` already existed for other controls).

## Completed in v38
- Step 1 repo hygiene: head correction retained, C2PA metadata stripped, `.gitignore` expanded, obsolete Computer Science files removed, `node_modules` absent.
- Step 2 stale assertions updated for manifest courses and non-option Urdu paragraphs.
- Stable question IDs added across authored banks; positional local tags migrated; question-content export uses stable IDs.
- Restore validation/rollback and smaller build safety copies.
- Manifest-derived class/subject picker and validation. Shared-file aliases supported by loader.
- Twelve sequential module requests replaced with one ordered generated bundle; banks are fetched in parallel and cached. Invalid bank entries are isolated.
- MathJax CDN URL pinned to 3.2.2; CDN failure leaves TeX source and reports a warning.
- Legacy `.doc` clearly marked. Build/cache values aligned to v38.

## Verification status
- Bank validation in the historical v40 snapshot: **0 errors, 0 warnings; 616 questions**.
- Standalone regression suites: **20/20 passed** (header styles, onboarding, chapter grid, timing, language, sheets, module/bundle/shared-bank/isolation, template, upper Computer, rich text, long groups/engine, science banks, LaTeX, Maths, long table, content selection, selection UI, tutorial, stable IDs).
- Additional hygiene assertions: corrected head, Urdu font reference, CSS links, no stray body fragment, SVG metadata removal, version alignment, ignored/absent `node_modules`, obsolete bank files absent: **8/8 passed**.
- Full `npm test` (27 suites incl. `test-boot`, `test-parity`, `test-docx`, `test-persistence`, `test-groups`) passes with dependencies installed (`npm install`).
- Real-browser visual verification: not performed. Check the spotlight tour, drawer, mobile tab bar, dark mode, restore/rollback, DOCX in Word/OnlyOffice, and the paper-format dropdown.
- Offline verification: not performed. Google Fonts and MathJax are external; offline fallbacks should be checked. MathJax is version-pinned with SRI (see v39).

## Known deferred work
- Lazy-loading course banks: deliberately not done. All 20 banks are ~83 KB gzipped (the active one is 5–25 KB), cached after first visit, and MathJax (2 MB) already loads only when a paper contains math. Lazy loading would make course switching, presets, undo/redo and restore asynchronous for a small saving. Revisit if banks pass roughly 1 MB gzipped; the manifest would then need per-course summary metadata.
- Render-slot patching: edits are batched per animation frame, but each paint still rebuilds the sheet DOM. MathJax is skipped for roots without math, but edits can still rebuild and re-typeset math-bearing papers.
- Deeper global-state decoupling across the 12 modules remains future work.
- Groups are a picker filter only. Group-specific papers (different marks or scheme for the same subject per group) would need `bankCourseId` alias entries per group.

## Storage keys
Keep existing storage names: `pp.history.v1` (new in v40), `pp.state.v7`, `pp.presets.v7`, `pp.schemes.v7`, `pp.hiddenFactory.v1`, `pp.theme`, `pp.groups.v2`, `pp.pane`, `pp.bp`, `pp.autobackup`, `pp.build`, `pp.tutorial.v4`; logo is in IndexedDB (`paper-press` / `kv`).

## v42 topic/exercise inference pass (2026-12-01)

- Question-bank organization metadata was refreshed across 20 course banks.
- 238 exact duplicate question records were removed in total (65 initial cleanup + 173 global exact-stem pass); see reports `9-exact-duplicates-removed-rebuild.csv` and `19-global-exact-duplicates-removed.csv`.
- Topic tags: existing tags retained and clear lexical matches added. Common-sense classification added 7,770 lexical topic assignments and 6,625 nearest-neighbor assignments using same-chapter historical tagged question examples. Remaining fallback queue: 6,382 in `10-topic-unassigned-review.csv`. Audit logs: `topic-auto-classified.csv` and `topic-neighbor-classified.csv`.
- Exercise tags: non-Maths questions are attached to chapter exercise catalogs; numerical questions are routed to Numerical groups when the catalog has one. Maths exercise inference matched textbook section headings and OCR exercise text: 3,169 questions received inferred exercise tags. Remaining `Exercise mapping pending — review`: 5,225 questions. Audit logs: `maths-auto-exercise-classified.csv` and `maths-exercise-inferred.csv`.
- Maths exercise mapping is partly inferred from section heading/stem overlap, with matches and scores logged; assignments are not source-explicit and require spot checking. Review the 5,225 remaining questions in `11-maths-exercise-unassigned.csv`.
- 335 diagram-needed items are listed in `diagram-request-list-detailed.csv`, enriched with class/subject/chapter/topic. Topic unassigned is explicitly shown.
- Exact duplicate stems were removed across question types and courses; final duplicate checks are in reports `12` and `15`.
- Build/cache version is v42.
- Original question-bank PDF ZIP was not among the current upload; current banks were reorganized from the project archive. TXT books were OCR-derived and may contain damaged headings/formulas.

- `diagram-request-list.xlsx`: filterable spreadsheet version of the 335 diagram requests.

- Removed the two unreferenced legacy Class 9/10 Computer Science bank files; the manifest uses the current course banks.

- `REBUILD-SUMMARY.md`: rebuild scope, coverage, dedup and verification summary.

## Loading sequence (v50.6.0)

1. `index.html` loads `version.js`, the styles and `bank-loader.js`; the loader starts preloading `app.bundle.js` and, if a saved paper exists, speculatively requests that course's bank.
2. It fetches `banks/manifest.json` (about 27 KB; every course carries a small `summary` written by `npm run build`).
3. It loads only the **current course's bank** (saved paper, otherwise the first course), converts it, builds `PP_COURSES`/`PP_DATA` with **stubs** (`meta.loading = true`) for the other courses, and injects the bundle. The app is usable at this point (about 0.4 s on a fast connection, 0.4 MB downloaded).
4. After the bundle runs, the remaining banks load in the background (two at a time, same class first) and are handed to `PP_ATTACH(id, data)`, which upgrades each stub **in place**, recomputes `OFFICIAL`/`ALLCH` and repaints the course picker. When the last one arrives `PP_ALL_LOADED` is set and `pp-courses-loaded` is dispatched.
5. The service worker is registered only after step 4, so the offline copy never competes with course loading. Its install requests the same `?v=` URLs the page used, so the browser reuses what it just downloaded.

Rules for new code: never call `BOOKS[x]` data for a course that may still be loading without checking `ready(book)` (`B()` already returns a loaded course); a stub has `loading: true`, `hasQuestions: true`, the real `questionCount` and chapter numbers, and no questions. Banks without a manifest `summary` (or alias courses) make the loader fall back to loading everything first.
