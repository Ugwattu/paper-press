#!/usr/bin/env node
/* End-to-end boot test: serves the folder over HTTP, loads index.html in jsdom, lets bank-loader.js fetch the
   JSON banks and start the app, then checks that a paper was rendered. */
const http = require('http'), fs = require('fs'), path = require('path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');
const root = path.join(__dirname, '..', '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(d); } }); });
class Local extends ResourceLoader { fetch(url, o) { return url.startsWith('http://127.0.0.1') ? super.fetch(url, o) : null; } }
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const noop = new Proxy(function () {}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 1 }) : noop), apply: () => noop, set: () => true });
server.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const vc = new VirtualConsole();
  const dom = await JSDOM.fromURL(base, { runScripts: 'dangerously', resources: new Local(), pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.fetch = (u, o) => fetch(new URL(u, base), o); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.scrollTo = () => {};
      w.HTMLCanvasElement.prototype.getContext = () => noop; w.HTMLCanvasElement.prototype.toDataURL = () => PNG1; } });
  const w = dom.window, d = w.document, $ = (id) => d.getElementById(id), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 60 && !($('sheet') && $('sheet').textContent.length > 200); i++) await sleep(100);
  const results = [], check = (n, ok) => results.push([n, !!ok]);
  const toastText = () => [...d.querySelectorAll('.toast,#toast,[role=status]')].map((x) => x.textContent).join(' | ');
  const mcqBefore = $('sMcq').textContent;
  const bodyText = () => $('sheet').textContent;
  const chips = () => [...d.querySelectorAll('#contentPick .pick-main')];
  const selected = () => [...d.querySelectorAll('#contentPick .pick-row.on')];

  check('fresh paper starts with 0 chapters selected', selected().length === 0 && /^0 \//.test($('chEm').textContent));
  check('empty-selection message shown in Chapters pane and on the paper stage', !!d.querySelector('#contentPick .pick-empty') && !$('emptyPaper').hidden);
  check('no question text is drawn while nothing is selected', !/Q\.\s*1\b/.test('') && d.querySelectorAll('#sheet [data-slot]').length === 0);
  check('Review checklist flags the empty selection', /No chapters selected/.test($('readyList').textContent));

  chips()[0].click(); await sleep(150);
  check('ticking one chapter selects exactly that chapter and hides the message', selected().length === 1 && $('emptyPaper').hidden && !d.querySelector('#contentPick .pick-empty'));
  check('questions are drawn once a chapter is selected', d.querySelectorAll('#sheet [data-slot]').length > 0);
  chips()[0].click(); await sleep(150);
  check('the last selected chapter can be deselected', selected().length === 0);
  check('deselecting everything empties the paper again', d.querySelectorAll('#sheet [data-slot]').length === 0 && !$('emptyPaper').hidden);
  check('question counts are left untouched while empty', $('sMcq').textContent === mcqBefore);
  w.setPane && w.setPane('library');
  $('topExp').click(); await sleep(200);
  check('export refuses an empty selection and returns to Chapters', d.body.dataset.pane === 'content');

  const alp = d.querySelector('.qb[data-q="alp"]'); alp.click(); await sleep(150);
  check('ALP set still selects chapters on request', selected().length > 0);
  d.querySelector('.qb[data-q="all"]').click(); await sleep(100);
  for (let i = 0; i < 40 && selected().length; i++) { selected()[0].querySelector('.pick-main').click(); await sleep(30); }
  await sleep(100);
  check('all chapters can be cleared', selected().length === 0);

  const c10g = d.querySelector('#gradeCard [data-grade="10"]'); if (c10g) c10g.click();
  const c10 = d.querySelector('#courseGrid [data-course="10-computer"]'); if (c10) c10.click(); await sleep(200);
  check('changing course starts again with 0 chapters', selected().length === 0 && /^0 \//.test($('chEm').textContent));

  /* navigation lives in the pane-title row */
  w.setPane('content'); await sleep(50);
  const head = d.querySelector('.panehead'), nav = $('stepNavTop');
  check('Back/Next sit inside the pane-title row', head && nav && head.contains(nav) && !nav.hidden && nav.querySelector('[data-go]') && head.querySelector('#paneTitle'));
  check('no separate navigation band remains inside the scrolling panes', !d.querySelector('.panes > #stepNavTop'));

  /* icons */
  check('subject picker uses SVG icons', d.querySelectorAll('#courseGrid .subject-symbol svg').length === 5);
  check('settings panels, blueprint and indicators carry icons', d.querySelectorAll('.grp>h3 svg.grp-icon').length >= 20 && d.querySelectorAll('#ledger .card h4 svg').length >= 7 && d.querySelectorAll('.stat svg.ind-icon').length >= 3 && d.querySelectorAll('.mini svg.ind-icon').length >= 2);
  check('every referenced icon symbol exists', [...d.querySelectorAll('svg use')].every((u) => { const id = (u.getAttribute('href') || '').replace('#', ''); return !id || d.getElementById(id); }));


  /* v50.3.1 chapter / topic selection clarity */
  d.querySelector('.qb[data-q="none"]').click(); await sleep(100);
  const withTopics = [...d.querySelectorAll('#contentPick .pick-row')].find((r) => r.querySelector('button[data-open-topics]'));
  const rowCh = withTopics.dataset.ch;
  check('unticked chapter offers "All topics/exercises" not a bare "Topics"', /^\s*All (topics|exercises)/.test(withTopics.querySelector('[data-open-topics]').textContent.trim()));
  withTopics.querySelector('[data-open-topics]').click(); await sleep(200);
  const row = () => d.querySelector('#contentPick .pick-row[data-ch="' + rowCh + '"]');
  check('opening topics for an unticked chapter opens the dialog without ticking it', !row().classList.contains('on') && !!d.getElementById('topicDlg'));
  check('dialog starts in "Use all" mode with items locked on', d.querySelector('[data-dlg-mode="all"]').classList.contains('on') && [...d.querySelectorAll('#topicDlg .content-item input')].every((i) => i.disabled || i.checked));
  d.querySelector('[data-dlg-mode="some"]').click(); await sleep(100);
  const firstBox = d.querySelector('#topicDlg .content-item input:not([disabled])');
  check('"Choose" mode enables the checkboxes', !!firstBox && d.querySelector('[data-dlg-mode="some"]').classList.contains('on'));
  firstBox.click(); await sleep(200);
  check('ticking an item narrows the chapter and the row says "N of M"', /^\d+ of \d+ /.test(row().querySelector('[data-open-topics]').textContent.trim()));
  d.querySelector('[data-dlg-mode="all"]').click(); await sleep(200);
  check('"Use all" clears the narrowing', /^All /.test(row().querySelector('[data-open-topics]').textContent.trim()));

  const css = fs.readFileSync(path.join(root, 'app.css'), 'utf8');
  check('separators exist for settings fields and e-sheet options', /\.es-txt\+\.es-txt/.test(css) && /\.grp>\.bd>\.ctl\+\.ctl/.test(css) && /\.es-lab/.test(css));

  server.close();
  let bad = 0; for (const [n, ok] of results) { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) bad++; }
  console.log(`${results.length - bad}/${results.length} v50.3.0 checks passed`); process.exit(bad ? 1 : 0);
});
