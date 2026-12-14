# Question Bank Assignment — v46 verified and repaired

## Bank coverage
- **46,219 questions** across all **20 manifest courses**.
- **20,020 MCQs**, **19,963 short questions**, **6,236 long questions**.
- Topic/exercise assignments: **46,219/46,219**.
- Missing or empty assignments: **0**.
- Invalid topic/exercise references: **0**.
- JSON Schema validation: **20/20 course banks + manifest passed**.
- Unique question IDs: **46219**; duplicate IDs: **0**.
- Exact duplicate stems after case, Unicode normalization and whitespace normalization: **0 groups**.
- Six duplicate/near-identical records removed in this verification pass (see `23-duplicate-stems-removed.csv`); formula stems that are mathematically different were retained.

## v45 regression repaired
The v45 package accidentally replaced the populated Class 9 Computer bank with a placeholder. Restored its **1,480 questions** from the verified v44 archive. The restored bank's assignments are valid. The audit now has **11,603** inference records and **0** IDs that do not match a bank question.

## Diagram coverage
- Diagram-needed list: **335/335** question IDs match current banks.
- Target question figures embedded: **335/335**.
- **349** question records have figure refs (includes diagrams already present beyond the target list).
- **137** unique figure files referenced; **137** SVG assets in project.
- All figure assets are locally stored, SVG-valid, rasterizable, and included in the offline precache.
- Restored the JavaScript web-development figure to its Class 9 Computer question.
- Corrected three obvious chemistry laboratory diagram mismatches (hazard signs, fire-extinguisher location, chemical hazards) with more appropriate schematics.

## Quality caveats
Figures are original conceptual schematics, not exact textbook illustrations. All 137 SVG files passed XML and rasterization checks, but topic relevance has not been individually teacher-verified across every question. The preview sheet is a spot-check, not proof of perfect content accuracy.

## Regression checks
- Bank schema/reference validation and custom v46 content audit: pass.
- Standalone regression suites: see `VERIFICATION-v46.md`.
- Full npm test is blocked by unavailable test dependencies in this environment.
