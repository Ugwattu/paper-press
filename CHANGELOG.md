## v50.5.0 — ALP applied to every course, Layout tab, font dropdowns, logic fixes (2026-12-11)

- ALP deletions from the PECTAA notification are now recorded as `alpExcluded` topics in all 16 Computer/Physics/Chemistry/Biology banks (classes 9–12) and as fully deleted exercises in the Maths banks (partial deletions and question numbers are not enforceable). With ALP on, those topics are locked and their questions withheld.
- Layout is a visible step in the sidebar again (Header → Layout → Review). Fonts have their own always-visible card with clear English and Urdu dropdowns.
- Requested counts (MCQ, short printed, long printed/attempt) are remembered separately from what is printed, so narrowing the topics and widening them again restores the requested counts.
- A warning appears when “no duplicates” cannot be met, and when part (b) of a “different from (a)” long question comes from the same chapter as part (a).
- Changing topics now warns about pinned questions that fall outside the new topic selection (they stay, as before).
- Topic count badges no longer count ALP-excluded questions while ALP is on.
- Fixed the oversized icon and squeezed text in the “No chapters selected” notice; the desktop sidebar is slim (84 px) with each label under its icon, like on phones.
- 9-Computer question bank checked against the 2026 textbook: 5 questions that are not in the book were removed (binary search, FM modulation, “instant fix”, Google AlphaGo, linear regression) and 34 questions filed under the wrong chapter were moved to the chapter where the book teaches them (for example Boolean laws, troubleshooting and BSOD now sit in chapter 2, so ALP excludes them).
- 9-Computer bank, second pass (level check): 16 more questions removed because they go beyond the book at 9th-grade level or cannot be answered (SMTP, “connectionless” protocols, man-in-the-middle attacks, the Transport Layer’s protocols, time complexity, variance, Tableau vs Power BI, multimeter, root cause analysis, single-precision floats, e-mail history trivia, and three questions that refer to a flowchart/example/code that is not included). Stray roman-numeral text was cleaned from 6 questions and 3 typos fixed.
- Chapter list: the chapter title now has the full row width; counts are spelled out (“110 MCQ · 68 Short · 18 Long”) on their own line, the topic button sits under the title, and rows are spaced. With ALP on, the topic button says how many topics ALP left (“3 of 6 topics · ALP”). Choosing topics for a chapter ticks that chapter so the paper follows; Clear also clears stale topic filters.
- Bilingual Word export: the Urdu of an MCQ option now follows its English on the same line (it used to start a new paragraph).
- UI hygiene: every button declares type="button"; the chapter pickers for long questions and the presets sort list have accessible names; phones and tablets get 16px form fields (no zoom-on-focus) and larger +/− and picker targets.

## v50.4.0 — Selection-scoped random draws, enforced ALP topics, replace without pinning (2026-12-11)

- Random selection never leaves the selected chapters. The part-based and legacy long-question planners no longer fall back to unselected chapters (or the whole book); when no chapter of a scheme slot is ticked, any ticked chapter with long questions is used.
- ALP topic exclusions are enforced. Topics matched by a chapter's ALP `exclusionRules` are flagged excluded; with ALP on they are locked in the topic dialog and every question whose topic tags are all excluded is withheld. The Allow/Exclude override is only offered while ALP is off.
- Replacing a question no longer pins it. 🎲, choosing a card in the browser and "Random from shown" keep the new question until the next shuffle (or until it falls outside the selection); only 📌 pins. A pick from outside the selected chapters/topics is pinned with a warning, because that is the only way it can stay. A slot that was already pinned stays pinned.
- Unpinned replacements are re-checked on every draw and redrawn if their chapter or topic is deselected. "Random from shown" picks only in-scope questions; 🎲 respects part (a)/(b) on part-based long questions.
- Turning ALP on now also offers to release pins on questions from ALP-excluded topics.
- Tests: new `tools/test-v50-4-scope.js` (149 checks, all 20 courses). Fixed two brittle harnesses: test-parity now stubs figures like docx-fixtures.js; the DOCX top-alignment check uses the stems actually drawn.

