#!/usr/bin/env node
const fs=require('fs'),path=require('path');
const files=['src/app/app-core.js','src/app/app-state.js','src/app/app-schemes.js','src/app/app-long.js','src/app/app-planning.js','src/app/app-paper.js','src/app/app-docx.js','src/app/app-esheet.js','src/app/app-analysis.js','src/app/app-presets.js','src/app/app-history.js','src/app/app-render.js','src/app/app-editors.js','src/app/app-interface.js','src/app/app-runtime.js'];
const root=path.join(__dirname,'..');
const out=files.map(f=>`/* === ${f} === */\n`+fs.readFileSync(path.join(root,f),'utf8')).join('\n;\n');
fs.writeFileSync(path.join(root,'app.bundle.js'),out);console.log(`Bundled ${files.length} ordered modules (${out.length} bytes).`);
