# Application source modules

This folder contains the editable JavaScript source for Paper Press. The files are loaded as ordered classic scripts and intentionally share one global lexical scope; do not convert them to ES modules without migrating the loader and test harness together.

## Dependency order

`app-core.js` → `app-state.js` → `app-schemes.js` → `app-long.js` → `app-planning.js` → `app-paper.js` → `app-docx.js` → `app-esheet.js` → `app-analysis.js` → `app-presets.js` → `app-history.js` → `app-render.js` → `app-editors.js` → `app-interface.js` → `app-runtime.js`.

The order is mirrored in `bank-loader.js`, `dev/tools/build-bundle.js`, and `dev/tools/test-modules.js`. Update all three when adding or reordering a module. The generated `app.bundle.js` is written to the repository root for static hosting. Never edit that generated file directly.

## Workflow

1. Edit the relevant `dev/src/app/app-*.js` source file.
2. Run `npm run build` to regenerate the browser bundle and offline precache list.
3. Run `npm test` with the development dependencies installed.
4. For user-visible layout/export changes, also run `npm run e2e` and manually verify DOCX output in Word or OnlyOffice.