## v50.3.1 — Clearer chapter and topic selection (2026-12-11)

- Quick buttons (Select all, ALP set, Scheme set, Clear) now sit above the chapter list; a Clear button was added.
- The summary reads "N of M chapters selected" with the available MCQ / short / long totals; the export-tags button moved into a collapsed "Tag tools" fold.
- Each chapter's button now says **All topics** (or **All exercises**) when nothing is narrowed and **N of M topics** when it is. Opening it for an unticked chapter ticks the chapter first.
- The topic dialog has explicit **Use all** / **Choose** modes with a one-line explanation. "None" no longer silently means "everything": in Use-all mode the items are shown locked on, and Choose mode offers Tick all / Untick all. The separate Reset button and the no-topic option are shown only when choosing.
- Stored selection format is unchanged, so saved papers and presets keep working.

## v50.3.0 — Zero-chapter default, shared header row, icons and separators (2026-12-11)

- Back / Next now sit in the same row as the pane title; the separate sticky navigation band and its spacer are gone. The row stays sticky and keyboard-accessible.
- Tightened the space under the Chapters heading and between the chapter summary and the selection list; chapter cards and controls are unchanged.
- New default: **0 chapters selected**. First-time users choose chapters explicitly, changing course or scheme course starts empty, and the last selected chapter can be deselected. Saved papers and presets keep the chapters they were saved with.
- With nothing selected no questions are drawn (the planner no longer falls back to other chapters, and the user's question counts are left untouched). The Chapters pane, the paper preview and the Review checklist explain what to do, and Save .docx points back to Chapters instead of exporting a blank paper.
- Added SVG icons for the five subjects, the Chapters / Header / Layout / Review / Export panels, Pairing Scheme and advanced settings, Question Editor and topic / exercise controls, Paper Blueprint and each card, Backup, History, Presets and Help, the Marks / Items / Pinned indicators, and the Shuffle and Answer key actions. Icons stay paired with text.
- Added subtle horizontal separators between related settings fields, repeated text fields and the e-sheet page and name/logo options. Existing MCQ / Short / Long separators are untouched.
- Advanced the app and offline-cache build tag to v50.3.0.

## v50.2.2 — Section-card icons and navigation rollback (2026-12-10)

- Reverted the v50.2.1 inline SVG/tile treatment inside the six setup tabs to the v50.2.0 shared-symbol rendering.
- Added distinct icons to Paper sections, Pairing Scheme, Objective · MCQs, Subjective · Short and Subjective · Long cards.
- Added matching MCQ / Short / Long icons to the Paper sections switches.
- Advanced the app and offline-cache build tag to v50.2.2.

## v50.2.1 — Visible inline step icons (2026-12-10)

- Replaced shared `<use>` references in the six setup tabs with self-contained inline SVGs, so Course, Chapters, Marks, Header, Review and Export always display their icons directly inside the controls.
- Added a distinct icon tile, selected-state treatment and responsive sizing for the setup rail.
- Advanced the app and offline-cache version to v50.2.1.

## v50.2.0 — Icon-led navigation and source tree organization (2026-12-10)

- Added consistent subject/step icons to Course, Chapters, Marks, Header, Review and Export while retaining text labels and accessible names.
- Added directional icons to Back/Next/Review/Export navigation and pictograms to Print, Reset paper and Release all pins.
- Added descriptive titles and explicit accessible labels to the step tabs, Undo and Redo controls; toolbar labels collapse to icons only on narrow headers.
- Moved the editable application modules into `src/app/`; updated the loader, bundle generator, tests and build metadata to use the new source paths.
- Consolidated the old standalone history stylesheet into `app.css`, added source-module workflow documentation, and added `.gitignore` / `.editorconfig`.
- Bumped the app/cache version to v50.2.0.

## v50.1.1 — Logo preview containment and persistent step navigation (2026-12-10)

- Fixed oversized uploaded logos escaping the Institute Logo thumbnail and covering nearby controls. Preview images now scale with `object-fit: contain` inside a clipped 56×56 frame.
- Added a sticky Back/Next row at the top of the active setup pane. It follows the current step, remains visible while the pane scrolls, and retains the existing tablist and bottom-navigation markup as a fallback source.
- Bumped the app build and cache-busting tags to v50.1.1 so users receive the CSS and navigation hotfix instead of a cached v50.1 shell.
- Added focused regression checks for thumbnail containment and the sticky step navigation.

## v50.1 — Paper safety, export flow and accessibility (2026-12-10)
- Added confirmation and Undo for Reset paper and Release all pins; moved Reset away from the primary Save as Word action.
- Course, chapter and ALP changes now warn before releasing affected pinned questions and offer Undo.
- Suppressed numeric Urdu MCQ options when they repeat the English value in both the paper renderer and DOCX export.
- Export readiness now flags the untouched school-name/title/date header and missing MCQ answer keys, with actions that open Header or jump to the first affected question.
- Removed the 900 px page-count fallback; retain the most recent measured sheet height and show “Measuring…” until the first measurement.
- Increased dark-mode primary-action contrast; refreshed the six-step Course → Chapters → Marks → Header → Review → Export tab flow, keyboard/ARIA state and mobile scroll cues.
- Reordered Export around Save as Word and Print; folded E-sheet, presets, preview tools, backup, history and help into secondary sections.
- Clarified Pairing Scheme state/actions, ALP exclusions, chapter counts and topic tags; improved toast timing, pause/close/Undo behavior, and made the six-step tour manual-start.
- Raised compact labels/counts, added accessible names and a skip link, grouped top-bar overflow actions, and improved phone preview zoom controls and OMR student-instruction sizing.
- Rebuilt `app.bundle.js` and `precache.json` for v50.1. Added `tools/test-v50-1-patch.js`; updated onboarding and tour regression checks.
- Verified: 27/27 offline checks, 17/17 v50.1 patch checks, 76/76 contrast pairs, and the dependency-free regression set. Full DOM/DOCX integration suites require the npm dev dependencies.

## v50 — E-sheet and UI fixes
- New **E-sheet (answer booklet)** download in Export and library, modelled on the board's HSSC answer sheet: cover with date, roll-number and paper-code bubbles, MCQ response part, award sheet, ruled short-answer pages, ruled long-answer pages (parts a/b), rough work page, optional "Do not write on this page" backs.
- Three modes: **Match paper** (exact sections, counts and parts of the built paper), **Choose** (e.g. 10 short, 2 long with parts a and b, or only 2 long) and **Full sheet**. Custom institute name, Urdu name, subject, line and logo (own upload or the paper logo).
- Fixed: Name / Roll No / Date lines wrapping onto a second line in the header (preview and Word); "More settings" had no open/close cue; the Drag OMR chip sat on top of paper content.
- Word packaging moved into a shared `docxPackage()`; new `tools/test-esheet.js`.
- Known, already present in v49: test-docx (top-aligned question cells), test-boot (course picker) and test-parity (figure not prepared for DOCX) fail.

## v49 - Phone layout fixes (2026-12-05)
- Fixed sideways page scroll on phones (a hidden, 2x-scaled "DOCX SAVED" stamp widened the page, clipping the top-bar buttons).
- Toasts now sit above the bottom tab bar instead of covering Save .docx; form fields are 16px (no iOS focus-zoom); tap targets >= 40px on touch devices; safe-area insets respected.
- Paper view: one-row scrolling info strip, floating + / - / Fit zoom buttons (zoom up to 200%), paper pans sideways inside its own area.
- New tools/test-mobile.js guards (no duplicate ids, balanced CSS, zoom wired once).

## v48 - Topic diagram library (2026-12-04)
- Replaced the 123 generic `topic-*.svg` schematics (many did not match their topic, e.g. a Venn diagram under 'Graphical Representation of Functions') with 55 accurate, labelled, original vector diagrams in `figures/lib-*.svg`.
- 125 questions now carry a library diagram (reused per topic); 335 old generic attachments were removed. The 14 question-specific figures are unchanged.
- Added `diagram-library/` (library.json, README, gallery images), `tools/diagram-library/` (generator + matcher) and reports `diagram-library-attached.csv`, `diagram-library-answer-reference.csv`, `diagram-removed-generic-figures.csv` (status per removed figure; 87 need the ORIGINAL textbook figure).
- Precache rebuilt (offline); DOCX fixtures now prepare figure placeholders so papers that pick up a figure still build in tests.

## v47 — Textbook-grounded exercise assignment correction (2026-12-02)

- Corrected non-Maths exercise tags using the supplied Books in text form TXT source files.
- Retained an exercise assignment only when the normalized question wording occurs in its corresponding class/subject textbook text.
- Removed unsupported/inferred exercise tags from 35,612 questions; question records, topics, chapters, and question text were preserved.
- Maths banks were not modified. Questions without a verified textbook wording match remain in their question bank and topic selection, but are no longer presented as textbook exercise questions.
- Added `question-bank-reports/24-book-exercise-assignment-audit.csv` and `25-book-exercise-coverage.csv`.
- This is a conservative text-presence check against OCR-derived textbook TXT, not a guaranteed semantic check of the printed exercise section. OCR omissions can cause legitimate book questions to lose exercise tags; see audit for affected records.

## v46 — Verification repair (2026-12-01)
- Restored the populated Class 9 Computer bank (1,480 questions) accidentally replaced by a placeholder in v45.
- Embedded the JavaScript/web-development diagram for the restored target question.
- Corrected question and diagram coverage audit; bumped offline cache version.
- Removed six duplicate/near-identical question stems and logged each deletion.
- Corrected three chemistry lab diagram mismatches after visual spot-check.
- Final v46 bank: 46,219 questions, all topic/exercise-assigned; 335/335 diagram targets embedded.
- Visual spot-check corrected three chemistry laboratory diagram mismatches (hazard signs, extinguisher location, chemical hazards).
- Removed six duplicate/near-identical question records and refreshed the audits.
- Final bank: 46,219 questions, all assigned; diagram list 335/335 embedded.
- Verification details: `question-bank-reports/VERIFICATION-v46.md`.



## v45 — Topic-based diagram library (2026-12-01)
- Added 123 original, offline-safe SVG schematics, reusable by topic (science, mathematics, physics circuits/waves/forces, biology, chemistry, and computing).
- Preserved the existing 14 question-specific SVG figures already in the project.
- Attached locally stored topic diagrams to 334 diagram-needed questions in the bank; the 335th source-list question belongs to the Class 9 Computer bank placeholder and has a figure asset/audit entry but cannot be embedded until that course bank is populated.
- Added a filterable diagram assignment spreadsheet, CSV mapping audit, offline HTML gallery, and online reference/license notes.
- Figures are original topic schematics, not exact textbook diagrams; labels/geometries may be generic.
- Build/cache version v45.

## v44 — Complete assignment + final exact duplicate cleanup
- Assigned all active questions to a topic or exercise; removed pending/review options.
- Removed two remaining exact repeated question stems across the bank.
- Final count: 46,225; 0 unassigned tags and 0 exact duplicate normalized stems.
- Cache/build version bumped to v44.

## v44 — Full topic/exercise assignment
- Assigned every active question: 37,833 non-Maths questions to a topic and 8,394 Maths questions to an exercise.
- Removed review/pending placeholder options from active catalogs; zero active questions have review tags.
- Final audit: 46,227 questions, all catalog references valid; diagram request workbook refreshed.
- Inference used textbook content, historical tags and chapter-local question similarity. Ambiguous assignments remain best-fit machine classifications, not human-verified.
# Paper Press Changelog

## v40 — CI, validation, offline, security, accessibility, answer key, history
- CI: GitHub Actions builds, fails on a stale `app.bundle.js`/`precache.json`, runs `npm test`; separate DOCX-fidelity (LibreOffice) and Playwright jobs. `package-lock.json` committed.
- Bank validation: JSON Schemas for banks and manifest; checks for duplicate ids/text, MCQ answer keys, Urdu on bilingual courses, figures, chapter references, group ids and manifest `expected`. Errors name file, chapter and question id.
- DOCX fidelity: four fixture papers, XML assertions (RTL/bidi, OMR bubbles, table widths) and LibreOffice render baselines. LibreOffice is not Word: a manual Word/OnlyOffice check stays part of each release.
- Offline: self-hosted Noto Nastaliq Urdu, Inter and JetBrains Mono (woff2, `font-display: swap`) and MathJax 3.2.2 (local, then cdnjs, then jsDelivr, same SRI). Service worker with build-versioned caches, stale-while-revalidate banks, updated web manifest. No inline script remains.
- Security: Content-Security-Policy; escaped bank names, course labels, chapter and allocation tables; `safeImgSrc` for logos; font and enum fields sanitised on boot, restore and in presets; paper history sanitised. New hostile-data test suite (state, presets, schemes, bank, backup, oversize).
- Accessibility: WCAG AA colour tokens (light `text3`, `obj`, `short`/`ok`, `danger`; dark `long`, `danger`), labels on file inputs and the drawer chapter filter, `aria-pressed` on course cards, solid focus ring for form fields, axe check in the Playwright suite.
- New: optional MCQ answer key (preview, print and the same .docx). Paper history of the last 20 exported/printed papers (seed, course, scheme, chapters, pins), regenerates exactly, included in backup/restore, shows storage use, can be cleared.
- Code: `src/app/app-state.js` accessor layer (first step of Phase 8); `src/app/app-history.js` uses it.
- Tests updated, not weakened: version assertions (v40, `data-boot`), the chapter-grid test now requires the escaped label, the sheet-merge harness stubs `answerKeyRows`.
- Not verified: Playwright suites, GitHub CI run, real browser offline/CSP, Word/OnlyOffice.

## v39 — Picker regression fix, groups, SRI
- Fixed the course picker: it read `c.grade` / `c.sid`, but loader course objects use `classNo` / `subjectId`, so only one blank grade and no subject cards appeared (also affected grade/subject label maps).
- Added the Pre-Medical / Pre-Engineering / ICS / FA group filter for classes 11–12. Groups are data: top-level `groups` and per-course `groups` in `banks/manifest.json` (no bank duplication).
- MathJax 3.2.2 now loads with a Subresource Integrity hash, with a second host (jsDelivr) as fallback; a changed or tampered file is refused.
- Margin slider now uses the same batched repaint as other controls.
- Build safety copy moved to IndexedDB (no localStorage quota use); size-capped localStorage copy kept as fallback when IndexedDB is unavailable.
- Added `tools/test-groups.js`; `npm test` now includes it.

## v31 — UI refresh + header styles
- Reworked the app visual design: updated spacing, cards, navigation, buttons, surfaces, and paper preview.
- Improved responsive layout for desktop, tablet, and mobile.
- Added named header styles: Classic, Banner, Ruled, Split, Centered, Minimal, Boxed, Academy, Compact.
- Each header style is supported in live preview and DOCX export.
- Updated cache/build identifiers.
- Browser visual screenshot test remains pending (Chromium timeout).

## v30 — Course chapter isolation
- Fixed unrelated chapters appearing in the active course chapter selector.

## v29 — Topic/exercise selection
- Added chapter-scoped topic/exercise filters and question tagging.

## v28 — Long-question table correction
- Corrected bilingual body column spans and alignment.

## v27 — Header instruction layout improvement
- Separated bilingual instruction header layout from body columns.

## v26 — Mathematics and LaTeX
- Added Mathematics 9–12 banks and formula preview/export support.

## v25 — Science banks
- Added Physics, Chemistry and Biology 9–12 scheme support.

## v24 — Rich text and figures
- Added rich text, figure attachments, and DOCX embedding.

## v23 — Computer 11/12
- Added upper-grade Computer course schemes and ALP support.

## v22 — Course foundation
- Added schema-v2 course registry and course-based settings.

## v32 — Selection UI redesign

### Improved
- Reworked Class & Subject into a clear two-step picker: choose grade, then subject.
- Grade tiles now have explicit selected states.
- Subject tiles clearly distinguish available question banks, question counts, and upcoming courses.
- Added a persistent current-course confirmation to reduce class/subject confusion.
- Topic/exercise selection now uses per-chapter tabs instead of two long side-by-side lists.
- Added selection counts for topics and exercises, chapter filter state, larger check targets, and clearer empty states.
- Kept chapter-level filtering distinct from topic/exercise narrowing.
- Preserved ALP include/exclude override controls and selection-tab state when updating/rendering.
- Added responsive layouts for narrow screens.

### Verification
- 12/12 selection UI checks passed.
- 15/15 content-selection checks passed.
- 6/6 chapter isolation checks passed.
- 9 header styles remain intact; cache versions aligned to v32.
- Bank validation: 0 errors, 0 warnings; 616 existing questions preserved.
- JavaScript syntax checks passed. Full DOM/browser visual testing remains pending because jsdom/browser dependencies are unavailable.

## v33 — Course Status Visibility & First-Run Tutorial
- Moved the current course indicator to the top of the Class & Subject selector.
- Made the active course more prominent with an ACTIVE PAPER label, larger title and accent styling.
- Added a first-run onboarding walkthrough covering course selection, syllabus selection, paper configuration, preview and export.
- Added a persistent Guide button to replay onboarding; users can skip or navigate steps.
- Tutorial completion is stored locally and does not affect paper settings.

## v34 — Detailed spotlight onboarding
- Replaced the basic text-only welcome with an 11-step guided tour covering active course, class, subject bank, ALP, chapter selection, topic/exercise filters, paper sections, pairing schemes, settings tabs, live preview and export.
- Each tour step spotlights the actual UI control being explained, scrolls it into view, and displays detailed explanation plus practical tip.
- Added visible progress dots, Back, Next feature, Skip and Finish controls.
- Guide button replays the tour. First-run completion key upgraded so v33 users receive the improved onboarding once.
- Added automated onboarding regression checks.


## v35 — Interactive feature spotlight tutorial
- Replaced text-only slides with a guided tour that dims the interface and spotlights the exact feature currently being explained.
- Tour automatically switches Paper/Header/Layout/Edit/Library panes and expands collapsed setting groups as needed.
- Expanded to 17 steps including introduction, active course, class, subject, ALP, chapters, topic/exercise filtering, section toggles, MCQ/short/long controls, pairing scheme, header, layout, pinning/editing, presets, live preview and export.
- Every step has detailed explanation and a contextual “What to notice” tip; progress, Back, Next, Skip and Finish controls.
- Spotlight ring pulses; reduced-motion preference is respected. Tutorial completion version bumped to v3 so users who dismissed the earlier tour are offered the redesigned tutorial.
- Added `tools/test-tutorial.js`; cache/build identifiers aligned to v35.

## v36 — Professional onboarding and clear spotlight
- Replaced the heavy, blurred tour overlay with an unblurred SVG mask spotlight. The app remains visible and readable behind a light 22% dim layer; only the area around the active feature is cut out.
- Removed the huge spotlight box-shadow that darkened almost the entire page. The highlighted control receives a clean white/accent outline without changing its size or layout.
- Rebuilt the guide card with a structured product-tour header, section label, feature name, progress bar, detailed explanation, practical tip and consistent Back/Next/End controls.
- The guide card dynamically positions itself beside the highlighted element, choosing the clearest available side and staying within the viewport.
- Added keyboard navigation (Escape, left/right arrows, Tab focus loop), accessible progress semantics, responsive sizing and reduced-motion support.
- Bumped the completion key to `pp.tutorial.v4` so users who previously dismissed the earlier walkthrough see this redesigned version once.
- Added regression checks for mask cut-out, lack of blur, light dimming, anchored card positioning and v36 cache alignment.


## v37 — Paper format dropdown visibility
- Fixed the Paper format selector rendering like a plain text field: the global `appearance:none` plus a later background shorthand removed its dropdown arrow.
- Restored a native dropdown indicator and pointer affordance specifically for `#selSheetMode`; it remains styled to match the app and has a clearer focus outline.
- Updated cache/build identifiers to v37.


## v38 — Data integrity, restore safety, and load optimization
- Added persistent stable question IDs to authored question objects and updated runtime identity, pin/tag migration and question-content metadata to use IDs. Legacy positional `questionContent` and saved tags are migrated.
- Restore now sanitizes saved paper state with `cleanCfg`, presets and schemes with their validators, and uses a storage snapshot/rollback for write failures. Autobackups omit logo payload and prune/cap storage copies.
- Removed fixed manifest course-count validation; course picker class/subject options are derived from the registry. Shared bank-file aliases and overrides are supported; bank files are fetched in parallel/cached, with per-bank failures isolated.
- Generated one ordered `app.bundle.js` from 12 source modules to reduce script requests. `npm run build` regenerates it.
- Pinned MathJax CDN to 3.2.2 and improved offline failure messaging; legacy HTML `.doc` export is labelled and confirmed.
- Updated tests and handoff. Standalone regressions pass 20/20 and repo hygiene checks pass 8/8. Full DOM/DOCX tests remain unverified without jsdom/jszip; real-browser and offline checks are still required.

## v41 — Question bank reorganization pass (2026-12-01)

- Rebuilt stable-ID topic/exercise metadata for all current authored banks from the project bank content and textbook organization catalog.
- Filled topic assignments conservatively using existing tags plus clear lexical matches; uncertain questions are listed in `question-bank-reports/10-topic-unassigned-review.csv`.
- Tagged non-Maths questions to their chapter exercise grouping; numerical problem groups are assigned by question cues where the catalog contains separate numerical sections.
- Maths banks retain chapter → exercise catalog organization; 8,423 questions have a visible `Exercise mapping pending — review` fallback because individual mapping is not reliably inferable from OCR.
- Removed 65 exact duplicate question records across question types, chapters, and courses; removed IDs/text and retained locations are documented in `9-exact-duplicates-removed-rebuild.csv`.
- Added cross-type exact-duplicate review, topic coverage summary and detailed diagram-request list with class/subject/chapter/topic.
- Bumped app/cache build to v41 to prevent stale bank metadata being served.


## v42 — Common-sense topic/exercise inference and global deduplication (2026-12-01)

- Reclassified topic-review questions using textbook topic vocabulary, chapter content, and nearest-neighbor analysis against previously tagged same-chapter questions. Low-confidence neighbor matches (score below 0.30) were rejected.
- Inferred Maths exercise placement from OCR textbook section headings and question-concept overlap; low-confidence matches below 0.30 were left pending. Inference audit CSVs include scores and matched headings.
- Removed a further 173 repeated question stems globally across courses and question types, preserving the best-fit occurrence; the duplicate removal report records both removed and retained question IDs. Total duplicate removals across this rebuild: 238.
- Updated diagram request sheet to reflect the new topic/exercise assignments and removed any references to deleted questions.
- Current bank count: 46,227 questions; 6,382 topic assignments remain pending and 5,225 Maths exercise mappings remain pending.
- Bumped build/cache version to v42.
