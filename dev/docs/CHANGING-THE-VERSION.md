# How to change the Paper Press version (no commands)

The version lives in ONE small file at the repository root: **`version.js`**.

    self.PP_VERSION = { "version": "50.5.0", "date": "2026-12-12" };

1. Open `version.js` in any text editor.
2. Change `"version"` (for example to `"50.6.0"`) and, if you like, `"date"`. Keep the quotes and commas.
3. Save and upload / push it with your other changes.

Every browser that has the site cached notices the new number on its next online visit, downloads the complete new site in the background, removes the old copy and shows "Paper Press was updated - Reload".

Raise the third number for small fixes (50.5.1) and the middle number for new features or question-bank changes (50.6.0). Change the version whenever you change any other file, otherwise returning visitors keep the old copy.

If you add or remove files (not just edit them), run `npm run build` once; it refreshes `precache.json`, the list of files the offline copy downloads. Editing `version.js` itself never needs it.

Optional shortcut: `node dev/tools/bump-version.js 50.6.0 2026-12-20` edits `version.js` and refreshes `precache.json` for you.
