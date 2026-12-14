# Paper Press v46 verification

## Regression found and fixed
The v45 diagram package accidentally overwrote `banks/9-computer.json` with a placeholder. Comparison with the v44 archive found **1,477 authored questions missing** (the placeholder contained only three records versus 1,480 in v44). Restored the v44 bank, validated its topic/exercise tags, and attached the JavaScript web-flow diagram to its question.

## Counts after correction and deduplication
- Questions: **46,219** (20 manifest courses)
- MCQ: 20,020; Short: 19,963; Long: 6,236
- Tagged: 46,219; untagged: 0
- Duplicate IDs: 0
- Normalized duplicate-stem groups: 0
- Six duplicate/near-identical questions removed; audit: `23-duplicate-stems-removed.csv`.

## Diagrams
- Requested figure rows: 335
- Request IDs missing from bank: 0
- Requested questions without embedded figures: 0
- Question figure refs: 349; unique referenced figure files: 137; local SVG assets: 137
- All 20 bank schemas plus manifest passed Python JSON Schema validation.
- All 137 local SVGs were XML-parsed and rasterized successfully; all were precached for offline mode.
- Fixed 3 obvious lab-topic misassignments after visual spot-check.

## Tests
After updating version-specific assertions for v46, **24 standalone suites passed**.

Passed: stable IDs, offline service worker, modules, template, topic/exercise selection, tutorial, Maths, science banks, long-table/group/engine, richtext figures, sheet merging, LaTeX, language, timing, computer upper grades, header styles, onboarding, chapter grid, CSP, contrast, and custom v46 audit.

Blocked: full `npm test` requires packages unavailable in the environment (`ajv` and additional test dependencies such as `jsdom`/`jszip`). These were not installed.

## Remaining limitation
The diagram library is reusable and offline-ready, but it is not 100% teacher-validated for semantic accuracy. The visual check corrected known mismatches, while the remaining diagrams are conceptual schematics.
