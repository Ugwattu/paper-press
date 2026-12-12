## Current UI release — v50.5.0 (2026-12-11)

ALP topics applied to all courses, a visible Layout step with clear font dropdowns, remembered requested counts, and new duplicate / part (b) / pin warnings (see CHANGELOG).

## Previous UI release — v50.4.0 (2026-12-11)

Random questions now come only from the chapters and topics you select; with ALP on, ALP-excluded topics are locked and their questions withheld; replacing a question no longer pins it (only 📌 does). Details are in `CHANGELOG.md` and `docs/TEST-REPORT-v50.4.0.md`.

## Previous UI release — v50.2.2 (2026-12-10)

The setup-tab icon rendering has been restored to the previous v50.2.0 treatment. The Marks pane now uses recognizable icons on the Paper sections, Pairing Scheme, Objective · MCQs, Subjective · Short and Subjective · Long cards, with matching MCQ / Short / Long icons on the section switches. The six setup steps keep their original labels and navigation behavior.

## v47 textbook-grounded exercise filtering

Non-Maths exercise assignments were checked against the corresponding class/subject TXT textbook supplied in `Books in text form.zip`. Only questions whose normalized wording occurs in the corresponding book text retain an exercise tag. Questions without a source-text match remain in the bank and retain their topic classification; only the inferred exercise tag is removed. The four Maths banks are byte-for-byte unchanged from v46.

- Non-Maths questions checked: 37,829.
- Non-Maths questions retaining a textbook-text exercise match: 2,217.
- Inferred exercise tags removed: 35,612.
- Audit: `question-bank-reports/24-book-exercise-assignment-audit.csv`.
- Per-course coverage: `question-bank-reports/25-book-exercise-coverage.csv`.

**Source limitation:** the supplied TXT files are OCR-derived. Matching is conservative exact normalized wording against the entire corresponding textbook text, not a page-aware exercise-section parser. Therefore, a legitimate exercise question whose wording is corrupted or missing in OCR may lose its exercise tag. It remains available through its topic. The audit records each decision.

# Paper Press — PECTAA Board Paper Studio (Classes 9–12)

Paper Press is a static web app for building PECTAA / BISE ALP question papers. It creates a live paper preview and exports a `.docx` file. It runs in the browser; it does not upload question-bank content.

## Supported courses

The course picker is driven by `banks/manifest.json`; it currently lists 20 class/subject combinations across Classes 9–12. Classes 9/10 support English and Urdu; Classes 11/12 are English-only. The Computer banks for Classes 9 and 10 contain the currently authored questions. Computer 11 and 12 include their unit names, 2026–27 ALP metadata and PECTAA pairing schemes. All 12 Physics, Chemistry and Biology banks and all four Mathematics banks include chapter registers, ALP chapter lists and course-specific pairing patterns. Science and Mathematics question arrays are intentionally empty so the author can add original questions. Topic-level ALP exclusions are recorded where transcribed; review the applicable revised PECTAA notice for the complete deletion schedule before authoring questions against finer-grained exclusions. Mathematics 9/10 use two independent long-question groups; Mathematics 11/12 use five part-based long questions.

The app has no in-app question editor. Questions and official ALP/pairing patterns are maintained as JSON by the author. Write original questions; do not copy PCTB textbook passages or model-paper questions.

## Run locally

From the project folder, start a local static server:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000/>. Avoid opening `index.html` directly from the file system because the app loads its course manifest and banks using `fetch()`.

## Project structure

The repository separates maintained source code from browser-served files and supporting material:

| Location | Purpose |
|---|---|
| `index.html` | Static app shell and accessible setup navigation |
| `src/app/` | Editable JavaScript modules, kept in dependency order |
| `app.bundle.js` | Generated browser bundle; do not edit directly |
| `app.css`, `paper.css` | Interface styles and paper / print styles |
| `bank-loader.js`, `sw.js`, `precache.json` | Bank loading, offline caching and service worker |
| `banks/`, `schemas/` | Question banks, course manifest and JSON schemas |
| `figures/`, `diagram-library/` | Question figures and reusable subject diagrams |
| `fonts/`, `icons/`, `vendor/` | Self-hosted fonts, app icons and vendored browser libraries |
| `tools/` | Build, validation, import, report and regression-test scripts |
| `e2e/` | Playwright browser tests |
| `docs/` | Architecture handoff, DOCX fidelity notes and diagram preview |
| `question-bank-reports/` | Question-bank audit output, coverage reports and answer queues |

