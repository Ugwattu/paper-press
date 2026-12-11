# Paper Press v50.4.0 — Test and Logic Review Report

Prepared 11 December 2026 · Baseline: v50.3.1 · Result: v50.4.0

## Summary

Three reported problems were confirmed and fixed. Random selection was drawing long questions from chapters the teacher had not selected, ALP-excluded topics could be ticked and their questions drawn while ALP was on, and every replacement silently pinned the question. The full regression suite passes (43 of 43 test files), and the new scope suite passes 149 of 149 checks, against 5 of 149 on v50.3.1.

## 1. Confirmed defects

### 1.1 Random questions from unselected chapters

Both long-question planners fell back to chapters outside the selection. The part-based planner (`app-long.js`) used the scheme rule's own chapters when none of them were ticked, and then any chapter in the book. The legacy slot planner (`longSlots` in `app-planning.js`) fell back to any chapter in the book that had long questions. In v50.3.1, all 120 chapter-scope scenarios failed (20 courses × ALP on/off × 3 seeds). With two chapters ticked, papers typically carried 3–9 long questions from other chapters.

The same leak caused the topic-filter failures. In all 16 courses with topic catalogs, the questions outside the ticked topics were long questions pulled from other chapters (99 of 99 leaked items).

### 1.2 ALP-excluded topics were selectable

The banks record topic-level ALP deletions only as `exclusionRules` (a regular expression per chapter). No topic in any of the 20 banks carried `alpExcluded: true`, so the topic dialog never locked anything. With ALP on, 4,135 questions in allowed chapters belonged to ALP-excluded topics and could be drawn. In addition, the dialog's "Allow" button let a user unlock an excluded topic while ALP was on.

### 1.3 Replacing a question pinned it

🎲 replace, choosing a card in the ☰ question browser, and "Random from shown" all wrote the question into the pin list. As a result a replaced question survived shuffles and survived later chapter or topic changes, even after it fell outside the selection. "Random from shown" also drew from the whole book rather than the selection.

### 1.4 Smaller logic defects

- 🎲 on a part-based long slot ignored the part label, so a part (b) slot could receive a part (a) question.
- Turning ALP on released pins only in fully excluded chapters, not pins on questions from ALP-excluded topics.

## 2. Changes made

| Area | Change |
|---|---|
| Chapter scope | Long planners never leave the selected chapters. When no chapter of a scheme slot or rule is ticked, any ticked chapter with long questions is used (`strict` mode in `planLongGroups`; the legacy fallback to the whole book is removed). |
| ALP topics | A topic or exercise is ALP-excluded if the bank flags it or a chapter `exclusionRule` matches its name; a local override still wins. With ALP on, a question whose topic tags are all excluded is withheld (questions with no topic tag are judged by their exercise tags). |
| Topic dialog | With ALP on, excluded items are disabled with the tooltip "Excluded by ALP — turn ALP off to use it". The Allow/Exclude override appears only while ALP is off, and its handler refuses changes while ALP is on. |
| Replacing | 🎲, a card pick and "Random from shown" no longer pin. The new question stays until the next shuffle, or until it falls outside the selection. Only 📌 pins; a slot that was already pinned keeps its pin. A card pick from outside the selection is pinned with a warning, because that is the only way it can stay. |
| Scope checks | Unpinned replacements are re-checked on every draw. "Random from shown" picks only in-scope questions. 🎲 respects part (a)/(b). The browser marks questions "Outside selection" and topic-derived "ALP excluded". |
| ALP toggle | Turning ALP on offers (with Undo) to release pins on ALP-excluded-topic questions. |
| Release | Build tag v50.4.0; bundle and offline precache rebuilt (118 files); CHANGELOG, README and handoff updated; on-screen hint updated. |

Files changed: `src/app/app-planning.js`, `src/app/app-long.js`, `src/app/app-render.js`, `src/app/app-interface.js`, `src/app/app-runtime.js`, `index.html`, `app.bundle.js`, `precache.json`, `package.json`, `tools/test-v50-4-scope.js` (new), `tools/test-parity.js`, `tools/test-docx.js`, and version tags in seven existing tests.

## 3. Test results

| Level | Scope | v50.3.1 | v50.4.0 |
|---|---|---|---|
| Unit | Content selection, long-group planner, long engine | 17/17 · 15/15 · 9/9 | 17/17 · 15/15 · 9/9 |
| Integration | Preview vs .docx parity (48 scenarios) | 42/48 | 48/48 |
| Integration | DOCX files and layout rules | 50/51 | 51/51 |
| Functional | New scope suite: real app in jsdom, clicks on dialog, picker and ALP card, all 20 courses | 5/149 | 149/149 |
| Regression | Full `npm test` | 40/42 files | 43/43 files |

The new scope suite breaks down as follows on v50.3.1: chapter scope 0/120, topic scope 0/16, ALP topic locking 2/5, replace and pin behaviour 3/8. All pass on v50.4.0.

Two v50.3.1 failures were test faults, not app faults. The parity test crashed whenever a drawn question had a figure, because jsdom cannot fetch or rasterise figures; it now uses a placeholder PNG, as `docx-fixtures.js` already did. The DOCX top-alignment check searched for two hard-coded question stems that only appear for one particular draw; it now uses the stems actually drawn (5 cells verified).

Not run: the Playwright browser suite (`npm run e2e`), because no browser could be installed in the test environment. Manual checking of the exported .docx in Word was also not done.

## 4. Logic issues found but not fixed

1. **Requested counts are overwritten.** `makePlan` clamps `mcqCount`, `shortPrinted` and `longPrinted` to the current pool and saves the result. Narrowing topics shrinks the counts; widening again does not restore them. Recommended fix: keep requested and printed counts separately.
2. **Silent duplicates.** When "no duplicates" cannot be satisfied, `build()` reuses questions without a warning.
3. **Part (b) from the same chapter as part (a).** For "different from (a)" rules with only one chapter ticked, both parts come from that chapter. This follows the selection but should show a warning.
4. **Pins and topic changes.** Changing chapters or ALP warns about affected pins; changing topics does not, so explicit pins outside the new topics stay silently.
5. **Maths topic-level ALP is not enforced.** The Maths rules describe sections, examples and exercise items that do not match any topic name, so no Maths topic is locked. This needs bank data (topic or exercise flags).
6. **Topic count badges** in the dialog still count ALP-excluded questions.
7. **Rule matching depends on wording.** Topic locking matches rule patterns against topic names. Every match was reviewed and follows the rule text, but some rules lock most of a chapter (for example 9-Computer Ch 1 and 11-Chemistry Ch 1 and 3). Bank authors should confirm these against the PECTAA notification.

## 5. Recommended next steps

Run `npm run e2e` locally and open one exported .docx per subject in Word. Decide on items 1 and 5 above, which need a design change and bank data respectively.
