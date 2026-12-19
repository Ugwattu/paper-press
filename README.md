# Paper Press

**Board-pattern question papers for PECTAA / BISE classes 9–12 — built in your browser in a few minutes.**

Paper Press is a free, offline-capable web app for teachers. Choose a class, subject and chapters, and it draws a complete exam paper that follows the official pairing scheme and the ALP (Smart Syllabus). You can review and adjust every question, then download an editable Word file. Nothing is uploaded: the question banks and your papers stay in your browser.

<p align="center"><img src="dev/docs/screenshots/02-chapters.png" alt="Paper Press: chapter selection with live paper preview" width="100%"></p>

## Highlights

- **46,194 questions across 20 courses** — Computer Science, Physics, Chemistry, Biology and Mathematics for classes 9 to 12 (MCQs, short and long questions), with English and Urdu text, equations and figures.
- **ALP built in** — chapters and topics deleted by the PECTAA Smart Syllabus are locked automatically, and the paper never draws from them.
- **Official pairing schemes** — correct marks, parts and "attempt any" rules, with an automatic marks check.
- **Live preview, full control** — shuffle, pin a question, swap a single question or browse the bank; the paper updates as you change anything.
- **You set the numbers** — type how many MCQs, short and long questions you want, and enter marks of any size per question (not just a fixed list). For part-based long questions you also set how many are printed and attempted, how many parts, and the marks of part (a), (b) and so on; totals and the Word file follow.
- **Word, print and PDF** — a clean `.docx` with header, student fields, OMR sheet and answer key; print or save as PDF from the browser.
- **Paper versions A–D** — the same questions and marks with a different order of MCQs and options, and a key for every set, in one file.
- **Starts fast, works offline** — the app opens as soon as your course is loaded (about 0.4 MB) and the other 19 courses arrive in the background; after the first visit everything loads from the browser cache like an installed app.
- **Phone friendly** — build a paper from a phone; the preview fits the screen width, and a guided tour helps first-time users.

## Screenshots

| | |
|---|---|
| ![Welcome tour](dev/docs/screenshots/01-welcome.png)<br>**Guided tour for first-time visitors** | ![Marks and pairing scheme](dev/docs/screenshots/03-marks.png)<br>**Type your own question counts and marks** |
| ![Fonts and layout](dev/docs/screenshots/04-layout.png)<br>**Fonts, quick looks and layout** | ![Export](dev/docs/screenshots/05-export.png)<br>**Export, readiness checks and paper versions** |

<p align="center"><img src="dev/docs/screenshots/08-library.png" alt="Library drawer: presets, history, backup and help" width="300"> &nbsp; <img src="dev/docs/screenshots/06-phone-chapters.png" alt="Chapter selection on a phone" width="230"> &nbsp; <img src="dev/docs/screenshots/07-phone-paper.png" alt="Paper preview on a phone" width="230"></p>

## How it works

1. **Course** — pick the class and subject.
2. **Chapters** — tick chapters, or open one to choose specific topics.
3. **Marks** — choose the sections, question counts, marks and pairing scheme.
4. **Header** — add the school, test title, class, date and time.
5. **Layout** — pick English and Urdu fonts and a paper look.
6. **Review** — pin, swap or shuffle questions.
7. **Export** — fix any warnings, then save as Word or print.

Presets, paper history, backup/restore, help and reset live in the **Library** (top bar), not in the steps.

Keyboard shortcuts: **1–7** switch steps, **S** shuffles, **K** toggles the answer key, **G** starts the tour, **?** lists them all.

## Courses

Questions per class and subject:

| Class | Computer Science | Physics | Chemistry | Biology | Mathematics |
|---|---|---|---|---|---|
| 9 | 1,455 | 2,184 | 2,506 | 2,625 | 2,404 |
| 10 | 1,802 | 1,677 | 2,722 | 1,224 | 2,179 |
| 11 | 1,309 | 2,747 | 5,410 | 4,212 | 2,158 |
| 12 | 1,384 | 2,304 | 2,148 | 2,095 | 1,649 |

Classes 9 and 10 support English and Urdu; classes 11 and 12 are English-only. The list of courses comes from `banks/manifest.json`.

**Known gaps.** Only 741 of the MCQs carry an answer key so far (mostly 9th Computer Science), so printed keys show a dash for the rest. Partial ALP deletions (single exercises and question numbers) cannot be enforced; whole topics and chapters are.

## Use it

**Online.** Open the site, choose a course and build a paper. Install it from the browser menu to use it like an app.

**On your computer.** Serve the folder with any static web server (the app loads its question banks with `fetch()`, so opening `index.html` directly will not work):

```sh
python -m http.server 8000      # then open http://localhost:8000/
```

**Host it yourself.** Upload the repository to GitHub Pages or any static host. Everything at the top level of this repository except `dev/`, `package.json` and the `README` is the website.

## Releasing a new version

The version number lives in one small file, **`version.js`**:

```js
self.PP_VERSION = { "version": "50.6.0", "date": "2026-12-17" };
```

Edit the two values, save, and upload. No commands are needed. Every browser that has the site cached notices the new number on its next online visit, downloads the whole site again and shows "Updated — Reload". Raise the third number for small fixes and the middle number for new features or question-bank changes. If you add or remove files, run `npm run build` once to refresh the offline file list (`precache.json`).

## Repository layout

| Path | What it is |
|---|---|
| `index.html`, `app.css`, `paper.css`, `app.bundle.js` | The website |
| `version.js`, `manifest.webmanifest`, `sw.js`, `precache.json`, `bank-loader.js` | Version, install and offline support, bank loading |
| `banks/` | The 20 question banks and the course manifest |
| `figures/`, `fonts/`, `icons/`, `vendor/` | Question figures, self-hosted fonts, icons and the bundled math renderer |
| **`dev/`** | **Everything that is not part of the website:** `src/` (editable source modules), `tools/` (build, validation and test scripts), `e2e/` (browser tests), `docs/` (guides and screenshots), `schemas/`, `question-bank-reports/`, `diagram-library/` |
| `package.json` | npm scripts for building and testing |

## Development

```sh
npm install                 # once
npm run build               # refresh manifest summaries, rebuild app.bundle.js and precache.json from dev/src
npm test                    # validate the banks and run the regression suite
npm run audit:layout        # real-browser spacing/overlap audit (needs: npx playwright install chromium)
npm run e2e                 # Playwright browser tests
```

Edit the modules in `dev/src/app/`, never the generated `app.bundle.js`. See `dev/src/app/README.md` for the module order, `dev/docs/QUESTION-BANKS.md` for adding or editing a course bank, and `dev/docs/HANDOFF.md` for the architecture notes.

## Feedback

Found a wrong question or a bug? Use the bug icon in the top bar (or **More tools → Report a bug or request a feature**), or open an issue in this repository. Questions should be original; do not copy textbook passages or model-paper questions into the banks.