The ordered modules in `src/app/` share one classic-script scope. `tools/build-bundle.js` generates `app.bundle.js` from the ordered list in `bank-loader.js`; edit the source modules, never the generated bundle. See `src/app/README.md` before adding or reordering a module. Current maintenance notes are in `docs/HANDOFF.md`.

`APP_BUILD` in `src/app/app-runtime.js`, the cache-busting query values in `index.html`, and the `data-boot` value passed to `PPBanks.boot()` must be bumped together when publishing an update. Run `npm run build` after source or bank changes.

## Editing a course bank

1. For a new course, copy `banks/_template.json` to a filename such as `banks/11-physics.json`; for an existing course, edit its current bank file.
2. Set `courseId`, `class`, `classLabel`, `classUr`, `subjectId`, `code`, `subject`, `subjectUr`, `language` and `marks`. `courseId` must match `<class>-<subjectId>`.
3. Set `times.objective` and `times.subjective` in minutes. `basis` must be `stated` or `inferred`. An inferred value is labelled in the UI.
4. Add the ALP chapter list, excluded chapters, summary, any `exclusionRules`, and official `patterns`.
5. Add each chapter and its `mcq`, `short` and `long` questions. Urdu fields may be empty for English-only courses.
6. Add the course to `banks/manifest.json` with `{ "id": "11-computer", "class": 11, "subject": "computer", "file": "11-computer.json" }`. For a shared bank file, specify `bankCourseId` and the necessary `overrides` metadata.
7. Run `node tools/validate-banks.js` before committing.

### Bank schema notes

- Every bank uses `schemaVersion: 2` and includes `courseId`, course metadata, `language`, `marks`, `times`, `alp`, `patterns`, `exclusionRules` and `chapters`.
- Each MCQ has `question`, optional `questionUr`, exactly four `options` entries (`{ "en": "...", "ur": "..." }`) and an `answer` of `A`, `B`, `C` or `D`. Questions and options may also include optional `figure` and `figureAlt` strings.
- Short and long questions also require stable `id` fields and have `question` and optional `questionUr`, plus optional `figure` / `figureAlt`. Add `alpExcluded: true` when a question is excluded from ALP papers. Long questions may set `source` to `bank` or `composed`.
- A pattern records the chapter distribution and marks: `mcq`, `mcqMark`, `short` groups (`ch` and `attempt`), and `shortMark`. Computer-style long questions use the legacy `long` chapter slots with `longAttempt` / `longMark`. Split-part subjects use `longGroups`: each group has its own `attempt` count, printed question list and `totalMarks`; each question contains ordered parts with their own `marks` and `chapterRule`. Rules are `fixed` (one chapter), `either` (choose from listed chapters), `any` (choose from the active ALP chapters, optionally restricted by a list), and `different-from-a` (choose a chapter other than part (a)). Each part is drawn independently from the matching chapter bank. Groups can have independent attempt counts and mark totals; the same course can use different part marks in different groups. Do not combine non-empty legacy `long` slots with `longGroups`. `totalMarks` is optional; when supplied it must agree with the calculated pattern and the course's maximum marks.
- Chapter numbers are numeric identifiers and do not need to start at 1 or be consecutive.

### Rich text and figures

