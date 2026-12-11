#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('index.html');
const loader = read('bank-loader.js');
const bundle = read('app.bundle.js');
const runtime = read('src/app/app-runtime.js');
const css = read('app.css');
let failed = 0;
const check = (name, ok) => {
  if (!ok) { failed++; console.error('FAIL ' + name); }
  else console.log('OK ' + name);
};
const tabs = [
  ['tab-course', 'i-course', 'Course'],
  ['tab-content', 'i-chapters', 'Chapters'],
  ['tab-structure', 'i-marks', 'Marks'],
  ['tab-header', 'i-header', 'Header'],
  ['tab-edit', 'i-review', 'Review'],
  ['tab-library', 'i-export', 'Export']
];
check('all six setup tabs have a recognizable SVG icon and visible text label', tabs.every(([id, icon, label]) => {
  const start = html.indexOf('id="' + id + '"');
  const end = html.indexOf('</button>', start);
  if (start < 0 || end < 0) return false;
  const fragment = html.slice(start, end);
  return fragment.includes('class="nav-step-icon"') && fragment.includes('href="#' + icon + '"') && fragment.includes('>' + label + '<') && html.includes('<symbol id="' + icon + '"');
}));
check('Undo, Redo and More toolbar controls pair pictograms with visible labels and accessible names', html.includes('id="btnUndo" aria-label="Undo"') && html.includes('>Undo</span>') && html.includes('>Redo</span>') && html.includes('href="#i-more"') && html.includes('>More</span>'));
check('all setup tabs retain tab semantics and descriptive accessible names', tabs.every(([id, , label]) => {
  const start = html.indexOf('id="' + id + '"');
  const end = html.indexOf('</button>', start);
  const fragment = html.slice(start, end);
  return fragment.includes('role="tab"') && fragment.includes('aria-label="Step ') && fragment.includes('aria-selected=') && fragment.includes('>' + label + '<');
}));
check('Back and Next controls use directional icons while keeping text labels', html.includes('href="#i-back"') && html.includes('href="#i-next"') && html.includes('<span>Next</span>') && html.includes('<span>Back</span>'));
check('Print, Reset paper and Release all pins have pictograms and text', ['i-print', 'i-reset', 'i-pin-off'].every((icon) => html.includes('href="#' + icon + '"')) && html.includes('Print / PDF') && html.includes('Reset paper') && html.includes('Release all pins'));
check('setup-tab icons are restored to the previous shared-symbol treatment', tabs.every(([id, icon]) => { const start=html.indexOf('id=\"'+id+'\"'); const end=html.indexOf('</button>',start); const f=html.slice(start,end); return f.includes('href=\"#'+icon+'\"') && !f.includes('viewBox=\"0 0 24 24\"'); }) && !css.includes('/* v50.2.1: draw setup-step icons directly inside each tab'));
check('the five structure cards show their own descriptive icons', [['grpSections','i-paper-sections'],['','i-pairing'],['grpMcq','i-objective'],['grpShort','i-short'],['grpLong','i-long']].every(([id,icon])=>{const start=id?html.indexOf('id=\"'+id+'\"'):html.indexOf('<div class=\"grp g-g\">');const h=html.indexOf('<h3>',start);const end=html.indexOf('</h3>',h);return start>=0&&h>=0&&end>h&&html.slice(h,end).includes('class=\"grp-icon\"')&&html.slice(h,end).includes('href=\"#'+icon+'\"');}));
check('Paper sections switches have matching MCQ, Short and Long icons', [['incMcq','i-objective'],['incShort','i-short'],['incLong','i-long']].every(([id,icon])=>{const start=html.indexOf('data-tg=\"'+id+'\"');const end=html.indexOf('</div>',start);return start>=0&&html.slice(start,start+500).includes('href=\"#'+icon+'\"');}));
check('section-card icon styles distinguish pairing, objective, short and long groups', css.includes('.grp>h3 .grp-icon')&&css.includes('#grpShort>h3 .grp-icon')&&css.includes('#grpLong>h3 .grp-icon')&&css.includes('.tg .section-row-icon')&&!css.includes('.nav>button .nav-step-icon'));
const sourceFiles = loader.match(/const APP_SCRIPTS=\[(.*?)\];/s)?.[1] || '';
check('loader source list points to src/app', sourceFiles.includes('src/app/app-core.js') && sourceFiles.includes('src/app/app-runtime.js'));
check('all editable app modules are in src/app and absent from repository root', fs.readdirSync(path.join(root, 'src/app')).filter((f) => /^app-.*\.js$/.test(f)).length === 15 && !fs.existsSync(path.join(root, 'app-core.js')) && !fs.existsSync(path.join(root, 'app-runtime.js')));
check('bundle is generated from the moved source modules', bundle.includes('/* === src/app/app-core.js === */') && bundle.includes('/* === src/app/app-runtime.js === */'));
check('runtime, stylesheet links and loader use the v50.4.0 build tag', runtime.includes("APP_BUILD='v50.4.0") && html.includes('app.css?v=50.4.0') && html.includes('paper.css?v=50.4.0') && html.includes('bank-loader.js?v=50.4.0') && html.includes('data-boot="50.4.0"'));
check('former standalone styles.css is consolidated into active app.css', !fs.existsSync(path.join(root, 'styles.css')) && css.includes('.hist-list{') && css.includes('.hist-row{'));
check('source folder documents module order and build workflow', read('src/app/README.md').includes('Dependency order') && read('src/app/README.md').includes('npm run build'));
console.log(failed ? `${failed} navigation/repository check(s) failed` : 'navigation/repository checks passed');
process.exit(failed ? 1 : 0);
