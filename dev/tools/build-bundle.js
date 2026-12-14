#!/usr/bin/env node
const fs=require('fs'),path=require('path');
const files=['dev/src/app/app-core.js','dev/src/app/app-state.js','dev/src/app/app-schemes.js','dev/src/app/app-long.js','dev/src/app/app-planning.js','dev/src/app/app-paper.js','dev/src/app/app-docx.js','dev/src/app/app-esheet.js','dev/src/app/app-analysis.js','dev/src/app/app-presets.js','dev/src/app/app-history.js','dev/src/app/app-render.js','dev/src/app/app-editors.js','dev/src/app/app-interface.js','dev/src/app/app-runtime.js'];
const root=path.join(__dirname, '..', '..');
const out=files.map(f=>`/* === ${f} === */\n`+fs.readFileSync(path.join(root,f),'utf8')).join('\n;\n');
fs.writeFileSync(path.join(root,'app.bundle.js'),out);console.log(`Bundled ${files.length} ordered modules (${out.length} bytes).`);