Question and option text supports a small, safe inline-markup vocabulary: `<sup>...</sup>` for superscripts, `<sub>...</sub>` for subscripts, `<b>...</b>` / `<strong>...</strong>` for bold, `<i>...</i>` / `<em>...</em>` for italic, and `<br>` for a line break. Chemical formulas can be written as `H<sub>2</sub>O`; powers and units as `x<sup>2</sup>`, `m·s<sup>−2</sup>` or `kg·m<sup>−3</sup>`. Use isotope shorthand such as `^{14}_{6}C` or `^{235}_{92}U`; ordinary unit symbols (for example `36 °C`, `5 kPa`) can be entered as normal text. Arbitrary HTML is escaped and displayed as text; script, image and style tags are not interpreted.

Put figure files in `figures/` as `.png` or `.svg`, then set `"figure": "and-gate.svg"` on a question or MCQ option. Add `figureAlt` for descriptive alternative text. References accept only a filename (or `figures/filename.png`), not a URL or nested path. SVG files must be self-contained, under 2 MB, and contain no scripts, event handlers, embedded data images, or external resources. The live preview uses the original image; `.docx` export embeds PNG files and converts SVG figures to PNG before embedding. Figure `figureAlt` text is also written into the DOCX image accessibility description.

Mathematical notation can be authored with LaTeX delimiters: `$x^2$` or `\(\frac{a}{b}\)` for inline expressions, and `\[\int_0^1 f(x)\,dx\]` or `$$...$$` for centered display equations. MathJax supports common TeX and AMS environments such as `\sqrt`, `\sum`, `\int`, `matrix`, `cases` and `aligned`. The live preview renders MathJax SVG; `.docx` export converts those SVG equations into embedded PNG images. MathJax 3.2.2 is loaded on demand from cdnjs, so an internet connection is required when a paper contains LaTeX. If it cannot load, the preview keeps the source visible and Word export reports the conversion error. Unsafe HTML and resource-loading macros (for example `\href`, `\input`, `\includegraphics` and `\require`) are rejected as math and remain inert text.

Computer 11/12, Physics/Chemistry/Biology 9–12 and Mathematics 9–12 use PECTAA 2026–27 ALP/pairing data. Mathematics 10 uses the revised notification dated 20-11-2026 (Notification No. 1266), which supersedes the 14-11-2026 notice. The source's duplicate “Q-6” label for the fifth Class 12 Mathematics long question is retained in the scheme note; Paper Press numbers the five printed slots sequentially. The official upper-grade science notifications are: [Grade 11 (06-11-2026)](https://pectaa.edu.pk/wp-content/uploads/2026/11/ALP-Notification-Grade-11.pdf) and [Grade 12 (14-11-2026)](https://pectaa.edu.pk/wp-content/uploads/2026/11/ALPs-Notification-14.11.2026-1258-2.pdf). The Grade 10 science banks use the revised PECTAA notification dated 20-11-2026, which supersedes the earlier Grade 10 notice. Class 12 Computer has a 2:30 total and a 20-minute objective model-paper limit; the 2:10 subjective split is inferred and labelled accordingly. The science and Mathematics banks contain patterns and chapter metadata; their question arrays are intentionally empty.

The validator also checks manifest-to-bank consistency, chapter references, question option counts, answer keys, pattern totals and exclusion-rule references. Question metadata is keyed by stable question IDs; old numeric index keys are accepted for migration. Manifest entries can share bank files via `bankCourseId` and metadata `overrides`. Run `npm run build` to regenerate the bundle. A course may have empty `chapters` and `patterns` while it is still awaiting authoring; it remains visible in the course picker as having no questions yet.

## Paper formats and timing

**Single paper** produces one paper with the combined Objective + Subjective duration. **Objective + Subjective sheets** keeps both sheets in one `.docx`: each sheet repeats its header and student fields and has its own marks, duration and paper-code suffix. MCQs, the board's answer-sheet note and OMR belong only to the Objective sheet. The preview can show Both, Objective or Subjective.

Objective and Subjective times default to the selected course's ALP values. You can override either duration in minutes, reset both to the ALP defaults, and save the overrides with presets. Defaults inferred from a notice are labelled as inferred.

## Presets, data and privacy

Presets and pairing schemes can be saved and reused. The user's current paper, settings, presets and schemes stay in that browser's local storage; the logo is stored in IndexedDB. A different browser, profile, host or port has separate storage. Use **Library → Backup & restore** to move the data. On a new app build, the app saves a safety copy of existing settings before migration.

## Tests

Install the development dependencies once, then run:

```sh
npm install
npm test
```

The test command rebuilds the bundle, validates all banks and stable IDs, boots the real app in jsdom, checks preview/export question ordering, inspects generated DOCX structure and images, checks persistence and keyboard shortcuts, and runs the timing, language, split-sheet, module-loading, template, Computer 11/12 ALP, rich-text/figure, LaTeX, Mathematics 9–12, part-based long-group, and Physics/Chemistry/Biology 9–12 bank regression tests. The optional `@napi-rs/canvas` dependency improves PNG checks in the DOCX tests; without it, the harness uses a small canvas stub.

For bank-only validation without the DOM test dependencies:

```sh
node tools/validate-banks.js
```

## Deploy on GitHub Pages

Publish the project folder at the repository root or in a `/docs` folder, then choose **Settings → Pages → Deploy from a branch** and select that branch and folder. All local paths are relative, so project-page subpaths are supported. `.nojekyll` is included.

## Reporting bugs

Use the bug icon in the top bar or **Library → Help & feedback**. Each report opens a GitHub issue prefilled with a unique report ID and diagnostics. You can also submit an issue directly at <https://github.com/Ugwattu/paper-press/issues>.

## Topic and exercise selection (v29)

The chapter picker supports finer filters. Add per-chapter `contentCatalog` entries (`topics` and `exercises`, each optionally `alpExcluded`) and tag bank questions using `questionContent` (chapter → question type → zero-based index → topic/exercise IDs). The authoring template includes a sample mapping. In-app, you can add local topic/exercise labels and tag questions from the question browser. Selecting content filters the random MCQ/short/long pools and blueprint counts. Untagged questions can optionally remain included. Local catalogs, tags, and selection state are saved in browser storage; for permanent bank-wide metadata, add the fields to course JSON.


## Build v31 — UI redesign
- Refreshed the overall workspace visual hierarchy, spacing, surfaces, navigation, settings cards, buttons, and paper-preview framing.
- Added nine named header styles, all supported by preview and Word export: Classic, Banner, Ruled, Split, Centered, Minimal, Boxed, Academy, and Compact.
- Browser visual verification remains pending due to Chromium timeout in the build environment.


## v35 — Guided onboarding update
- The first-run tutorial now spotlights the real control or section being discussed while dimming the rest of the app.
- It auto-navigates between Paper, Header, Layout, Edit and Library panes, opens collapsed groups, and explains 18 walkthrough screens with contextual tips.
- Tutorial can be replayed from the Guide button; completion marker is `pp.tutorial.v3`.

## v36 — Professional onboarding
- The guided tour now uses a light, unblurred spotlight cut-out so the app remains visible behind the tutorial.
- A polished explanation card follows each highlighted feature and includes a detailed description, practical tip, section label and progress indicator.
- The card positions beside the highlighted control where space allows; keyboard, mobile and reduced-motion behavior are supported.
- Guide remains replayable from the top bar.


## v37 — Paper format dropdown fix
- The Paper format field in Header now clearly renders as a dropdown, not a textbox. Native select affordance and pointer/focus styling are explicitly restored.


## v46 topic-based diagram library and verification repair

The diagram-needed list contains 335 questions and now has 335 matching question IDs with figures embedded. The reusable library has 123 original topic SVG schematics plus 14 retained question-specific figures (137 SVG files total). All are precached for offline use and handled by the DOCX exporter. The v45 package accidentally replaced Class 9 Computer with a placeholder; v46 restores its 1,480-question bank and embeds its JavaScript flowchart figure. Six repeated/near-identical question records were removed. See `question-bank-reports/VERIFICATION-v46.md`, the diagram gallery and assignment audits. These are conceptual schematics—not textbook-exact illustrations—and topic relevance has not been teacher-verified for every figure.
